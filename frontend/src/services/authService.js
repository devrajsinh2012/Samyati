import apiClient from "./apiClient";

// Register
export const registerUser = async (userData) => {
  const { data } = await apiClient.post("/auth/register", userData);
  return data;
};

// Login
export const loginUser = async (credentials) => {
  const { data } = await apiClient.post("/auth/login", credentials);
  return data;
};

// Logout
export const logoutUser = async () => {
  const { data } = await apiClient.post("/auth/logout");
  return data;
};

// Get current user
export const getCurrentUser = async () => {
  const { data } = await apiClient.get("/auth/me");
  return data.data.user;
};

// Forgot password
export const forgotPassword = async (email) => {
  const { data } = await apiClient.post("/auth/forgot-password", { email });
  return data;
};

// Reset password
export const resetPassword = async (token, password) => {
  const { data } = await apiClient.post("/auth/reset-password", { token, password });
  return data;
};
