import axios from "axios";

import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
  notifyAuthExpired,
  refreshAccessToken,
} from "./authToken";

const apiURL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: apiURL,
  withCredentials: true,
});

// Attach access token to requests.
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Handle expired access tokens.
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 responses.
    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // IMPORTANT:
    // Login/register failures are normal authentication errors.
    // Do NOT attempt to refresh the access token for these requests.
    if (
      originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/auth/register") ||
      originalRequest?.url?.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    // Don't retry the same request twice.
    if (originalRequest?._retry) {
      clearAccessToken();
      notifyAuthExpired();

      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Try to get a new access token using the refresh token.
      const data = await refreshAccessToken(() =>
        api.post("/auth/refresh").then((response) => response.data),
      );

      const newAccessToken = data.accessToken;

      setAccessToken(newAccessToken);

      // Attach the new token to the original request.
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      // Retry the original request.
      return api(originalRequest);
    } catch (refreshError) {
      clearAccessToken();
      notifyAuthExpired();

      return Promise.reject(refreshError);
    }
  },
);

export default api;
