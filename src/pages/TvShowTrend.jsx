import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getPopularTvShows, getOnAirTvShows } from "../api/tv";

import Grid from "../components/Grid";
import { GridSkeleton } from "../components/CardSkeleton";
import ErrorState from "../components/ErrorState";
import Pagination from "../components/Pagination";

export default function TvShowTrend({ category = "popular" }) {
  const navigate = useNavigate();
  const { page } = useParams();

  const parsedPage = parseInt(page, 10);
  const currentPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const title = category === "on_air" ? "On Air TV Shows" : "Popular TV Shows";

  const [tvShows, setTvShows] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    document.title = `TV Shows | ${title} | Page ${currentPage}`;
  }, [title, currentPage]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    const request =
      category === "on_air"
        ? getOnAirTvShows(currentPage)
        : getPopularTvShows(currentPage);

    request
      .then((res) => {
        if (ignore) return;
        setTvShows(res.data.results || []);
        setTotalPages(res.data.total_pages || 0);
        setTotalResults(res.data.total_results || 0);
        setLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch((err) => {
        if (ignore) return;
        console.error("Failed to fetch TV shows:", err);
        setError("Failed to load TV shows.");
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [currentPage, category, retryCount]);

  const handlePageChange = useCallback(
    (nextPage) => {
      navigate(`/tv/${category}/${nextPage}`);
    },
    [navigate, category]
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center bg-base-300 text-base-content min-h-screen">
        <div className="container flex flex-col items-center w-full">
          <h1 className="text-4xl font-bold text-center p-4">{title}</h1>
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
        {tvShows.length > 0 ? (
          <div className="flex flex-col items-center w-full">
            <h1 className="text-4xl font-bold text-center p-4">{title}</h1>
            <div className="flex flex-row flex-wrap justify-between w-full md:pb-8 px-4 md:px-20">
              <p className="text-sm md:text-base md:font-bold text-center">
                Page {currentPage} of {Math.min(totalPages, 500)} Pages
              </p>
              <p className="text-sm md:text-base md:font-bold text-center">
                Total Results: {totalResults}
              </p>
            </div>
            <Grid tvShows={tvShows} />
          </div>
        ) : (
          <div className="h-screen flex flex-col justify-center">
            <h1 className="text-4xl font-bold">No TV Shows Found</h1>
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
