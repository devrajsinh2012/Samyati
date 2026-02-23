import apiClient from "./apiClient";

// Get all tours (paginated)
export const getTours = async (params = {}) => {
  const { data } = await apiClient.get("/tours", { params });
  return data;
};

// Get single tour
export const getTourById = async (id) => {
  const { data } = await apiClient.get(`/tours/${id}`);
  return data.data;
};

// Get featured tours
export const getFeaturedTours = async () => {
  const { data } = await apiClient.get("/tours/search/getFeaturedTours");
  return data.data;
};

// Search tours
export const searchTours = async (query) => {
  const { data } = await apiClient.get("/tours/search/getTourBySearch", { params: query });
  return data.data;
};

// Tour count
export const getTourCount = async () => {
  const { data } = await apiClient.get("/tours/search/getTourCount");
  return data.data;
};

// ─── Monuments ─────────────────────────────────────────────────────────────────

// Get all monuments (with optional filters)
export const getMonuments = async (params = {}) => {
  const { data } = await apiClient.get("/monuments", { params });
  return data;
};

// Get single monument by ID or slug
export const getMonumentById = async (id) => {
  const { data } = await apiClient.get(`/monuments/${id}`);
  return data.data;
};

// Get featured monuments
export const getFeaturedMonuments = async () => {
  const { data } = await apiClient.get("/monuments/featured");
  return data.data;
};

// Create review
export const createReview = async (reviewData) => {
  const { data } = await apiClient.post("/review", reviewData);
  return data;
};

// Get reviews for a tour/monument
export const getReviews = async (productId) => {
  const { data } = await apiClient.get(`/review/${productId}`);
  return data.data;
};
