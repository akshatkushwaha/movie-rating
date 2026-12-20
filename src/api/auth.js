import apiClient from "./client";

export const getRequestToken = async () => {
  const { data } = await apiClient.get("/authentication/token/new");
  return data;
};

export const getSessionId = async (requestToken) => {
  const { data } = await apiClient.post("/authentication/session/new", {
    request_token: requestToken,
  });
  return data;
};

export const deleteSession = async (sessionId) => {
  const { data } = await apiClient.delete("/authentication/session", {
    data: { session_id: sessionId },
  });
  return data;
};
