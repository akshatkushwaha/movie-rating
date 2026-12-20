import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PlayCircleIcon } from "@heroicons/react/24/outline";

import {
  getTvDetails,
  getTvCredits,
  getTvVideos,
  getTvImages,
  getSimilarTv,
} from "../api/tv";

import FullScreenImagePopup from "../components/FullScreenImagePopup";
import VotingsHeatMapView from "../components/VotingsHeatMap";
import ImageWithSkeleton from "../components/ImageWithSkeleton";
import ErrorState from "../components/ErrorState";
import { tmdbImageUrl } from "../utils/image";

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

  const [fullScreenImage, setFullScreenImage] = useState(false);
  const [fullScreenImageIndex, setFullScreenImageIndex] = useState(0);
  const [votingsHeatMapView, setVotingsHeatMapView] = useState(false);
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
    setFullScreenImage(false);
    setFullScreenImageIndex(0);
    setVotingsHeatMapView(false);
    document.body.classList.remove("overflow-hidden");

    const fetchAll = async () => {
      try {
        const [
          detailsRes,
          creditsRes,
          videosRes,
          imagesRes,
          similarRes,
        ] = await Promise.allSettled([
          getTvDetails(id),
          getTvCredits(id),
          getTvVideos(id),
          getTvImages(id),
          getSimilarTv(id),
        ]);

        if (ignore) return;

        if (detailsRes.status !== "fulfilled") {
          throw detailsRes.reason;
        }

        const tvData = detailsRes.value.data;
        setTv(tvData);
        document.title = `TV | ${tvData.name}`;

        setTvCredits(
          creditsRes.status === "fulfilled" ? creditsRes.value.data || {} : {}
        );
        setTvVideos(
          videosRes.status === "fulfilled"
            ? videosRes.value.data.results || []
            : []
        );
        if (imagesRes.status === "fulfilled") {
          setTvImages(imagesRes.value.data.backdrops || []);
          setTvPoster(imagesRes.value.data.posters || []);
        } else {
          setTvImages([]);
          setTvPoster([]);
        }
        setSimilarTv(
          similarRes.status === "fulfilled"
            ? similarRes.value.data.results || []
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
    return (
      <div className="w-full min-h-screen bg-base-300">
        <div className="flex flex-row flex-wrap container mx-auto md:px-8 py-5 md:py-20 justify-around bg-gray-900 rounded-xl gap-6">
          <div className="w-60 md:w-1/4 px-4 md:px-0">
            <div className="skeleton-shimmer w-full aspect-[2/3] rounded-lg" />
          </div>
          <div className="w-full mx-4 md:mx-0 md:w-2/3 space-y-4">
            <div className="skeleton-shimmer h-10 md:h-14 w-3/4 rounded" />
            <div className="skeleton-shimmer h-6 w-1/3 rounded" />
            <div className="flex gap-2">
              <div className="skeleton-shimmer h-7 w-20 rounded-full" />
              <div className="skeleton-shimmer h-7 w-20 rounded-full" />
            </div>
            <div className="skeleton-shimmer h-4 w-full rounded mt-6" />
            <div className="skeleton-shimmer h-4 w-11/12 rounded" />
            <div className="skeleton-shimmer h-4 w-4/5 rounded" />
          </div>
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

  const formattedRating =
    typeof tv.vote_average === "number" ? tv.vote_average.toFixed(1) : "N/A";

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
        numberOfSeasons={tv.number_of_seasons}
        display={votingsHeatMapView}
        setDisplay={setVotingsHeatMapView}
      />

      <div className="w-full bg-base-300">
        <div className="movie-details flex flex-row flex-wrap container mx-auto md:px-8 py-5 md:py-20 justify-around bg-gray-900 rounded-xl">
          <div className="movie-details__poster px-10 w-full max-w-xs md:max-w-none md:px-0 md:w-1/4 overflow-hidden rounded-lg md:mx-5">
            <ImageWithSkeleton
              src={tmdbImageUrl(tv.poster_path, "w500")}
              alt={tv.name}
              aspectClass="aspect-[2/3]"
              loading="eager"
              fallbackText={tv.name || "TV Show"}
              placeholderWidth={500}
              placeholderHeight={750}
              className="rounded-lg"
            />
          </div>
          <div className="tv-details__info mt-4 md:mt-0 mx-4 md:mx-0 md:w-2/3 text-gray-100">
            <h1 className="text-3xl md:text-5xl font-bold text-center md:text-left">
              {tv.name}
            </h1>
            <div className="py-2">
              <div className="flex flex-row items-center justify-center md:justify-start">
                <span className="text-xl md:text-2xl font-bold">
                  {formattedRating}
                </span>
                <span className="text-xl md:text-2xl font-bold">/10</span>
                <span className="text-sm md:text-base font-mono ml-2">
                  ({tv.vote_count ?? 0} votes)
                </span>
              </div>
              <button
                type="button"
                className="flex flex-row items-center justify-center md:justify-start text-sm md:text-base font-mono font-semibold bg-gray-800 rounded-full p-2 mt-2"
                onClick={() => {
                  setVotingsHeatMapView(true);
                  document.body.classList.add("overflow-hidden");
                }}
              >
                <span className="px-2">View Votes Heatmap</span>
              </button>
              <h2 className="text-sm md:text-base text-center md:text-left font-mono font-semibold mt-2">
                {tv.first_air_date || "Air date TBA"}
              </h2>
              <h2 className="text-sm md:text-base text-center md:text-left font-mono font-semibold">
                Total Seasons: {tv.number_of_seasons ?? 0} | Total Episodes:{" "}
                {tv.number_of_episodes ?? 0}
              </h2>
              <div className="pt-2 flex flex-row flex-wrap gap-2">
                {tv.genres?.map((genre) => (
                  <Link to={`/tv/genre/${genre.id}/1`} key={genre.id}>
                    <span className="inline-block py-1 px-2 text-sm md:text-base font-mono font-semibold bg-gray-800 rounded-full">
                      {genre.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            {tv.homepage && (
              <a
                href={tv.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold"
              >
                <div className="flex flex-row flex-wrap items-center justify-center md:justify-start">
                  <PlayCircleIcon className="h-8 w-8" />
                  <span className="text-sm md:text-base">Watch Here</span>
                </div>
              </a>
            )}
            {tv.overview && (
              <div className="movie-details__overview container py-4">
                <h2 className="text-3xl font-bold">Overview</h2>
                <p className="text-lg py-4 text-justify">{tv.overview}</p>
              </div>
            )}
          </div>
        </div>

        {tv.seasons?.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Seasons</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {tv.seasons.map((season) => (
                <div
                  key={season.id}
                  className="flex flex-col items-start mx-2 md:mx-3"
                >
                  <div className="w-32 overflow-hidden rounded-lg">
                    <ImageWithSkeleton
                      src={tmdbImageUrl(season.poster_path, "w342")}
                      alt={season.name}
                      aspectClass="aspect-[2/3]"
                      fallbackText={season.name || "Season"}
                    />
                  </div>
                  <div className="flex flex-col w-32 line-clamp-4">
                    <span className="text-base font-bold">{season.name}</span>
                    {season.air_date && (
                      <span className="text-base font-mono">
                        {season.air_date}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tvVideos.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Videos</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {tvVideos.map((video) => (
                <a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="flex flex-col items-start mx-2 md:mx-3">
                    <div className="w-48 overflow-hidden rounded-lg">
                      <ImageWithSkeleton
                        src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                        alt={video.name}
                        aspectClass="aspect-video"
                        fallbackText={video.name || "Video"}
                        placeholderWidth={480}
                        placeholderHeight={270}
                      />
                    </div>
                    <div className="flex flex-col w-48 line-clamp-2">
                      <span className="text-base font-bold">{video.name}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {tvImages.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Images</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {tvImages.map((image, index) => (
                <div
                  key={image.file_path || index}
                  className="flex flex-col items-start mx-2 md:mx-3 cursor-pointer shrink-0"
                  onClick={() => {
                    setFullScreenImage(true);
                    setPosterOrImage("image");
                    setFullScreenImageIndex(index);
                    document.body.classList.add("overflow-hidden");
                  }}
                >
                  <div className="w-72 overflow-hidden rounded-lg">
                    <ImageWithSkeleton
                      src={tmdbImageUrl(image.file_path, "w500")}
                      alt={tv.name}
                      aspectClass="aspect-video"
                      fallbackText={tv.name || "Backdrop"}
                      placeholderWidth={500}
                      placeholderHeight={281}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tvPoster.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Posters</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {tvPoster.map((image, index) => (
                <div
                  key={image.file_path || index}
                  className="flex flex-col items-start mx-2 md:mx-3 cursor-pointer shrink-0"
                  onClick={() => {
                    setFullScreenImage(true);
                    setPosterOrImage("poster");
                    setFullScreenImageIndex(index);
                    document.body.classList.add("overflow-hidden");
                  }}
                >
                  <div className="w-52 md:w-60 overflow-hidden rounded-lg">
                    <ImageWithSkeleton
                      src={tmdbImageUrl(image.file_path, "w342")}
                      alt={tv.name}
                      aspectClass="aspect-[2/3]"
                      fallbackText={tv.name || "Poster"}
                      placeholderWidth={342}
                      placeholderHeight={513}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tvCredits?.cast?.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Cast</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {tvCredits.cast.map((member) => (
                <Link
                  key={member.credit_id || `${member.id}-${member.character}`}
                  to={`/person/${member.id}`}
                >
                  <div className="flex flex-col items-start mx-2 md:mx-3">
                    <div className="w-32 overflow-hidden rounded-lg">
                      <ImageWithSkeleton
                        src={tmdbImageUrl(member.profile_path, "w300")}
                        alt={member.name}
                        aspectClass="aspect-[2/3]"
                        fallbackText={member.name || "Cast"}
                      />
                    </div>
                    <div className="flex flex-col w-32 line-clamp-4">
                      <span className="text-base font-bold">{member.name}</span>
                      <span className="text-base font-mono">
                        {member.character}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {similarTv.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Similar TV Shows</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {similarTv.map((show) => (
                <Link key={show.id} to={`/tv/${show.id}`}>
                  <div className="flex flex-col items-start mx-2 md:mx-3">
                    <div className="w-32 overflow-hidden rounded-lg">
                      <ImageWithSkeleton
                        src={tmdbImageUrl(show.poster_path, "w342")}
                        alt={show.name}
                        aspectClass="aspect-[2/3]"
                        fallbackText={show.name || "TV Show"}
                      />
                    </div>
                    <div className="flex flex-col w-32 line-clamp-4">
                      <span className="text-base font-bold">{show.name}</span>
                      {show.first_air_date && (
                        <span className="text-base font-mono">
                          {show.first_air_date}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
