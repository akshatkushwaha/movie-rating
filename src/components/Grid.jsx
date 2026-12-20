import React from "react";
import Card from "./Card";

export default function Grid({ movies, tvShows }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 p-2 md:p-0 gap-2 md:gap-6 w-full">
      {movies?.map((movie) => (
        <Card key={`movie-${movie.id}`} {...movie} mediaType="movie" />
      ))}
      {tvShows?.map((tvShow) => (
        <Card key={`tv-${tvShow.id}`} {...tvShow} mediaType="tv" />
      ))}
    </div>
  );
}
