import api from "@/services/api";

const guideService = {
  getGuides: (params = {}) =>
    api.get("/guides/", { params }),

  getAllGuides: (params = {}) =>
    api.get("/guides/admin/all", { params }),

  getGuideDetail: (id) =>
    api.get(`/guides/${id}`),

  getAdminGuideDetail: (id) =>
    api.get(`/guides/admin/${id}`),

  createGuide: (data) =>
    api.post("/guides/", data),

  updateGuide: (id, data) =>
    api.put(`/guides/${id}`, data),

  deleteGuide: (id) =>
    api.delete(`/guides/${id}`),
};

export default guideService;