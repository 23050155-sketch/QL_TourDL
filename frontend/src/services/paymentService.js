import api from "@/services/api";

const paymentService = {
  createPayment: (data) =>
    api.post("/payments/", data),

  getMyPayments: (params = {}) =>
    api.get("/payments/my", { params }),

  getAllPayments: (params = {}) =>
    api.get("/payments/admin/all", { params }),

  confirmPayment: (id, data) =>
    api.patch(`/payments/admin/${id}/confirm`, data),
};

export default paymentService;