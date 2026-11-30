import axios from "axios";
import ENV from "@/config/env";
import tokenStorage from "@/utils/tokenStorage";

const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.API_TIMEOUT,

  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = tokenStorage.get();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      const sentAuthorization =
        error.config?.headers?.Authorization;

      const currentToken = tokenStorage.get();

      if (
        currentToken &&
        sentAuthorization === `Bearer ${currentToken}`
      ) {
        tokenStorage.clear();
      }
    }

    return Promise.reject(error);
  }
);

export default api;
