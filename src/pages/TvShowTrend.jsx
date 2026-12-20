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
  const subtitle =
    category === "on_air"
      ? "Series currently airing new episodes."
      : "The highest-buzz TV shows viewers are binging right now.";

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
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 pb-6 border-b border-base-content/10">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
              Discover &bull; TV Shows
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-base-content/70 max-w-xl">{subtitle}</p>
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
                    {totalResults.toLocaleString()} shows
                  </span>
                </>
              )
            )}
          </div>
        </header>

        {loading ? (
          <GridSkeleton count={20} />
        ) : tvShows.length > 0 ? (
          <Grid tvShows={tvShows} />
        ) : (
          <div className="ui-surface py-24 text-center">
            <h2 className="text-2xl font-bold mb-2">No TV shows found</h2>
            <p className="text-sm text-base-content/70">
              Try returning to an earlier page.
            </p>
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
