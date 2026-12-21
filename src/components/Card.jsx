import React from "react";
import { Link } from "react-router-dom";
import { StarIcon } from "@heroicons/react/24/solid";

import { useGenres } from "../context/GenreDBContext";
import ImageWithSkeleton from "./ImageWithSkeleton";
import { tmdbImageUrl } from "../utils/image";
import {
  formatRating,
  formatShortDate,
  getRatingToneClass,
} from "../utils/format";

export default function Card({
  id,
  title,
  name,
  mediaType,
  media_type,
  poster_path,
  release_date,
  first_air_date,
  vote_average,
  genre_ids,
  subtitle,
  priority = false,
  showMediaType = false,
}) {
  const { byId } = useGenres();
  const type = mediaType || media_type || (title ? "movie" : "tv");
  const displayTitle = title || name || "Untitled";
  const detailPath = `/${type}/${id}`;
  const formattedDate = formatShortDate(release_date || first_air_date);
  const rating = formatRating(vote_average);
  const ratingTone = getRatingToneClass(vote_average);

  const visibleGenres = (genre_ids || [])
    .map((genreId) => ({
      id: genreId,
      name: byId[genreId],
    }))
    .filter((genre) => Boolean(genre.name));

  return (
    <article className="group rounded-2xl overflow-hidden bg-base-100/70 border border-base-content/10 hover:border-primary/40 hover:-translate-y-1 hover:shadow-2xl hover:shadow-base-content/10 transition-all duration-300 h-full flex flex-col">
      <Link to={detailPath} className="block focus:outline-none">
        <div className="relative w-full overflow-hidden">
          <ImageWithSkeleton
            src={tmdbImageUrl(poster_path, "w342")}
            alt={displayTitle}
            aspectClass="aspect-[2/3]"
            loading={priority ? "eager" : "lazy"}
            fallbackText={displayTitle}
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-base-300/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
          {showMediaType && (
            <span className="absolute top-2 left-2 z-10 rounded-lg bg-base-300/80 backdrop-blur-md border border-base-content/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-base-content shadow-sm">
              {type === "tv" ? "TV" : "Movie"}
            </span>
          )}
          {rating && (
            <span className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 rounded-lg bg-base-300/80 backdrop-blur-md border border-base-content/20 px-2 py-0.5 text-xs font-bold tabular-nums text-base-content shadow-sm">
              <StarIcon className={`w-3.5 h-3.5 ${ratingTone}`} />
              {rating}
            </span>
          )}
        </div>
        <div className="px-3 pt-3 pb-1">
          <h3 className="text-sm md:text-[15px] font-semibold tracking-tight leading-snug line-clamp-1 text-base-content group-hover:text-primary transition-colors min-h-[1.25rem]">
            {displayTitle}
          </h3>
          <p className="text-xs font-medium text-base-content/60 min-h-[1rem] mt-0.5 tabular-nums">
            {formattedDate || "\u00A0"}
          </p>
        </div>
      </Link>
      <div className="_scroll px-3 pb-3 pt-1 mt-auto flex flex-row flex-nowrap gap-1.5 overflow-x-auto items-center min-h-[2rem]">
        {subtitle ? (
          <span className="shrink-0 rounded-full bg-primary/20 text-primary border border-primary/25 px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap">
            {subtitle}
          </span>
        ) : (
          visibleGenres.map((genre) => (
            <Link
              key={genre.id}
              to={`/${type}/genre/${genre.id}/1`}
              className="shrink-0 rounded-full bg-base-200/90 border border-base-content/10 px-2.5 py-0.5 text-[11px] font-medium text-base-content/75 hover:bg-primary hover:text-primary-content hover:border-primary transition-colors whitespace-nowrap"
            >
              {genre.name}
            </Link>
          ))
        )}
      </div>
    </article>
  );
}
