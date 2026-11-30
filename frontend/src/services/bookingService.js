import api from "@/services/api";

const bookingService = {
  createBooking: (data) =>
    api.post("/bookings/", data),

  getMyBookings: (params = {}) =>
    api.get("/bookings/my", { params }),

  getAllBookings: (params = {}) =>
    api.get("/bookings/admin/all", { params }),

  getBookingDetail: (id) =>
    api.get(`/bookings/${id}`),

  getAdminBookingDetail: (id) =>
    api.get(`/bookings/admin/${id}`),

  approveBooking: (id, data) =>
    api.patch(`/bookings/admin/${id}/approve`, data),

  rejectBooking: (id, data) =>
    api.patch(`/bookings/admin/${id}/reject`, data),

  completeBooking: (id, data) =>
    api.patch(`/bookings/admin/${id}/complete`, data),

  cancelBooking: (id, data) =>
    api.patch(`/bookings/${id}/cancel`, data),

  getBookingGuides: (id) =>
    api.get(`/bookings/${id}/guides`),
};

export default bookingService;