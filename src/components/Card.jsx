import React, { useContext } from "react";
import { Link } from "react-router-dom";

import GenreDBContext from "../Context/GenreDBContext";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function Card(props) {
  const genreDB = useContext(GenreDBContext);
  const type = props.mediaType || props.media_type || (props.title ? "movie" : "tv");
  const displayTitle = props.title || props.name || "Untitled";
  const detailPath = `/${type}/${props.id}`;

  const rawDate = props.release_date || props.first_air_date || "";
  const year = rawDate.slice(0, 4);
  const monthIndex = parseInt(rawDate.slice(5, 7), 10) - 1;
  const formattedDate =
    year && MONTHS[monthIndex] ? `${year} ${MONTHS[monthIndex]}` : year || "";

  const rating =
    typeof props.vote_average === "number" && props.vote_average > 0
      ? props.vote_average.toFixed(1)
      : null;

  return (
    <div className="rounded overflow-hidden transform transition duration-500 md:hover:scale-105 bg-base-100 h-full flex flex-col">
      <Link to={detailPath} className="block">
        <div className="relative w-full rounded overflow-hidden">
          <img
            className="w-full aspect-[2/3] object-cover"
            loading="lazy"
            src={
              props.poster_path
                ? "https://image.tmdb.org/t/p/w300" + props.poster_path
                : "https://via.placeholder.com/300x450?text=" +
                  encodeURIComponent(displayTitle)
            }
            alt={displayTitle}
          />
          {rating && (
            <div className="absolute top-0 right-0 m-2">
              <span className="bg-info text-info-content inline-block rounded-full px-2 py-1 text-xs md:text-base font-normal md:font-semibold">
                {rating}
              </span>
            </div>
          )}
        </div>
        <div className="pt-2 px-4">
          <h2 className="text-base md:text-xl font-bold line-clamp-1">
            {displayTitle}
          </h2>
          {formattedDate && (
            <div className="text-neutral-content">
              <span className="text-xs md:text-sm font-normal md:font-semibold">
                {formattedDate}
              </span>
            </div>
          )}
        </div>
      </Link>
      {props.genre_ids?.length > 0 && (
        <div className="_scroll my-2 px-4 flex flex-row overflow-x-scroll">
          {props.genre_ids.map((id) => {
            const genreName = genreDB?.find((genre) => genre.id === id)?.name;
            if (!genreName) return null;
            return (
              <Link
                key={id}
                to={`/${type}/genre/${id}/1`}
                className="shrink-0 mr-2"
              >
                <span className="bg-neutral text-neutral-content inline-block rounded-full px-2 py-1 text-xs md:text-sm font-normal md:font-semibold truncate">
                  {genreName}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
