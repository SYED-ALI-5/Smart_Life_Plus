import axios from "axios";

import { API_BASE_PATH } from "./endpoints";

const getApiBaseUrl = () => {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;
  if (configuredBaseUrl) {
    return configuredBaseUrl;
  }
  return `http://localhost:5000${API_BASE_PATH}`;
};

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

const normalizeApiError = (error) => {
  const status = error.response?.status ?? 0;
  const message =
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Something went wrong";

  return {
    status,
    message,
    details: error.response?.data ?? null,
  };
};

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error)),
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalizedError = normalizeApiError(error);

    if (normalizedError.status === 401) {
      localStorage.removeItem("token");
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { severity: "warning", message: "Session expired. Please login again." },
        }),
      );
    }

    if (normalizedError.status >= 500) {
      console.error("Server error:", normalizedError);
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { severity: "error", message: normalizedError.message || "Server error" },
        }),
      );
    } else if (normalizedError.status === 0) {
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { severity: "error", message: "Network error. Check your connection." },
        }),
      );
    }

    return Promise.reject(normalizedError);
  },
);
