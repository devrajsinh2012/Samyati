import apiClient from "./apiClient";

// Create booking
export const createBooking = async (bookingData) => {
  const { data } = await apiClient.post("/booking", bookingData);
  return data;
};

// Get my bookings
export const getMyBookings = async (params = {}) => {
  const { data } = await apiClient.get("/booking/my", { params });
  return data;
};

// Get single booking
export const getBookingById = async (id) => {
  const { data } = await apiClient.get(`/booking/${id}`);
  return data.data;
};

// Cancel booking
export const cancelBooking = async (id) => {
  const { data } = await apiClient.post(`/booking/${id}/cancel`);
  return data;
};
