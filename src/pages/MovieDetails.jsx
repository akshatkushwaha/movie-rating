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
import { tmdbImageUrl } from "../utils/image";
import {
  formatRating,
  formatRuntime,
  getRatingToneClass,
} from "../utils/format";

import {
  getMovie,
  getMovieDetails,
  getSimilarMovies,
  getMovieExternalIds,
  getMovieVideos,
  getMovieImages,
} from "../api/movies";

function SectionHeading({ title, count }) {
  return (
    <h2 className="flex items-center gap-2.5 text-lg md:text-2xl font-bold tracking-tight text-base-content mb-4">
      <span
        aria-hidden="true"
        className="inline-block h-5 md:h-6 w-1 rounded-full bg-primary"
      />
      {title}
      {typeof count === "number" && (
        <span className="text-xs font-semibold text-base-content/50 tabular-nums">
          ({count})
        </span>
      )}
    </h2>
  );
}

function DetailsSkeleton() {
  return (
    <div className="w-full min-h-screen bg-base-300">
      <div className="relative w-full min-h-[460px] md:min-h-[540px] bg-base-200 overflow-hidden">
        <div className="skeleton-shimmer absolute inset-0 opacity-60" />
        <div className="max-w-screen-2xl mx-auto relative z-10 px-4 md:px-8 py-10 md:py-16 flex flex-col md:flex-row gap-8 items-center md:items-end">
          <div className="w-56 md:w-72 shrink-0">
            <div className="skeleton-shimmer w-full aspect-[2/3] rounded-2xl" />
          </div>
          <div className="w-full space-y-4 max-w-2xl">
            <div className="skeleton-shimmer h-10 md:h-14 w-3/4 rounded-xl" />
            <div className="skeleton-shimmer h-5 w-1/2 rounded-lg" />
            <div className="flex gap-2">
              <div className="skeleton-shimmer h-7 w-20 rounded-full" />
              <div className="skeleton-shimmer h-7 w-20 rounded-full" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="skeleton-shimmer h-11 w-36 rounded-full" />
              <div className="skeleton-shimmer h-11 w-36 rounded-full" />
            </div>
            <div className="skeleton-shimmer h-4 w-full rounded-lg mt-4" />
            <div className="skeleton-shimmer h-4 w-5/6 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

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

  const [showFullOverview, setShowFullOverview] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState(false);
  const [fullScreenImageIndex, setFullScreenImageIndex] = useState(0);
  const [posterOrImage, setPosterOrImage] = useState("image");

  useEffect(() => {
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    setShowFullOverview(false);
    setFullScreenImage(false);
    setFullScreenImageIndex(0);
    document.body.classList.remove("overflow-hidden");

    const fetchAll = async () => {
      try {
        const [
          movieRes,
          creditsRes,
          similarRes,
          externalIdsRes,
          videosRes,
          imagesRes,
        ] = await Promise.allSettled([
          getMovie(id),
          getMovieDetails(id),
          getSimilarMovies(id),
          getMovieExternalIds(id),
          getMovieVideos(id),
          getMovieImages(id),
        ]);

        if (ignore) return;

        if (movieRes.status !== "fulfilled") {
          throw movieRes.reason;
        }

        const movieData = movieRes.value.data;
        setMovie(movieData);
        document.title = `Movie | ${movieData.title}`;

        setCast(
          creditsRes.status === "fulfilled"
            ? creditsRes.value.data.cast || []
            : []
        );
        setSimilar(
          similarRes.status === "fulfilled"
            ? similarRes.value.data.results || []
            : []
        );
        setExternalIds(
          externalIdsRes.status === "fulfilled"
            ? externalIdsRes.value.data || {}
            : {}
        );
        setVideos(
          videosRes.status === "fulfilled"
            ? [...(videosRes.value.data.results || [])].reverse()
            : []
        );
        if (imagesRes.status === "fulfilled") {
          setImages(imagesRes.value.data.backdrops || []);
          setPosters(imagesRes.value.data.posters || []);
        } else {
          setImages([]);
          setPosters([]);
        }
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
        {/* Full-bleed Backdrop Hero */}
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

        {/* Videos */}
        {videos.length > 0 && (
          <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
            <SectionHeading title="Videos" count={videos.length} />
            <div className="_scroll flex flex-row flex-nowrap gap-4 overflow-x-auto pb-2">
              {videos.map((video) => (
                <a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group shrink-0 w-56 md:w-64 space-y-2"
                >
                  <div className="relative rounded-2xl overflow-hidden border border-base-content/10 bg-base-100">
                    <ImageWithSkeleton
                      src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                      alt={video.name}
                      aspectClass="aspect-video"
                      fallbackText={video.name || "Video"}
                      placeholderWidth={480}
                      placeholderHeight={270}
                      imgClassName="transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <span className="h-11 w-11 rounded-full bg-base-100/90 text-base-content backdrop-blur-md flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                        <PlayIcon className="w-5 h-5 ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <p className="text-sm font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                    {video.name}
                  </p>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Backdrops */}
        {images.length > 0 && (
          <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
            <SectionHeading title="Backdrops" count={images.length} />
            <div className="_scroll flex flex-row flex-nowrap gap-4 overflow-x-auto pb-2">
              {images.map((image, index) => (
                <button
                  key={image.file_path || index}
                  type="button"
                  onClick={() => {
                    setFullScreenImageIndex(index);
                    setPosterOrImage("image");
                    setFullScreenImage(true);
                    document.body.classList.add("overflow-hidden");
                  }}
                  className="group shrink-0 w-72 md:w-80 rounded-2xl overflow-hidden border border-base-content/10 hover:border-primary/40 transition-all cursor-pointer focus:outline-none"
                >
                  <ImageWithSkeleton
                    src={tmdbImageUrl(image.file_path, "w500")}
                    alt={`${movie.title} backdrop ${index + 1}`}
                    aspectClass="aspect-video"
                    fallbackText={movie.title || "Backdrop"}
                    placeholderWidth={500}
                    placeholderHeight={281}
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Posters */}
        {posters.length > 0 && (
          <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
            <SectionHeading title="Posters" count={posters.length} />
            <div className="_scroll flex flex-row flex-nowrap gap-4 overflow-x-auto pb-2">
              {posters.map((poster, index) => (
                <button
                  key={poster.file_path || index}
                  type="button"
                  onClick={() => {
                    setFullScreenImageIndex(index);
                    setPosterOrImage("poster");
                    setFullScreenImage(true);
                    document.body.classList.add("overflow-hidden");
                  }}
                  className="group shrink-0 w-40 md:w-48 rounded-2xl overflow-hidden border border-base-content/10 hover:border-primary/40 transition-all cursor-pointer focus:outline-none"
                >
                  <ImageWithSkeleton
                    src={tmdbImageUrl(poster.file_path, "w342")}
                    alt={`${movie.title} poster ${index + 1}`}
                    aspectClass="aspect-[2/3]"
                    fallbackText={movie.title || "Poster"}
                    placeholderWidth={342}
                    placeholderHeight={513}
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Cast */}
        {cast.length > 0 && (
          <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
            <SectionHeading title="Cast" count={cast.length} />
            <div className="_scroll flex flex-row flex-nowrap gap-3 md:gap-4 overflow-x-auto pb-2">
              {cast.map((member) => (
                <Link
                  key={member.credit_id || `${member.id}-${member.character}`}
                  to={`/person/${member.id}`}
                  className="group shrink-0 w-36 md:w-40 rounded-2xl overflow-hidden bg-base-100/70 border border-base-content/10 hover:border-primary/40 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
                >
                  <ImageWithSkeleton
                    src={tmdbImageUrl(member.profile_path, "w300")}
                    alt={member.name}
                    aspectClass="aspect-[2/3]"
                    fallbackText={member.name || "Cast"}
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="p-2.5 space-y-0.5">
                    <p className="text-sm font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                      {member.name}
                    </p>
                    <p className="text-xs text-base-content/60 line-clamp-1">
                      {member.character}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Similar Movies */}
        <div className="pt-4">
          <MediaRow title="Similar Movies" items={similar} mediaType="movie" />
        </div>
      </main>
    </>
  );
}
