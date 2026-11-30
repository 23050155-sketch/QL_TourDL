import api from "@/services/api";

const dashboardService = {
  getOverview: (params = {}) =>
    api.get("/dashboard/overview", { params }),

  getBookingStatus: (params = {}) =>
    api.get("/dashboard/booking-status", { params }),

  getMonthlyRevenue: (params = {}) =>
    api.get("/dashboard/monthly-revenue", { params }),

  getTopTours: (params = {}) =>
    api.get("/dashboard/top-tours", { params }),

  getRecentBookings: (params = {}) =>
    api.get("/dashboard/recent-bookings", { params }),
};

export default dashboardService;