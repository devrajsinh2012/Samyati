import axios from "axios";
import { BASE_URL } from "../utils/config";
import toast from "react-hot-toast";

// Create a centralized Axios instance
const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Include httpOnly cookies
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Request interceptor — attach access token from localStorage if present
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 (auto-refresh) and errors centrally
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Auto-refresh on 401 (once)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { data } = await axios.post(
          `${BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        if (data.token) {
          localStorage.setItem("token", data.token);
          originalRequest.headers.Authorization = `Bearer ${data.token}`;
          return apiClient(originalRequest);
        }
      } catch {
        // Refresh failed — clear auth state
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.dispatchEvent(new CustomEvent("auth:logout"));
      }
    }

    // Show error toast for 4xx/5xx (except 401 — handled above)
    if (error.response?.status !== 401) {
      const message =
        error.response?.data?.message ||
        "Something went wrong. Please try again.";
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
