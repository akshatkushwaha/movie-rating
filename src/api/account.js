import apiClient from "./client";

export const getAccountDetails = async (sessionId) => {
  const { data } = await apiClient.get("/account", {
    params: { session_id: sessionId },
  });
  return data;
};

export const getAccountStates = async (mediaType, mediaId, sessionId) => {
  const { data } = await apiClient.get(`/${mediaType}/${mediaId}/account_states`, {
    params: { session_id: sessionId },
  });
  return data;
};

export const setFavorite = async (
  accountId,
  sessionId,
  mediaType,
  mediaId,
  favorite
) => {
  const { data } = await apiClient.post(
    `/account/${accountId}/favorite`,
    { media_type: mediaType, media_id: Number(mediaId), favorite },
    { params: { session_id: sessionId } }
  );
  return data;
};

export const setWatchlist = async (
  accountId,
  sessionId,
  mediaType,
  mediaId,
  watchlist
) => {
  const { data } = await apiClient.post(
    `/account/${accountId}/watchlist`,
    { media_type: mediaType, media_id: Number(mediaId), watchlist },
    { params: { session_id: sessionId } }
  );
  return data;
};

export const submitRating = async (mediaType, mediaId, sessionId, value) => {
  const { data } = await apiClient.post(
    `/${mediaType}/${mediaId}/rating`,
    { value },
    { params: { session_id: sessionId } }
  );
  return data;
};

export const removeRating = async (mediaType, mediaId, sessionId) => {
  const { data } = await apiClient.delete(`/${mediaType}/${mediaId}/rating`, {
    params: { session_id: sessionId },
  });
  return data;
};

export const getAccountMediaList = async (
  accountId,
  sessionId,
  listType,
  mediaType,
  page = 1
) => {
  const segment = mediaType === "tv" ? "tv" : "movies";
  const { data } = await apiClient.get(
    `/account/${accountId}/${listType}/${segment}`,
    {
      params: { session_id: sessionId, page, sort_by: "created_at.desc" },
    }
  );
  return data;
};
