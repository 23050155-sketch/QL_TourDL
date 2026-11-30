import api from "@/services/api";

const authService = {
  register: (data) =>
    api.post("/auth/register", data),

  login: (data) =>
    api.post("/auth/login", data),

  getMe: () =>
    api.get("/auth/me"),

  logout: () =>
    api.post("/auth/logout"),

  adminTest: () =>
    api.get("/auth/admin-test"),
};

export default authService;