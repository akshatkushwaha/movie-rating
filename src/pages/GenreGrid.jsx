import React, { useState, useEffect, useContext, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";

import GenreDBContext from "../Context/GenreDBContext";
import Grid from "../components/Grid";
import { GridSkeleton } from "../components/CardSkeleton";
import ErrorState from "../components/ErrorState";
import Pagination from "../components/Pagination";

import { getMoviesByGenre } from "../api/movies";
import { getTvByGenre } from "../api/tv";

export default function GenreGrid({ mediaType = "movie" }) {
  const navigate = useNavigate();
  const { id: genreId, page } = useParams();
  const genreDB = useContext(GenreDBContext);

  const parsedPage = parseInt(page, 10);
  const currentPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const isTv = mediaType === "tv";

  const genreName =
    genreDB?.find((genre) => String(genre.id) === String(genreId))?.name ||
    `Genre ${genreId}`;
  const mediaLabel = isTv ? "TV Shows" : "Movies";

  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    document.title = `${mediaLabel} | ${genreName} | Page ${currentPage}`;
  }, [mediaLabel, genreName, currentPage]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    const request = isTv
      ? getTvByGenre(genreId, currentPage)
      : getMoviesByGenre(genreId, currentPage);

    request
      .then((res) => {
        if (ignore) return;
        setItems(res.data.results || []);
        setTotalPages(res.data.total_pages || 0);
        setTotalResults(res.data.total_results || 0);
        setLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch((err) => {
        if (ignore) return;
        console.error("Failed to fetch genre results:", err);
        setError("Failed to load results for this genre.");
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [genreId, currentPage, isTv, retryCount]);

  const handlePageChange = useCallback(
    (nextPage) => {
      navigate(`/${mediaType}/genre/${genreId}/${nextPage}`);
    },
    [navigate, mediaType, genreId]
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center bg-base-300 text-base-content min-h-screen">
        <div className="container flex flex-col items-center w-full">
          <h1 className="text-4xl font-bold text-center p-4">
            {genreName} {mediaLabel}
          </h1>
          <div className="flex flex-row justify-between w-full md:pb-8 px-4 md:px-20">
            <div className="skeleton-shimmer h-5 w-32 rounded" />
            <div className="skeleton-shimmer h-5 w-32 rounded" />
          </div>
          <GridSkeleton count={20} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center bg-base-300 text-base-content">
      <div className="container flex flex-col items-center">
        {items.length > 0 ? (
          <div className="flex flex-col items-center w-full">
            <h1 className="text-4xl font-bold text-center p-4">
              {genreName} {mediaLabel}
            </h1>
            <div className="flex flex-row flex-wrap justify-between w-full md:pb-8 px-4 md:px-20">
              <p className="text-sm md:text-base md:font-bold text-center">
                Page {currentPage} of {Math.min(totalPages, 500)} Pages
              </p>
              <p className="text-sm md:text-base md:font-bold text-center">
                Total Results: {totalResults}
              </p>
            </div>
            <Grid movies={isTv ? undefined : items} tvShows={isTv ? items : undefined} />
          </div>
        ) : (
          <div className="h-screen flex flex-col justify-center">
            <h1 className="text-4xl font-bold">No Data Found</h1>
          </div>
        )}
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
