import api from "@/services/api";

const guideAssignmentService = {
  getAssignments: (params = {}) =>
    api.get("/guide-assignments/", { params }),

  createAssignment: (data) =>
    api.post("/guide-assignments/", data),

  deleteAssignment: (id) =>
    api.delete(`/guide-assignments/${id}`),
};

export default guideAssignmentService;