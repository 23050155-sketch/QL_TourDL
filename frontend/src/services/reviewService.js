import api from "@/services/api";

const reviewService = {
  getTourReviews: (tourId, params = {}) =>
    api.get(`/reviews/tour/${tourId}`, { params }),

  getReviewSummary: (tourId) =>
    api.get(`/reviews/tour/${tourId}/summary`),

  getMyReviews: (params = {}) =>
    api.get("/reviews/my", { params }),

  getAllReviews: (params = {}) =>
    api.get("/reviews/admin", { params }),

  createReview: (data) =>
    api.post("/reviews/", data),

  updateReview: (id, data) =>
    api.put(`/reviews/${id}`, data),

  deleteReview: (id) =>
    api.delete(`/reviews/${id}`),
};

export default reviewService;