import api from "@/services/api";

const destinationService = {
  getDestinations: (params = {}) =>
    api.get("/destinations/", { params }),

  getDestinationDetail: (id) =>
    api.get(`/destinations/${id}`),

  createDestination: (data) =>
    api.post("/destinations/", data),

  updateDestination: (id, data) =>
    api.put(`/destinations/${id}`, data),

  deleteDestination: (id) =>
    api.delete(`/destinations/${id}`),
};

export default destinationService;