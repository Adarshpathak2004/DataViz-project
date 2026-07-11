import axios from "axios";
import { API_URL } from "@/config/env";
import { getToken, clearToken } from "@/utils/tokenStorage";

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// apiClient is a plain module with no access to router/context, so a 401
// is broadcast as a DOM event instead of handled here directly.
// AuthContext subscribes to "dataviz:unauthorized" and owns the actual
// sign-out + redirect, keeping this file framework-agnostic.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      window.dispatchEvent(new CustomEvent("dataviz:unauthorized"));
    }
    return Promise.reject(normalizeError(error));
  }
);

function normalizeError(error) {
  const message =
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Something went wrong. Please try again.";
  return Object.assign(error, { message });
}
