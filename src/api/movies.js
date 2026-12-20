import apiClient from "./client";

export const getTrending = async (mediaType = "all", timeWindow = "week") => {
  const { data } = await apiClient.get(`/trending/${mediaType}/${timeWindow}`);
  return data;
};

export const getPopularMovies = async (page = 1) => {
  const { data } = await apiClient.get("/movie/popular", { params: { page } });
  return data;
};

export const getUpcomingMovies = async (page = 1) => {
  const { data } = await apiClient.get("/movie/upcoming", { params: { page } });
  return data;
};

export const getNowPlayingMovies = async (page = 1) => {
  const { data } = await apiClient.get("/movie/now_playing", {
    params: { page },
  });
  return data;
};

export const getTopRatedMovies = async (page = 1) => {
  const { data } = await apiClient.get("/movie/top_rated", {
    params: { page },
  });
  return data;
};

export const getMoviesGenres = async () => {
  const { data } = await apiClient.get("/genre/movie/list");
  return data;
};

export const getMovie = async (id) => {
  const { data } = await apiClient.get(`/movie/${id}`);
  return data;
};

export const getMovieCredits = async (id) => {
  const { data } = await apiClient.get(`/movie/${id}/credits`);
  return data;
};

export const getSimilarMovies = async (id) => {
  const { data } = await apiClient.get(`/movie/${id}/similar`);
  return data;
};

export const getMovieExternalIds = async (id) => {
  const { data } = await apiClient.get(`/movie/${id}/external_ids`);
  return data;
};

export const getMoviesByGenre = async (genreId, page = 1) => {
  const { data } = await apiClient.get("/discover/movie", {
    params: { with_genres: genreId, page },
  });
  return data;
};

export const getMovieVideos = async (id) => {
  const { data } = await apiClient.get(`/movie/${id}/videos`);
  return data;
};

export const getMovieImages = async (id) => {
  const { data } = await apiClient.get(`/movie/${id}/images`);
  return data;
};

export const getMovieWatchProviders = async (id) => {
  const { data } = await apiClient.get(`/movie/${id}/watch/providers`);
  return data;
};

export const getMovieReviews = async (id, page = 1) => {
  const { data } = await apiClient.get(`/movie/${id}/reviews`, {
    params: { page },
  });
  return data;
};

export const searchMulti = async (query, page = 1, signal) => {
  const { data } = await apiClient.get("/search/multi", {
    params: { query, page },
    signal,
  });
  return data;
};

export const searchByType = async (type, query, page = 1, signal) => {
  const endpoint =
    type === "movie" || type === "tv" || type === "person"
      ? `/search/${type}`
      : "/search/multi";
  const { data } = await apiClient.get(endpoint, {
    params: { query, page },
    signal,
  });
  return data;
};
