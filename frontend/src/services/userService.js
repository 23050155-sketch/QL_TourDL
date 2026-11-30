import api from "@/services/api";

const userService = {
  updateMe: (data) =>
    api.put("/users/me", data),

  changePassword: (data) =>
    api.put("/users/me/change-password", data),

  getCustomers: (params = {}) =>
    api.get("/users/", { params }),

  getCustomerDetail: (id) =>
    api.get(`/users/${id}`),

  updateCustomerStatus: (id, data) =>
    api.patch(`/users/${id}/status`, data),
};

export default userService;