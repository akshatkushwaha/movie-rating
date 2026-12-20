import apiClient from "./client";

export const getPersonDetails = async (id) => {
  const { data } = await apiClient.get(`/person/${id}`);
  return data;
};

export const getPersonCombinedCredits = async (id) => {
  const { data } = await apiClient.get(`/person/${id}/combined_credits`);
  return data;
};

export const getPersonExternalIds = async (id) => {
  const { data } = await apiClient.get(`/person/${id}/external_ids`);
  return data;
};
