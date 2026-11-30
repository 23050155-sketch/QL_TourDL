import api from "@/services/api";

const tourService = {
  getTours: () =>
    api.get("/tours/"),

  getAllTours: (params = {}) =>
    api.get("/tours/admin/all", { params }),

  searchTours: (params = {}) =>
    api.get("/tours/search", { params }),

  getTourDetail: (id) =>
    api.get(`/tours/${id}`),

  createTour: (data) =>
    api.post("/tours/", data),

  updateTour: (id, data) =>
    api.put(`/tours/${id}`, data),

  deleteTour: (id) =>
    api.delete(`/tours/${id}`),

  getTourDepartures: (id) =>
    api.get(`/tours/${id}/departures`),
};

export default tourService;