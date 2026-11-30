import api from "@/services/api";

const scheduleService = {
  getDepartures: (params = {}) =>
    api.get("/departures/", { params }),

  getAllDepartures: (params = {}) =>
    api.get("/departures/admin/all", { params }),

  getDepartureDetail: (id) =>
    api.get(`/departures/${id}`),

  createDeparture: (data) =>
    api.post("/departures/", data),

  updateDeparture: (id, data) =>
    api.put(`/departures/${id}`, data),

  cancelDeparture: (id) =>
    api.delete(`/departures/${id}`),
};

export default scheduleService;