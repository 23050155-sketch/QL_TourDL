import axios from "axios";
import ENV from "@/config/env";

const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.API_TIMEOUT,

  headers: {
    Accept: "application/json",
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      const sentAuthorization =
        error.config?.headers?.Authorization;

      const currentToken =
        sessionStorage.getItem("access_token");

      if (
        currentToken &&
        sentAuthorization === `Bearer ${currentToken}`
      ) {
        sessionStorage.removeItem("access_token");
      }
    }

    return Promise.reject(error);
  }
);

export default api;