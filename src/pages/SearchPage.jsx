import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";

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
        if (ignore || err.name === "CanceledError" || err.code === "ERR_CANCELED") {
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
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-base-300 text-base-content px-4 text-center">
        <h1 className="text-3xl font-bold mb-2">Search Movies, TV Shows & People</h1>
        <p className="opacity-80">Enter a query in the search bar above to get started.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center bg-base-300 text-base-content min-h-screen">
        <div className="container flex flex-col items-center px-2 md:px-4 w-full">
          <h1 className="text-3xl md:text-4xl font-bold text-center p-4">
            Results for &ldquo;{query}&rdquo;
          </h1>
          <div className="flex flex-row justify-between w-full px-4 md:px-20 pb-6">
            <div className="skeleton-shimmer h-5 w-32 rounded" />
            <div className="skeleton-shimmer h-5 w-32 rounded" />
          </div>
          <GridSkeleton count={10} />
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

  const movies = results.filter((item) => item.media_type === "movie");
  const tvShows = results.filter((item) => item.media_type === "tv");
  const people = results.filter((item) => item.media_type === "person");
  const hasAnyResults = movies.length > 0 || tvShows.length > 0 || people.length > 0;

  return (
    <div className="flex flex-col items-center justify-center bg-base-300 text-base-content min-h-screen">
      <div className="container flex flex-col items-center px-2 md:px-4">
        <h1 className="text-3xl md:text-4xl font-bold text-center p-4">
          Results for &ldquo;{query}&rdquo;
        </h1>
        {hasAnyResults ? (
          <div className="flex flex-col w-full gap-8">
            <div className="flex flex-row flex-wrap justify-between w-full px-4 md:px-20">
              <p className="text-sm md:text-base md:font-bold text-center">
                Page {currentPage} of {Math.min(totalPages, 500)} Pages
              </p>
              <p className="text-sm md:text-base md:font-bold text-center">
                Total Results: {totalResults}
              </p>
            </div>

            {people.length > 0 && (
              <section className="w-full">
                <h2 className="text-2xl font-bold px-2 md:px-0 mb-4">People</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 px-2 md:px-0">
                  {people.map((person) => (
                    <Link
                      key={person.id}
                      to={`/person/${person.id}`}
                      className="rounded overflow-hidden bg-base-100 transition hover:scale-105"
                    >
                      <ImageWithSkeleton
                        src={tmdbImageUrl(person.profile_path, "w342")}
                        alt={person.name}
                        aspectClass="aspect-[2/3]"
                        fallbackText={person.name || "Person"}
                      />
                      <div className="p-2">
                        <p className="font-bold text-sm line-clamp-1">{person.name}</p>
                        {person.known_for_department && (
                          <p className="text-xs opacity-75">{person.known_for_department}</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {(movies.length > 0 || tvShows.length > 0) && (
              <section className="w-full">
                <h2 className="text-2xl font-bold px-2 md:px-0 mb-4">
                  Movies & TV Shows
                </h2>
                <Grid movies={movies} tvShows={tvShows} />
              </section>
            )}
          </div>
        ) : (
          <div className="py-24 flex flex-col justify-center">
            <h2 className="text-2xl font-bold">No results found</h2>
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
