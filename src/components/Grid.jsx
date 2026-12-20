import React from "react";
import Card from "./Card";

export default function Grid({ movies, tvShows, showMediaType = false }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5 w-full">
      {movies?.map((movie) => (
        <Card
          key={`movie-${movie.id}`}
          {...movie}
          mediaType="movie"
          showMediaType={showMediaType}
        />
      ))}
      {tvShows?.map((tvShow) => (
        <Card
          key={`tv-${tvShow.id}`}
          {...tvShow}
          mediaType="tv"
          showMediaType={showMediaType}
        />
      ))}
    </div>
  );
}
