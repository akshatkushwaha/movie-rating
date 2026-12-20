import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  InformationCircleIcon,
  SparklesIcon,
  StarIcon,
} from "@heroicons/react/24/solid";

import { useGenres } from "../context/GenreDBContext";
import ImageWithSkeleton from "../components/ImageWithSkeleton";
import MediaRow from "../components/MediaRow";
import ErrorState from "../components/ErrorState";
import { tmdbImageUrl } from "../utils/image";
import { formatRating, getRatingToneClass } from "../utils/format";

import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getTrending,
  getUpcomingMovies,
} from "../api/movies";
import { getOnAirTvShows, getPopularTvShows } from "../api/tv";

const HERO_COUNT = 5;
const HERO_INTERVAL_MS = 7000;

function isWatchableMedia(item) {
  return item && (item.media_type === "movie" || item.media_type === "tv");
}

function HeroSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading featured title"
      className="relative w-full min-h-[420px] md:min-h-[540px] lg:min-h-[600px] bg-base-200 overflow-hidden"
    >
      <div className="skeleton-shimmer absolute inset-0" />
      <div className="max-w-screen-2xl mx-auto relative z-10 px-4 md:px-8 py-10 md:py-16 flex flex-col justify-end min-h-[420px] md:min-h-[540px] lg:min-h-[600px]">
        <div className="max-w-2xl space-y-4">
          <div className="skeleton-shimmer h-6 w-40 rounded-full" />
          <div className="skeleton-shimmer h-10 md:h-14 w-3/4 rounded-xl" />
          <div className="skeleton-shimmer h-5 w-1/2 rounded-lg" />
          <div className="skeleton-shimmer h-4 w-full rounded-lg" />
          <div className="skeleton-shimmer h-4 w-5/6 rounded-lg" />
          <div className="flex gap-3 pt-2">
            <div className="skeleton-shimmer h-11 w-36 rounded-xl" />
            <div className="skeleton-shimmer h-11 w-36 rounded-xl" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const genres = useGenres();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const [trendingCache, setTrendingCache] = useState({ week: [], day: [] });
  const [trendingWindow, setTrendingWindow] = useState("week");
  const [trendingLoading, setTrendingLoading] = useState(false);

  const [nowPlaying, setNowPlaying] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [popularTv, setPopularTv] = useState([]);
  const [onAirTv, setOnAirTv] = useState([]);

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [genreMode, setGenreMode] = useState("movie");

  useEffect(() => {
    document.title = "MovieDB | Discover Movies & TV Shows";
  }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    const loadHomeData = async () => {
      const results = await Promise.allSettled([
        getTrending("all", "week"),
        getNowPlayingMovies(1),
        getPopularMovies(1),
        getUpcomingMovies(1),
        getTopRatedMovies(1),
        getPopularTvShows(1),
        getOnAirTvShows(1),
      ]);

      if (ignore) return;

      const allFailed = results.every((result) => result.status === "rejected");
      if (allFailed) {
        setError("We couldn't load recommendations right now.");
        setLoading(false);
        return;
      }

      const [
        trendingRes,
        nowPlayingRes,
        popularMoviesRes,
        upcomingRes,
        topRatedRes,
        popularTvRes,
        onAirTvRes,
      ] = results;

      const weeklyTrending =
        trendingRes.status === "fulfilled"
          ? (trendingRes.value?.results || []).filter(isWatchableMedia)
          : [];

      setTrendingCache((prev) => ({ ...prev, week: weeklyTrending }));
      setNowPlaying(
        nowPlayingRes.status === "fulfilled"
          ? nowPlayingRes.value?.results || []
          : []
      );
      setPopularMovies(
        popularMoviesRes.status === "fulfilled"
          ? popularMoviesRes.value?.results || []
          : []
      );
      setUpcomingMovies(
        upcomingRes.status === "fulfilled"
          ? upcomingRes.value?.results || []
          : []
      );
      setTopRatedMovies(
        topRatedRes.status === "fulfilled"
          ? (topRatedRes.value?.results || []).slice(0, 10)
          : []
      );
      setPopularTv(
        popularTvRes.status === "fulfilled"
          ? popularTvRes.value?.results || []
          : []
      );
      setOnAirTv(
        onAirTvRes.status === "fulfilled"
          ? onAirTvRes.value?.results || []
          : []
      );
      setHeroIndex(0);
      setLoading(false);
    };

    loadHomeData();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  const handleTrendingWindowChange = async (nextWindow) => {
    setTrendingWindow(nextWindow);
    if (trendingCache[nextWindow].length > 0) return;

    setTrendingLoading(true);
    try {
      const data = await getTrending("all", nextWindow);
      const items = (data?.results || []).filter(isWatchableMedia);
      setTrendingCache((prev) => ({ ...prev, [nextWindow]: items }));
    } catch (err) {
      console.error("Failed to fetch trending titles:", err);
    } finally {
      setTrendingLoading(false);
    }
  };

  const heroItems = (
    trendingCache.week.length > 0 ? trendingCache.week : popularMovies
  )
    .filter((item) => item.backdrop_path)
    .slice(0, HERO_COUNT);

  useEffect(() => {
    if (heroPaused || heroItems.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroItems.length);
    }, HERO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [heroPaused, heroItems.length]);

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  const activeHero = heroItems[heroIndex] || heroItems[0];
  const heroType = activeHero
    ? activeHero.media_type || (activeHero.title ? "movie" : "tv")
    : "movie";
  const heroTitle = activeHero?.title || activeHero?.name || "";
  const heroYear = (
    activeHero?.release_date ||
    activeHero?.first_air_date ||
    ""
  ).slice(0, 4);
  const heroRating = formatRating(activeHero?.vote_average);
  const heroRatingTone = getRatingToneClass(activeHero?.vote_average);

  const trendingItems = trendingCache[trendingWindow];

  return (
    <main className="w-full min-h-screen bg-base-300 text-base-content pb-12">
      {/* Spotlight Hero */}
      {loading || !activeHero ? (
        loading ? (
          <HeroSkeleton />
        ) : null
      ) : (
        <section
          aria-label="Featured spotlight"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          onFocus={() => setHeroPaused(true)}
          onBlur={() => setHeroPaused(false)}
          className="relative w-full min-h-[420px] md:min-h-[540px] lg:min-h-[600px] overflow-hidden bg-base-200"
        >
          <div className="absolute inset-0">
            <ImageWithSkeleton
              src={tmdbImageUrl(activeHero.backdrop_path, "w1280")}
              alt={heroTitle}
              aspectClass="h-full"
              loading="eager"
              placeholderWidth={1280}
              placeholderHeight={720}
              className="h-full"
              imgClassName="object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-base-300 via-base-300/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-base-300 via-base-300/20 to-transparent" />
          </div>

          <div className="max-w-screen-2xl mx-auto relative z-10 px-4 md:px-8 min-h-[420px] md:min-h-[540px] lg:min-h-[600px] flex flex-col justify-end py-10 md:py-16">
            <div className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/90 backdrop-blur-md text-primary-content px-3 py-1 text-xs font-semibold shadow-lg shadow-primary/25">
                  <SparklesIcon className="w-3.5 h-3.5" />#{heroIndex + 1} Trending
                </span>
                <span className="rounded-full bg-base-100/60 backdrop-blur-md border border-base-content/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                  {heroType === "tv" ? "TV Show" : "Movie"}
                </span>
                {heroRating && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-base-100/70 backdrop-blur-md border border-base-content/20 px-3 py-1 text-xs font-bold tabular-nums">
                    <StarIcon className={`w-3.5 h-3.5 ${heroRatingTone}`} />
                    {heroRating}
                  </span>
                )}
                {heroYear && (
                  <span className="text-sm font-semibold text-base-content/80 px-1 tabular-nums">
                    {heroYear}
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.08]">
                {heroTitle}
              </h1>

              {activeHero.genre_ids?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {activeHero.genre_ids.slice(0, 4).map((id) => {
                    const name = genres.byId[id];
                    if (!name) return null;
                    return (
                      <Link
                        key={id}
                        to={`/${heroType}/genre/${id}/1`}
                        className="rounded-full bg-base-100/50 backdrop-blur-md border border-base-content/20 px-3 py-1 text-xs font-medium text-base-content/90 hover:bg-primary hover:text-primary-content hover:border-primary transition-colors"
                      >
                        {name}
                      </Link>
                    );
                  })}
                </div>
              )}

              {activeHero.overview && (
                <p className="text-sm md:text-[15px] text-base-content/90 line-clamp-3 max-w-xl leading-relaxed">
                  {activeHero.overview}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={`/${heroType}/${activeHero.id}`}
                  className="ui-btn-primary rounded-full px-6"
                >
                  <InformationCircleIcon className="w-5 h-5" />
                  View Details
                </Link>
                <Link
                  to={heroType === "tv" ? "/tv/popular/1" : "/movie/popular/1"}
                  className="ui-btn-glass rounded-full px-6"
                >
                  Browse {heroType === "tv" ? "TV Shows" : "Movies"}
                </Link>
              </div>
            </div>

            {heroItems.length > 1 && (
              <div className="flex items-center justify-between md:justify-end gap-2.5 mt-8">
                <button
                  type="button"
                  aria-label="Previous featured title"
                  onClick={() =>
                    setHeroIndex(
                      (prev) => (prev - 1 + heroItems.length) % heroItems.length
                    )
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-base-100/50 backdrop-blur-md border border-base-content/20 text-base-content hover:bg-primary hover:text-primary-content hover:border-primary transition-all"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2 rounded-full bg-base-100/40 backdrop-blur-md border border-base-content/10 px-3 py-2">
                  {heroItems.map((item, idx) => (
                    <button
                      key={`${item.media_type || "movie"}-${item.id}`}
                      type="button"
                      aria-label={`Show slide ${idx + 1}: ${item.title || item.name}`}
                      aria-current={idx === heroIndex ? "true" : undefined}
                      onClick={() => setHeroIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === heroIndex
                          ? "w-7 bg-primary"
                          : "w-2 bg-base-content/40 hover:bg-base-content/70"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next featured title"
                  onClick={() =>
                    setHeroIndex((prev) => (prev + 1) % heroItems.length)
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-base-100/50 backdrop-blur-md border border-base-content/20 text-base-content hover:bg-primary hover:text-primary-content hover:border-primary transition-all"
                >
                  <ChevronRightIcon className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Quick Genre Discovery Ribbon */}
      {(genreMode === "tv" ? genres.tv : genres.movie).length > 0 && (
        <section
          aria-label="Browse by genre"
          className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-6 pb-2"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="inline-flex shrink-0 bg-base-100/70 border border-base-content/10 rounded-full p-1 w-fit backdrop-blur-md">
              <button
                type="button"
                onClick={() => setGenreMode("movie")}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
                  genreMode === "movie"
                    ? "bg-primary text-primary-content shadow-sm"
                    : "text-base-content/70 hover:text-base-content"
                }`}
              >
                Movies
              </button>
              <button
                type="button"
                onClick={() => setGenreMode("tv")}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
                  genreMode === "tv"
                    ? "bg-primary text-primary-content shadow-sm"
                    : "text-base-content/70 hover:text-base-content"
                }`}
              >
                TV
              </button>
            </div>
            <div className="_scroll flex flex-row flex-nowrap gap-2 overflow-x-auto py-1">
              {(genreMode === "tv" ? genres.tv : genres.movie).map((genre) => (
                <Link
                  key={genre.id}
                  to={`/${genreMode}/genre/${genre.id}/1`}
                  className="shrink-0 ui-chip-interactive py-1.5 px-3.5 text-xs md:text-[13px]"
                >
                  {genre.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Row with Today / This Week Switch */}
      <MediaRow
        title="Trending Now"
        items={trendingItems}
        loading={loading || trendingLoading}
        showMediaType
        priorityCount={5}
        headerExtra={
          <div className="inline-flex bg-base-100/70 border border-base-content/10 rounded-full p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => handleTrendingWindowChange("day")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                trendingWindow === "day"
                  ? "bg-primary text-primary-content shadow-sm"
                  : "text-base-content/70 hover:text-base-content"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => handleTrendingWindowChange("week")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                trendingWindow === "week"
                  ? "bg-primary text-primary-content shadow-sm"
                  : "text-base-content/70 hover:text-base-content"
              }`}
            >
              This Week
            </button>
          </div>
        }
      />

      {/* In Theaters */}
      <MediaRow
        title="In Theaters Now"
        items={nowPlaying}
        mediaType="movie"
        loading={loading}
        seeAllTo="/movie/now_playing/1"
      />

      {/* Top 10 Rated Ranked Strip */}
      <MediaRow
        title="Top 10 Rated Movies"
        items={topRatedMovies}
        mediaType="movie"
        loading={loading}
        ranked
        seeAllTo="/movie/top_rated/1"
      />

      {/* Popular Movies */}
      <MediaRow
        title="Popular Movies"
        items={popularMovies}
        mediaType="movie"
        loading={loading}
        seeAllTo="/movie/popular/1"
      />

      {/* Upcoming Releases */}
      <MediaRow
        title="Upcoming Releases"
        items={upcomingMovies}
        mediaType="movie"
        loading={loading}
        seeAllTo="/movie/upcoming/1"
      />

      {/* Popular TV Shows */}
      <MediaRow
        title="Popular TV Shows"
        items={popularTv}
        mediaType="tv"
        loading={loading}
        seeAllTo="/tv/popular/1"
      />

      {/* On The Air TV Shows */}
      <MediaRow
        title="On The Air"
        items={onAirTv}
        mediaType="tv"
        loading={loading}
        seeAllTo="/tv/on_air/1"
      />
    </main>
  );
}
