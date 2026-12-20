import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowTopRightOnSquareIcon,
  CalendarIcon,
  ChartBarSquareIcon,
} from "@heroicons/react/24/outline";
import { PlayIcon, StarIcon } from "@heroicons/react/24/solid";

import {
  getTvDetails,
  getTvCredits,
  getTvVideos,
  getTvImages,
  getSimilarTv,
  getTvWatchProviders,
  getTvReviews,
} from "../api/tv";

import FullScreenImagePopup from "../components/FullScreenImagePopup";
import VotingsHeatMapView from "../components/VotingsHeatMap";
import AccountActionsBar from "../components/AccountActionsBar";
import ImageWithSkeleton from "../components/ImageWithSkeleton";
import MediaRow from "../components/MediaRow";
import ErrorState from "../components/ErrorState";
import {
  CastSection,
  DetailsSkeleton,
  GallerySection,
  ReviewsSection,
  ScrollableRow,
  SectionHeading,
  VideosSection,
  WatchProvidersSection,
} from "../components/DetailsSections";
import { tmdbImageUrl } from "../utils/image";
import { formatRating, getRatingToneClass } from "../utils/format";

export default function TvDetails() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const [tv, setTv] = useState({});
  const [tvCredits, setTvCredits] = useState({});
  const [tvVideos, setTvVideos] = useState([]);
  const [tvImages, setTvImages] = useState([]);
  const [tvPoster, setTvPoster] = useState([]);
  const [similarTv, setSimilarTv] = useState([]);
  const [providers, setProviders] = useState({});
  const [reviews, setReviews] = useState([]);

  const [fullScreenImage, setFullScreenImage] = useState(false);
  const [fullScreenImageIndex, setFullScreenImageIndex] = useState(0);
  const [votingsHeatMapView, setVotingsHeatMapView] = useState(false);
  const [posterOrImage, setPosterOrImage] = useState("image");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    setFullScreenImage(false);
    setFullScreenImageIndex(0);
    setVotingsHeatMapView(false);

    const fetchAll = async () => {
      try {
        const [
          detailsRes,
          creditsRes,
          videosRes,
          imagesRes,
          similarRes,
          providersRes,
          reviewsRes,
        ] = await Promise.allSettled([
          getTvDetails(id),
          getTvCredits(id),
          getTvVideos(id),
          getTvImages(id),
          getSimilarTv(id),
          getTvWatchProviders(id),
          getTvReviews(id),
        ]);

        if (ignore) return;

        if (detailsRes.status !== "fulfilled") {
          throw detailsRes.reason;
        }

        const tvData = detailsRes.value;
        setTv(tvData);
        document.title = `TV | ${tvData.name}`;

        setTvCredits(
          creditsRes.status === "fulfilled" ? creditsRes.value || {} : {}
        );
        setTvVideos(
          videosRes.status === "fulfilled" ? videosRes.value?.results || [] : []
        );
        if (imagesRes.status === "fulfilled") {
          setTvImages(imagesRes.value?.backdrops || []);
          setTvPoster(imagesRes.value?.posters || []);
        } else {
          setTvImages([]);
          setTvPoster([]);
        }
        setSimilarTv(
          similarRes.status === "fulfilled"
            ? similarRes.value?.results || []
            : []
        );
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
        console.error("Failed to fetch TV details:", err);
        setError("We couldn't find or load this TV show.");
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

  const rating = formatRating(tv.vote_average);
  const ratingTone = getRatingToneClass(tv.vote_average);
  const trailer =
    tvVideos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    tvVideos.find((v) => v.site === "YouTube");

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
        data={posterOrImage === "poster" ? tvPoster : tvImages}
        display={fullScreenImage}
        setDisplay={setFullScreenImage}
        title={tv.name}
      />

      <VotingsHeatMapView
        tvId={tv.id}
        tvName={tv.name}
        numberOfSeasons={tv.number_of_seasons}
        display={votingsHeatMapView}
        setDisplay={setVotingsHeatMapView}
      />

      <main className="w-full min-h-screen bg-base-300 text-base-content pb-12">
        <section className="relative w-full overflow-hidden bg-base-200">
          {tv.backdrop_path && (
            <div className="absolute inset-0">
              <ImageWithSkeleton
                src={tmdbImageUrl(tv.backdrop_path, "w1280")}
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
                  src={tmdbImageUrl(tv.poster_path, "w500")}
                  alt={tv.name}
                  aspectClass="aspect-[2/3]"
                  loading="eager"
                  fallbackText={tv.name || "TV Show"}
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
                      {tv.vote_count > 0 && (
                        <span className="text-base-content/50 font-normal">
                          ({tv.vote_count.toLocaleString()})
                        </span>
                      )}
                    </span>
                  )}
                  {tv.first_air_date && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-base-100/50 backdrop-blur-md border border-base-content/10 px-3 py-1 text-xs font-medium tabular-nums">
                      <CalendarIcon className="w-3.5 h-3.5 text-base-content/60" />
                      {tv.first_air_date}
                    </span>
                  )}
                  <span className="rounded-full bg-base-100/50 backdrop-blur-md border border-base-content/10 px-3 py-1 text-xs font-medium tabular-nums">
                    {tv.number_of_seasons ?? 0} Seasons &bull;{" "}
                    {tv.number_of_episodes ?? 0} Episodes
                  </span>
                  {tv.status && (
                    <span className="rounded-full bg-primary/20 text-primary border border-primary/25 px-3 py-1 text-xs font-semibold">
                      {tv.status}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                    {tv.name}
                  </h1>
                  {tv.tagline && (
                    <p className="text-sm md:text-base italic text-base-content/70">
                      &ldquo;{tv.tagline}&rdquo;
                    </p>
                  )}
                </div>

                {tv.genres?.length > 0 && (
                  <div className="flex flex-wrap justify-center md:justify-start gap-2">
                    {tv.genres.map((genre) => (
                      <Link
                        to={`/tv/genre/${genre.id}/1`}
                        key={genre.id}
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
                  {tv.number_of_seasons > 0 && (
                    <button
                      type="button"
                      className="ui-btn-glass rounded-full px-5"
                      onClick={() => setVotingsHeatMapView(true)}
                    >
                      <ChartBarSquareIcon className="w-4 h-4" />
                      Votes Heatmap
                    </button>
                  )}
                  {tv.homepage && (
                    <a
                      href={tv.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ui-btn-subtle rounded-full px-5"
                    >
                      Official Site
                      <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                    </a>
                  )}
                </div>

                <AccountActionsBar mediaType="tv" mediaId={tv.id} />

                {tv.overview && (
                  <div className="pt-2 max-w-2xl">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-base-content/50 mb-1.5">
                      Overview
                    </h2>
                    <p className="text-sm md:text-[15px] text-base-content/90 leading-relaxed">
                      {tv.overview}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <WatchProvidersSection providers={providers} />

        {tv.seasons?.length > 0 && (
          <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
            <SectionHeading title="Seasons" count={tv.seasons.length} />
            <ScrollableRow
              label="Seasons"
              itemCount={tv.seasons.length}
              className="flex flex-row flex-nowrap gap-3 md:gap-4 overflow-x-auto pb-2"
            >
              {tv.seasons.map((season) => (
                <div
                  key={season.id}
                  className="shrink-0 w-36 md:w-44 rounded-2xl overflow-hidden bg-base-100/70 border border-base-content/10"
                >
                  <ImageWithSkeleton
                    src={tmdbImageUrl(season.poster_path, "w342")}
                    alt={season.name}
                    aspectClass="aspect-[2/3]"
                    fallbackText={season.name || "Season"}
                  />
                  <div className="p-3 space-y-0.5">
                    <p className="text-sm font-semibold line-clamp-1">
                      {season.name}
                    </p>
                    <p className="text-xs text-base-content/60 tabular-nums">
                      {season.episode_count ?? 0} eps
                      {season.air_date
                        ? ` • ${season.air_date.slice(0, 4)}`
                        : ""}
                    </p>
                  </div>
                </div>
              ))}
            </ScrollableRow>
          </section>
        )}

        <VideosSection videos={tvVideos} />
        <GallerySection
          title="Backdrops"
          items={tvImages}
          mediaTitle={tv.name}
          variant="backdrop"
          onSelect={(index) => openViewer("image", index)}
        />
        <GallerySection
          title="Posters"
          items={tvPoster}
          mediaTitle={tv.name}
          variant="poster"
          onSelect={(index) => openViewer("poster", index)}
        />
        <CastSection cast={tvCredits?.cast} />
        <ReviewsSection reviews={reviews} />

        <div className="pt-4">
          <MediaRow title="Similar TV Shows" items={similarTv} mediaType="tv" />
        </div>
      </main>
    </>
  );
}
