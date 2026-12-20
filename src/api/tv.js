import apiClient from "./client";

export const getPopularTvShows = async (page = 1) => {
  const { data } = await apiClient.get("/tv/popular", { params: { page } });
  return data;
};

export const getOnAirTvShows = async (page = 1) => {
  const { data } = await apiClient.get("/tv/on_the_air", { params: { page } });
  return data;
};

export const getTopRatedTvShows = async (page = 1) => {
  const { data } = await apiClient.get("/tv/top_rated", { params: { page } });
  return data;
};

export const getTvDetails = async (id) => {
  const { data } = await apiClient.get(`/tv/${id}`);
  return data;
};

export const getTvCredits = async (id) => {
  const { data } = await apiClient.get(`/tv/${id}/credits`);
  return data;
};

export const getTvVideos = async (id) => {
  const { data } = await apiClient.get(`/tv/${id}/videos`);
  return data;
};

export const getTvImages = async (id) => {
  const { data } = await apiClient.get(`/tv/${id}/images`);
  return data;
};

export const getSimilarTv = async (id) => {
  const { data } = await apiClient.get(`/tv/${id}/similar`);
  return data;
};

export const getTvGenres = async () => {
  const { data } = await apiClient.get("/genre/tv/list");
  return data;
};

export const getTvByGenre = async (genreId, page = 1) => {
  const { data } = await apiClient.get("/discover/tv", {
    params: { with_genres: genreId, page },
  });
  return data;
};

export const getSeasonsDetails = async (id, seasonNumber) => {
  const { data } = await apiClient.get(`/tv/${id}/season/${seasonNumber}`);
  return data;
};

export const getTvWatchProviders = async (id) => {
  const { data } = await apiClient.get(`/tv/${id}/watch/providers`);
  return data;
};

export const getTvReviews = async (id, page = 1) => {
  const { data } = await apiClient.get(`/tv/${id}/reviews`, {
    params: { page },
  });
  return data;
};
