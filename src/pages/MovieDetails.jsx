import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowTopRightOnSquareIcon,
  CalendarIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import { PlayIcon, StarIcon } from "@heroicons/react/24/solid";

import ImageWithSkeleton from "../components/ImageWithSkeleton";
import MediaRow from "../components/MediaRow";
import ErrorState from "../components/ErrorState";
import FullScreenImagePopup from "../components/FullScreenImagePopup";
import AccountActionsBar from "../components/AccountActionsBar";
import {
  CastSection,
  DetailsSkeleton,
  GallerySection,
  ProductionFactsSection,
  ReviewsSection,
  VideosSection,
  WatchProvidersSection,
} from "../components/DetailsSections";
import { tmdbImageUrl } from "../utils/image";
import {
  formatRating,
  formatRuntime,
  getRatingToneClass,
} from "../utils/format";

import {
  getMovie,
  getMovieCredits,
  getSimilarMovies,
  getMovieExternalIds,
  getMovieVideos,
  getMovieImages,
  getMovieWatchProviders,
  getMovieReviews,
} from "../api/movies";

export default function MovieDetails() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const [movie, setMovie] = useState({});
  const [cast, setCast] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [externalIds, setExternalIds] = useState({});
  const [videos, setVideos] = useState([]);
  const [images, setImages] = useState([]);
  const [posters, setPosters] = useState([]);
  const [providers, setProviders] = useState({});
  const [reviews, setReviews] = useState([]);

  const [showFullOverview, setShowFullOverview] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState(false);
  const [fullScreenImageIndex, setFullScreenImageIndex] = useState(0);
  const [posterOrImage, setPosterOrImage] = useState("image");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    setShowFullOverview(false);
    setFullScreenImage(false);
    setFullScreenImageIndex(0);

    const fetchAll = async () => {
      try {
        const [
          movieRes,
          creditsRes,
          similarRes,
          externalIdsRes,
          videosRes,
          imagesRes,
          providersRes,
          reviewsRes,
        ] = await Promise.allSettled([
          getMovie(id),
          getMovieCredits(id),
          getSimilarMovies(id),
          getMovieExternalIds(id),
          getMovieVideos(id),
          getMovieImages(id),
          getMovieWatchProviders(id),
          getMovieReviews(id),
        ]);

        if (ignore) return;

        if (movieRes.status !== "fulfilled") {
          throw movieRes.reason;
        }

        const movieData = movieRes.value;
        setMovie(movieData);
        document.title = `Movie | ${movieData.title}`;

        setCast(
          creditsRes.status === "fulfilled" ? creditsRes.value?.cast || [] : []
        );
        setSimilar(
          similarRes.status === "fulfilled"
            ? similarRes.value?.results || []
            : []
        );
        setExternalIds(
          externalIdsRes.status === "fulfilled"
            ? externalIdsRes.value || {}
            : {}
        );
        setVideos(
          videosRes.status === "fulfilled"
            ? [...(videosRes.value?.results || [])].reverse()
            : []
        );
        if (imagesRes.status === "fulfilled") {
          setImages(imagesRes.value?.backdrops || []);
          setPosters(imagesRes.value?.posters || []);
        } else {
          setImages([]);
          setPosters([]);
        }
        setProviders(
          providersRes.status === "fulfilled"
            ? providersRes.value?.results || {}
            : {}
        );
        setReviews(
          reviewsRes.status === "fulfilled"
            ? reviewsRes.value?.results || []
            : []
        );
        setLoading(false);
      } catch (err) {
        if (ignore) return;
        console.error("Failed to fetch movie details:", err);
        setError("We couldn't find or load this movie.");
        setLoading(false);
      }
    };

    fetchAll();

    return () => {
      ignore = true;
    };
  }, [id, retryCount]);

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  const overview = movie.overview || "";
  const shouldTruncateOverview = overview.length > 320;
  const displayedOverview =
    showFullOverview || !shouldTruncateOverview
      ? overview
      : overview.substring(0, 320) + "...";

  const rating = formatRating(movie.vote_average);
  const ratingTone = getRatingToneClass(movie.vote_average);
  const runtimeLabel = formatRuntime(movie.runtime);
  const trailer =
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videos.find((v) => v.site === "YouTube");

  const openViewer = (type, index) => {
    setPosterOrImage(type);
    setFullScreenImageIndex(index);
    setFullScreenImage(true);
  };

  return (
    <>
      <FullScreenImagePopup
        fullScreenImageIndex={fullScreenImageIndex}
        setFullScreenImageIndex={setFullScreenImageIndex}
        data={posterOrImage === "poster" ? posters : images}
        display={fullScreenImage}
        setDisplay={setFullScreenImage}
        title={movie.title}
      />

      <main className="w-full min-h-screen bg-base-300 text-base-content pb-12">
        <section className="relative w-full overflow-hidden bg-base-200">
          {movie.backdrop_path && (
            <div className="absolute inset-0">
              <ImageWithSkeleton
                src={tmdbImageUrl(movie.backdrop_path, "w1280")}
                alt=""
                aspectClass="h-full"
                loading="eager"
                placeholderWidth={1280}
                placeholderHeight={720}
                className="h-full"
                imgClassName="object-cover object-top"
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-base-300 via-base-300/90 to-base-300/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-base-300 via-base-300/50 to-base-300/30" />

          <div className="max-w-screen-2xl mx-auto relative z-10 px-4 md:px-8 py-10 md:py-16">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-8">
              <div className="w-56 sm:w-64 md:w-72 shrink-0 rounded-2xl overflow-hidden shadow-2xl border border-base-content/20 bg-base-100">
                <ImageWithSkeleton
                  src={tmdbImageUrl(movie.poster_path, "w500")}
                  alt={movie.title}
                  aspectClass="aspect-[2/3]"
                  loading="eager"
                  fallbackText={movie.title || "Movie"}
                  placeholderWidth={500}
                  placeholderHeight={750}
                />
              </div>

              <div className="flex-1 text-center md:text-left space-y-4 max-w-3xl">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  {rating && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-base-100/70 backdrop-blur-md border border-base-content/20 px-3 py-1 text-xs font-bold tabular-nums">
                      <StarIcon className={`w-4 h-4 ${ratingTone}`} />
                      {rating}
                      <span className="text-base-content/50 font-medium">
                        / 10
                      </span>
                      {movie.vote_count > 0 && (
                        <span className="text-base-content/50 font-normal">
                          ({movie.vote_count.toLocaleString()})
                        </span>
                      )}
                    </span>
                  )}
                  {runtimeLabel && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-base-100/50 backdrop-blur-md border border-base-content/10 px-3 py-1 text-xs font-medium">
                      <ClockIcon className="w-3.5 h-3.5 text-base-content/60" />
                      {runtimeLabel}
                    </span>
                  )}
                  {movie.release_date && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-base-100/50 backdrop-blur-md border border-base-content/10 px-3 py-1 text-xs font-medium tabular-nums">
                      <CalendarIcon className="w-3.5 h-3.5 text-base-content/60" />
                      {movie.release_date}
                    </span>
                  )}
                  {movie.status && (
                    <span className="rounded-full bg-primary/20 text-primary border border-primary/25 px-3 py-1 text-xs font-semibold">
                      {movie.status}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                    {movie.title}
                  </h1>
                  {movie.tagline && (
                    <p className="text-sm md:text-base italic text-base-content/70">
                      &ldquo;{movie.tagline}&rdquo;
                    </p>
                  )}
                </div>

                {movie.genres?.length > 0 && (
                  <div className="flex flex-wrap justify-center md:justify-start gap-2">
                    {movie.genres.map((genre) => (
                      <Link
                        key={genre.id}
                        to={`/movie/genre/${genre.id}/1`}
                        className="ui-chip-interactive bg-base-100/50 backdrop-blur-md"
                      >
                        {genre.name}
                      </Link>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
                  {trailer && (
                    <a
                      href={`https://www.youtube.com/watch?v=${trailer.key}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ui-btn-primary rounded-full px-6"
                    >
                      <PlayIcon className="w-4 h-4" />
                      Watch Trailer
                    </a>
                  )}
                  {movie.homepage && (
                    <a
                      href={movie.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ui-btn-glass rounded-full px-5"
                    >
                      Official Site
                      <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                    </a>
                  )}
                  {externalIds.imdb_id && (
                    <a
                      href={`https://www.imdb.com/title/${externalIds.imdb_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ui-btn-subtle rounded-full px-4 font-bold tracking-tight"
                    >
                      IMDb
                      <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 opacity-70" />
                    </a>
                  )}
                </div>

                <AccountActionsBar mediaType="movie" mediaId={movie.id} />

                {overview && (
                  <div className="pt-2 max-w-2xl">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-base-content/50 mb-1.5">
                      Overview
                    </h2>
                    <p className="text-sm md:text-[15px] text-base-content/90 leading-relaxed">
                      {displayedOverview}
                      {shouldTruncateOverview && (
                        <button
                          type="button"
                          className="ml-1.5 text-primary font-semibold hover:underline"
                          onClick={() => setShowFullOverview((prev) => !prev)}
                        >
                          {showFullOverview ? "Show less" : "Show more"}
                        </button>
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <WatchProvidersSection providers={providers} />
        <ProductionFactsSection
          budget={movie.budget}
          revenue={movie.revenue}
          companies={movie.production_companies || []}
        />
        <VideosSection videos={videos} />
        <GallerySection
          title="Backdrops"
          items={images}
          mediaTitle={movie.title}
          variant="backdrop"
          onSelect={(index) => openViewer("image", index)}
        />
        <GallerySection
          title="Posters"
          items={posters}
          mediaTitle={movie.title}
          variant="poster"
          onSelect={(index) => openViewer("poster", index)}
        />
        <CastSection cast={cast} />
        <ReviewsSection reviews={reviews} />

        <div className="pt-4">
          <MediaRow title="Similar Movies" items={similar} mediaType="movie" />
        </div>
      </main>
    </>
  );
}
