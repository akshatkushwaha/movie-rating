import React, { useState, useEffect, useContext, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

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

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  return (
    <main className="w-full min-h-screen bg-base-300 text-base-content">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-8">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6 pb-6 border-b border-base-content/10">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
              Genre &bull; {mediaLabel}
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {genreName} {mediaLabel}
            </h1>
            <div className="pt-1 flex items-center gap-2">
              <div className="inline-flex bg-base-100/70 border border-base-content/10 rounded-full p-1">
                <Link
                  to={`/movie/genre/${genreId}/1`}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    !isTv
                      ? "bg-primary text-primary-content shadow-sm"
                      : "text-base-content/70 hover:text-base-content"
                  }`}
                >
                  Movies
                </Link>
                <Link
                  to={`/tv/genre/${genreId}/1`}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    isTv
                      ? "bg-primary text-primary-content shadow-sm"
                      : "text-base-content/70 hover:text-base-content"
                  }`}
                >
                  TV Shows
                </Link>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {loading ? (
              <>
                <div className="skeleton-shimmer h-7 w-28 rounded-full" />
                <div className="skeleton-shimmer h-7 w-28 rounded-full" />
              </>
            ) : (
              totalPages > 0 && (
                <>
                  <span className="ui-chip tabular-nums">
                    Page {currentPage} / {Math.min(totalPages, 500)}
                  </span>
                  <span className="ui-chip tabular-nums">
                    {totalResults.toLocaleString()} results
                  </span>
                </>
              )
            )}
          </div>
        </header>

        {loading ? (
          <GridSkeleton count={20} />
        ) : items.length > 0 ? (
          <Grid
            movies={isTv ? undefined : items}
            tvShows={isTv ? items : undefined}
          />
        ) : (
          <div className="ui-surface py-24 text-center space-y-3">
            <h2 className="text-2xl font-bold">No {mediaLabel.toLowerCase()} found</h2>
            <p className="text-sm text-base-content/70">
              This genre may only have listings under{" "}
              {isTv ? "Movies" : "TV Shows"}.
            </p>
            <Link
              to={`/${isTv ? "movie" : "tv"}/genre/${genreId}/1`}
              className="ui-btn-subtle rounded-full mt-2"
            >
              Switch to {isTv ? "Movies" : "TV Shows"}
            </Link>
          </div>
        )}

        {!loading && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </main>
  );
}
