import React, { useCallback, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useGenres } from "../context/GenreDBContext";
import { getMoviesByGenre } from "../api/movies";
import { getTvByGenre } from "../api/tv";
import MediaListPage from "../components/MediaListPage";
import { usePaginatedFetch } from "../hooks/usePaginatedFetch";

export default function GenreGrid({ mediaType = "movie" }) {
  const navigate = useNavigate();
  const { id: genreId, page } = useParams();
  const { byId } = useGenres();

  const parsedPage = parseInt(page, 10);
  const currentPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const isTv = mediaType === "tv";
  const genreName = byId[genreId] || `Genre ${genreId}`;
  const mediaLabel = isTv ? "TV Shows" : "Movies";

  useEffect(() => {
    document.title = `${mediaLabel} | ${genreName} | Page ${currentPage}`;
  }, [mediaLabel, genreName, currentPage]);

  const { items, totalPages, totalResults, loading, error, retry } =
    usePaginatedFetch(
      () =>
        isTv
          ? getTvByGenre(genreId, currentPage)
          : getMoviesByGenre(genreId, currentPage),
      [genreId, currentPage, isTv],
      "Failed to load results for this genre."
    );

  const handlePageChange = useCallback(
    (nextPage) => navigate(`/${mediaType}/genre/${genreId}/${nextPage}`),
    [navigate, mediaType, genreId]
  );

  const mediaToggle = (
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
  );

  return (
    <MediaListPage
      eyebrow={`Genre • ${mediaLabel}`}
      title={`${genreName} ${mediaLabel}`}
      headerExtra={mediaToggle}
      items={items}
      mediaType={mediaType}
      currentPage={currentPage}
      totalPages={totalPages}
      totalResults={totalResults}
      resultsLabel="results"
      loading={loading}
      error={error}
      onRetry={retry}
      onPageChange={handlePageChange}
      emptyContent={
        <div className="ui-surface py-24 text-center space-y-3">
          <h2 className="text-2xl font-bold">
            No {mediaLabel.toLowerCase()} found
          </h2>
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
      }
    />
  );
}
