import React, { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getPopularTvShows, getOnAirTvShows } from "../api/tv";
import MediaListPage from "../components/MediaListPage";
import { usePaginatedFetch } from "../hooks/usePaginatedFetch";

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

  useEffect(() => {
    document.title = `TV Shows | ${title} | Page ${currentPage}`;
  }, [title, currentPage]);

  const { items, totalPages, totalResults, loading, error, retry } =
    usePaginatedFetch(
      () =>
        category === "on_air"
          ? getOnAirTvShows(currentPage)
          : getPopularTvShows(currentPage),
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
      title={title}
      subtitle={subtitle}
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
