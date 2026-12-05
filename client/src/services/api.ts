
import axios from "axios";
import { store } from "../app/store";

export interface ApiError {
  message: string;
  status?: number;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: Attach JWT token
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Response interceptor: Handle API errors globally
api.interceptors.response.use(
  (response) => response,

  (error): Promise<never> => {
    const apiError: ApiError = {
      message:
        error.response?.data?.message ||
        (error.response
          ? "Something went wrong. Please try again."
          : "Unable to connect to the server. Check your internet connection."),
      status: error.response?.status,
    };

    return Promise.reject(apiError);
  }
);
