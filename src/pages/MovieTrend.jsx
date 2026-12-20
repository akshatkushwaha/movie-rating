import React, { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getPopularMovies, getUpcomingMovies } from "../api/movies";
import MediaListPage from "../components/MediaListPage";
import { usePaginatedFetch } from "../hooks/usePaginatedFetch";

export default function MovieTrend({ category = "popular" }) {
  const navigate = useNavigate();
  const { page } = useParams();

  const parsedPage = parseInt(page, 10);
  const currentPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const title = category === "upcoming" ? "Upcoming Movies" : "Popular Movies";
  const subtitle =
    category === "upcoming"
      ? "Films hitting theaters soon around the world."
      : "The most talked-about movies audiences are watching right now.";

  useEffect(() => {
    document.title = `Movies | ${title} | Page ${currentPage}`;
  }, [title, currentPage]);

  const { items, totalPages, totalResults, loading, error, retry } =
    usePaginatedFetch(
      () =>
        category === "upcoming"
          ? getUpcomingMovies(currentPage)
          : getPopularMovies(currentPage),
      [category, currentPage],
      "Failed to load movies."
    );

  const handlePageChange = useCallback(
    (nextPage) => navigate(`/movie/${category}/${nextPage}`),
    [navigate, category]
  );

  return (
    <MediaListPage
      eyebrow="Discover • Movies"
      title={title}
      subtitle={subtitle}
      items={items}
      mediaType="movie"
      currentPage={currentPage}
      totalPages={totalPages}
      totalResults={totalResults}
      resultsLabel="titles"
      loading={loading}
      error={error}
      onRetry={retry}
      onPageChange={handlePageChange}
      emptyTitle="No movies found"
    />
  );
}
