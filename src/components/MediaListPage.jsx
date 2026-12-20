import React from "react";

import Grid from "./Grid";
import { GridSkeleton } from "./CardSkeleton";
import ErrorState from "./ErrorState";
import Pagination from "./Pagination";

export default function MediaListPage({
  eyebrow,
  title,
  subtitle,
  headerExtra,
  items,
  mediaType = "movie",
  currentPage,
  totalPages,
  totalResults,
  resultsLabel = "results",
  loading,
  error,
  onRetry,
  onPageChange,
  emptyTitle = "No items found",
  emptyContent,
}) {
  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  const isTv = mediaType === "tv";

  return (
    <main className="w-full min-h-screen bg-base-300 text-base-content">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-8">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 pb-6 border-b border-base-content/10">
          <div className="space-y-1.5">
            {eyebrow && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
                {eyebrow}
              </span>
            )}
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-base-content/70 max-w-xl">
                {subtitle}
              </p>
            )}
            {headerExtra}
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
                    {totalResults.toLocaleString()} {resultsLabel}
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
          emptyContent || (
            <div className="ui-surface py-24 text-center">
              <h2 className="text-2xl font-bold mb-2">{emptyTitle}</h2>
              <p className="text-sm text-base-content/70">
                Try returning to an earlier page.
              </p>
            </div>
          )
        )}

        {!loading && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </main>
  );
}
