import axios from "axios";

const apiClient = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  timeout: 15000,
  params: {
    api_key: process.env.REACT_APP_API_KEY,
  },
});

export default apiClient;
