import { createContext, useContext } from "react";

export const EMPTY_GENRES = {
  all: [],
  movie: [],
  tv: [],
  byId: {},
};

const GenreDBContext = createContext(EMPTY_GENRES);

export function useGenres() {
  return useContext(GenreDBContext) || EMPTY_GENRES;
}

export default GenreDBContext;
