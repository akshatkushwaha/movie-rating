import React, { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getOnAirTvShows,
  getPopularTvShows,
  getTopRatedTvShows,
} from "../api/tv";
import MediaListPage from "../components/MediaListPage";
import { usePaginatedFetch } from "../hooks/usePaginatedFetch";

const CATEGORY_META = {
  popular: {
    title: "Popular TV Shows",
    subtitle: "The highest-buzz TV shows viewers are binging right now.",
    fetch: (page) => getPopularTvShows(page),
  },
  on_air: {
    title: "On Air TV Shows",
    subtitle: "Series currently airing new episodes.",
    fetch: (page) => getOnAirTvShows(page),
  },
  top_rated: {
    title: "Top Rated TV Shows",
    subtitle: "Critically acclaimed series ranked highest by TMDB voters.",
    fetch: (page) => getTopRatedTvShows(page),
  },
};

export default function TvShowTrend({ category = "popular" }) {
  const navigate = useNavigate();
  const { page } = useParams();

  const parsedPage = parseInt(page, 10);
  const currentPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const meta = CATEGORY_META[category] || CATEGORY_META.popular;

  useEffect(() => {
    document.title = `TV Shows | ${meta.title} | Page ${currentPage}`;
  }, [meta.title, currentPage]);

  const { items, totalPages, totalResults, loading, error, retry } =
    usePaginatedFetch(
      () => meta.fetch(currentPage),
      [category, currentPage],
      "Failed to load TV shows."
    );

  const handlePageChange = useCallback(
    (nextPage) => navigate(`/tv/${category}/${nextPage}`),
    [navigate, category]
  );

  return (
    <MediaListPage
      eyebrow="Discover • TV Shows"
      title={meta.title}
      subtitle={meta.subtitle}
      items={items}
      mediaType="tv"
      currentPage={currentPage}
      totalPages={totalPages}
      totalResults={totalResults}
      resultsLabel="shows"
      loading={loading}
      error={error}
      onRetry={retry}
      onPageChange={handlePageChange}
      emptyTitle="No TV shows found"
    />
  );
}
