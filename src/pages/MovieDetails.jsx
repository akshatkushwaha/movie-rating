import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PlayCircleIcon } from "@heroicons/react/24/outline";

import MovieCard from "../components/Card";
import ImageWithSkeleton from "../components/ImageWithSkeleton";
import ErrorState from "../components/ErrorState";
import FullScreenImagePopup from "../components/FullScreenImagePopup";
import { tmdbImageUrl } from "../utils/image";

import {
  getMovie,
  getMovieDetails,
  getSimilarMovies,
  getMovieExternalIds,
  getMovieVideos,
  getMovieImages,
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
    return (
      <div className="w-full min-h-screen bg-base-300">
        <div className="flex flex-row flex-wrap container mx-auto md:px-8 py-5 md:py-20 justify-around bg-gray-900 rounded-xl gap-6">
          <div className="w-60 md:w-1/4 px-4 md:px-0">
            <div className="skeleton-shimmer w-full aspect-[2/3] rounded-lg" />
          </div>
          <div className="w-full mx-4 md:mx-0 md:w-2/3 space-y-4">
            <div className="skeleton-shimmer h-10 md:h-14 w-3/4 rounded" />
            <div className="skeleton-shimmer h-5 w-1/3 rounded" />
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

  const overview = movie.overview || "";
  const shouldTruncateOverview = overview.length > 300;
  const displayedOverview =
    showFullOverview || !shouldTruncateOverview
      ? overview
      : overview.substring(0, 300) + "...";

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

      <div className="w-full bg-base-300">
        <div className="flex flex-row flex-wrap container mx-auto md:px-8 py-5 md:py-20 justify-around bg-gray-900 rounded-xl">
          <div className="px-10 w-full max-w-xs md:max-w-none md:px-0 md:w-1/4 overflow-hidden rounded-lg md:mx-5">
            <ImageWithSkeleton
              src={tmdbImageUrl(movie.poster_path, "w500")}
              alt={movie.title}
              aspectClass="aspect-[2/3]"
              loading="eager"
              fallbackText={movie.title || "Movie"}
              placeholderWidth={500}
              placeholderHeight={750}
              className="rounded-lg"
            />
          </div>
          <div className="mt-4 md:mt-0 mx-4 md:mx-0 md:w-2/3 text-gray-100">
            <h1 className="text-3xl md:text-5xl font-bold text-center md:text-left">
              {movie.title}
            </h1>
            <div className="py-2">
              <div>
                <h2 className="py-1 text-sm md:text-base text-center md:text-left font-mono font-semibold">
                  {movie.runtime ? `${movie.runtime} min | ` : ""}
                  {movie.release_date || "Release date TBA"}
                </h2>
              </div>
              <div className="flex flex-row flex-wrap gap-2 pt-1">
                {movie.genres?.map((genre) => (
                  <Link key={genre.id} to={`/movie/genre/${genre.id}/1`}>
                    <span className="inline-block py-1 px-2 text-sm md:text-base font-mono font-semibold bg-gray-800 rounded-full">
                      {genre.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            {movie.homepage && (
              <a
                href={movie.homepage}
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
            {externalIds.imdb_id && (
              <div className="flex flex-row flex-wrap items-end">
                <h2 className="text-lg md:text-xl font-bold">
                  External Links:{" "}
                </h2>
                <a
                  href={`https://www.imdb.com/title/${externalIds.imdb_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pl-5"
                >
                  <img
                    src="https://img.icons8.com/color/48/000000/imdb.png"
                    alt="IMDb"
                    className="h-10 item-end"
                  />
                </a>
              </div>
            )}
            {overview && (
              <div className="container py-4">
                <h2 className="text-3xl font-bold">Overview</h2>
                <p className="text-lg py-4 text-justify">
                  {displayedOverview}
                  {shouldTruncateOverview && (
                    <span
                      className="text-sm font-bold cursor-pointer"
                      onClick={() => setShowFullOverview(!showFullOverview)}
                    >
                      {showFullOverview ? " Show Less" : " Show More"}
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
        {videos.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Videos</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {videos.map((video) => (
                <a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="flex flex-col items-start mx-2 md:mx-3">
                    <div className="movie-details_videos w-48 overflow-hidden rounded-lg">
                      <ImageWithSkeleton
                        src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                        alt={video.name}
                        aspectClass="aspect-video"
                        fallbackText={video.name || "Video"}
                        placeholderWidth={480}
                        placeholderHeight={270}
                      />
                    </div>
                    <span className="text-base font-bold line-clamp-2 w-48">
                      {video.name}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
        {images.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Images</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {images.map((image, index) => (
                <div key={image.file_path || index} className="mx-2 md:mx-3 shrink-0">
                  <div
                    className="movie-details_images w-72 overflow-hidden rounded-lg cursor-pointer"
                    onClick={() => {
                      setFullScreenImageIndex(index);
                      setPosterOrImage("image");
                      setFullScreenImage(true);
                      document.body.classList.add("overflow-hidden");
                    }}
                  >
                    <ImageWithSkeleton
                      src={tmdbImageUrl(image.file_path, "w500")}
                      alt={movie.title}
                      aspectClass="aspect-video"
                      fallbackText={movie.title || "Backdrop"}
                      placeholderWidth={500}
                      placeholderHeight={281}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {posters.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Posters</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {posters.map((poster, index) => (
                <div key={poster.file_path || index} className="mx-2 md:mx-3 shrink-0">
                  <div
                    className="movie-details_poster w-52 md:w-60 overflow-hidden rounded-lg cursor-pointer"
                    onClick={() => {
                      setFullScreenImageIndex(index);
                      setPosterOrImage("poster");
                      setFullScreenImage(true);
                      document.body.classList.add("overflow-hidden");
                    }}
                  >
                    <ImageWithSkeleton
                      src={tmdbImageUrl(poster.file_path, "w342")}
                      alt={movie.title}
                      aspectClass="aspect-[2/3]"
                      fallbackText={movie.title || "Poster"}
                      placeholderWidth={342}
                      placeholderHeight={513}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {cast.length > 0 && (
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold p-4 md:p-10">Cast</h2>
            <div className="_scroll flex flex-row flex-nowrap overflow-x-auto">
              {cast.map((member) => (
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
        {similar.length > 0 && (
          <div className="container mx-auto bg-base-300">
            <h2 className="text-3xl font-bold p-4 md:p-10">Similar Movies</h2>
            <div className="_scroll flex flex-row flex-nowrap py-6 overflow-x-auto">
              {similar.map((item) => (
                <div key={item.id} className="mx-2 w-40 md:w-60 shrink-0">
                  <MovieCard {...item} mediaType="movie" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
