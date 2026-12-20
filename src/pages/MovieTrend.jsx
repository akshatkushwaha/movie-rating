import React, { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
} from "../api/movies";
import MediaListPage from "../components/MediaListPage";
import { usePaginatedFetch } from "../hooks/usePaginatedFetch";

const CATEGORY_META = {
  popular: {
    title: "Popular Movies",
    subtitle: "The most talked-about movies audiences are watching right now.",
    fetch: (page) => getPopularMovies(page),
  },
  upcoming: {
    title: "Upcoming Movies",
    subtitle: "Films hitting theaters soon around the world.",
    fetch: (page) => getUpcomingMovies(page),
  },
  top_rated: {
    title: "Top Rated Movies",
    subtitle: "The highest-rated films of all time according to TMDB voters.",
    fetch: (page) => getTopRatedMovies(page),
  },
  now_playing: {
    title: "In Theaters Now",
    subtitle: "Movies currently playing in theaters.",
    fetch: (page) => getNowPlayingMovies(page),
  },
};

export default function MovieTrend({ category = "popular" }) {
  const navigate = useNavigate();
  const { page } = useParams();

  const parsedPage = parseInt(page, 10);
  const currentPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const meta = CATEGORY_META[category] || CATEGORY_META.popular;

  useEffect(() => {
    document.title = `Movies | ${meta.title} | Page ${currentPage}`;
  }, [meta.title, currentPage]);

  const { items, totalPages, totalResults, loading, error, retry } =
    usePaginatedFetch(
      () => meta.fetch(currentPage),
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
      title={meta.title}
      subtitle={meta.subtitle}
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
