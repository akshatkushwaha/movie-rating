import apiClient from "./client";

export const getAccountDetails = async (sessionId) => {
  const { data } = await apiClient.get("/account", {
    params: { session_id: sessionId },
  });
  return data;
};
