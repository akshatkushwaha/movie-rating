import React, { useEffect, useState } from "react";
import { BookmarkIcon, HeartIcon, StarIcon } from "@heroicons/react/24/outline";

import { getAccountMediaList } from "../api/account";
import { useAuth } from "../context/AuthContext";
import Grid from "../components/Grid";
import { GridSkeleton } from "../components/CardSkeleton";
import ErrorState from "../components/ErrorState";
import Pagination from "../components/Pagination";

const LIST_TABS = [
  { key: "favorite", label: "Favorites", icon: HeartIcon },
  { key: "watchlist", label: "Watchlist", icon: BookmarkIcon },
  { key: "rated", label: "Rated", icon: StarIcon },
];

export default function AccountPage() {
  const { account, sessionId, loggedIn, loading: authLoading, login } = useAuth();

  const [listType, setListType] = useState("favorite");
  const [mediaType, setMediaType] = useState("movie");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    document.title = "My Lists | MovieDB";
  }, []);

  useEffect(() => {
    if (!loggedIn || !account?.id || !sessionId) return;

    let ignore = false;
    setLoading(true);
    setError(null);

    getAccountMediaList(account.id, sessionId, listType, mediaType, page)
      .then((data) => {
        if (ignore) return;
        setItems(data?.results || []);
        setTotalPages(data?.total_pages || 0);
        setTotalResults(data?.total_results || 0);
        setLoading(false);
      })
      .catch((err) => {
        if (ignore) return;
        console.error("Failed to fetch account list:", err);
        setError("We couldn't load your TMDB list.");
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [loggedIn, account?.id, sessionId, listType, mediaType, page, retryCount]);

  if (authLoading) {
    return (
      <main className="w-full min-h-screen bg-base-300 text-base-content">
        <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-8">
          <GridSkeleton count={10} />
        </div>
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="min-h-[75vh] w-full flex flex-col items-center justify-center bg-base-300 text-base-content px-4">
        <div className="ui-surface p-8 md:p-10 max-w-md w-full text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center">
            <BookmarkIcon className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Sign in to view your lists
          </h1>
          <p className="text-sm text-base-content/70 leading-relaxed">
            Connect your TMDB account to access your favorites, watchlist, and
            personal ratings across all devices.
          </p>
          <button
            type="button"
            onClick={login}
            className="ui-btn-primary rounded-full px-6"
          >
            Login with TMDB
          </button>
        </div>
      </main>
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

  const activeTabLabel =
    LIST_TABS.find((tab) => tab.key === listType)?.label || "List";

  return (
    <main className="w-full min-h-screen bg-base-300 text-base-content">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-8">
        <header className="flex flex-col gap-5 mb-8 pb-6 border-b border-base-content/10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
                TMDB Account &bull; {account?.username}
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                My {activeTabLabel}
              </h1>
            </div>
            {!loading && totalResults > 0 && (
              <span className="ui-chip tabular-nums w-fit">
                {totalResults.toLocaleString()}{" "}
                {mediaType === "tv" ? "shows" : "movies"}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap bg-base-100/70 border border-base-content/10 rounded-full p-1 gap-1">
              {LIST_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = listType === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setListType(tab.key);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-primary text-primary-content shadow-sm"
                        : "text-base-content/70 hover:text-base-content"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex bg-base-100/70 border border-base-content/10 rounded-full p-1">
              <button
                type="button"
                onClick={() => {
                  setMediaType("movie");
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  mediaType === "movie"
                    ? "bg-accent text-accent-content shadow-sm"
                    : "text-base-content/70 hover:text-base-content"
                }`}
              >
                Movies
              </button>
              <button
                type="button"
                onClick={() => {
                  setMediaType("tv");
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  mediaType === "tv"
                    ? "bg-accent text-accent-content shadow-sm"
                    : "text-base-content/70 hover:text-base-content"
                }`}
              >
                TV Shows
              </button>
            </div>
          </div>
        </header>

        {loading ? (
          <GridSkeleton count={10} />
        ) : items.length > 0 ? (
          <Grid
            movies={mediaType === "movie" ? items : undefined}
            tvShows={mediaType === "tv" ? items : undefined}
          />
        ) : (
          <div className="ui-surface py-24 text-center space-y-2">
            <h2 className="text-2xl font-bold">
              No {mediaType === "tv" ? "TV shows" : "movies"} in your{" "}
              {activeTabLabel.toLowerCase()}
            </h2>
            <p className="text-sm text-base-content/70">
              Open any movie or show page to add it here.
            </p>
          </div>
        )}

        {!loading && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </div>
    </main>
  );
}
