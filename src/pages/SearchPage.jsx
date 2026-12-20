import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

import { getMovieUsingQuery } from "../api/movies";
import Grid from "../components/Grid";
import { GridSkeleton } from "../components/CardSkeleton";
import ImageWithSkeleton from "../components/ImageWithSkeleton";
import ErrorState from "../components/ErrorState";
import Pagination from "../components/Pagination";
import { tmdbImageUrl } from "../utils/image";

export default function SearchPage() {
  const navigate = useNavigate();
  const { page } = useParams();
  const [searchParams] = useSearchParams();

  const query = (searchParams.get("search") || "").trim();
  const parsedPage = parseInt(page, 10);
  const currentPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

  const [results, setResults] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    document.title = query
      ? `Search | ${query} | Page ${currentPage}`
      : "Search | MovieDB";
  }, [query, currentPage]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      setTotalPages(0);
      setTotalResults(0);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    let ignore = false;
    setLoading(true);
    setError(null);

    getMovieUsingQuery(query, currentPage, controller.signal)
      .then((res) => {
        if (ignore) return;
        setResults(res.data.results || []);
        setTotalPages(res.data.total_pages || 0);
        setTotalResults(res.data.total_results || 0);
        setLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch((err) => {
        if (
          ignore ||
          err.name === "CanceledError" ||
          err.code === "ERR_CANCELED"
        ) {
          return;
        }
        console.error("Failed to fetch search results:", err);
        setError("Failed to load search results.");
        setLoading(false);
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [query, currentPage, retryCount]);

  const handlePageChange = useCallback(
    (nextPage) => {
      navigate(`/search/${nextPage}?search=${encodeURIComponent(query)}`);
    },
    [navigate, query]
  );

  if (!query) {
    return (
      <main className="min-h-[75vh] w-full flex flex-col items-center justify-center bg-base-300 text-base-content px-4">
        <div className="ui-surface p-10 max-w-md text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center">
            <MagnifyingGlassIcon className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Search MovieDB
          </h1>
          <p className="text-sm text-base-content/70">
            Find movies, TV shows, actors, and directors using the search bar
            above.
          </p>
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

  const movies = results.filter((item) => item.media_type === "movie");
  const tvShows = results.filter((item) => item.media_type === "tv");
  const people = results.filter((item) => item.media_type === "person");
  const hasAnyResults =
    movies.length > 0 || tvShows.length > 0 || people.length > 0;

  return (
    <main className="w-full min-h-screen bg-base-300 text-base-content">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-8">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 pb-6 border-b border-base-content/10">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
              Search Results
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight break-words">
              &ldquo;{query}&rdquo;
            </h1>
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
          <GridSkeleton count={10} />
        ) : hasAnyResults ? (
          <div className="flex flex-col gap-10">
            {people.length > 0 && (
              <section className="space-y-4">
                <h2 className="flex items-center gap-2.5 text-lg md:text-2xl font-bold tracking-tight">
                  <span
                    aria-hidden="true"
                    className="inline-block h-5 w-1 rounded-full bg-primary"
                  />
                  People
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
                  {people.map((person) => (
                    <Link
                      key={person.id}
                      to={`/person/${person.id}`}
                      className="group rounded-2xl overflow-hidden bg-base-100/70 border border-base-content/10 hover:border-primary/40 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
                    >
                      <ImageWithSkeleton
                        src={tmdbImageUrl(person.profile_path, "w342")}
                        alt={person.name}
                        aspectClass="aspect-[2/3]"
                        fallbackText={person.name || "Person"}
                        imgClassName="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="p-3">
                        <p className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors">
                          {person.name}
                        </p>
                        {person.known_for_department && (
                          <p className="text-xs text-base-content/60 mt-0.5">
                            {person.known_for_department}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {(movies.length > 0 || tvShows.length > 0) && (
              <section className="space-y-4">
                <h2 className="flex items-center gap-2.5 text-lg md:text-2xl font-bold tracking-tight">
                  <span
                    aria-hidden="true"
                    className="inline-block h-5 w-1 rounded-full bg-primary"
                  />
                  Movies &amp; TV Shows
                </h2>
                <Grid movies={movies} tvShows={tvShows} showMediaType />
              </section>
            )}
          </div>
        ) : (
          <div className="ui-surface py-24 text-center space-y-2">
            <h2 className="text-2xl font-bold">No matches found</h2>
            <p className="text-sm text-base-content/70">
              Try a different title, actor, or spelling.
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
