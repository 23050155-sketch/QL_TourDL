import api from "@/services/api";

const tourDestinationService = {
  getTourDestinations: (tourId) =>
    api.get(`/tours/${tourId}/destinations`),

  getAdminTourDestinations: (tourId) =>
    api.get(`/tours/admin/${tourId}/destinations`),

  addDestination: (tourId, data) =>
    api.post(`/tours/${tourId}/destinations`, data),

  updateVisitOrder: (tourId, destinationId, data) =>
    api.put(
      `/tours/${tourId}/destinations/${destinationId}`,
      data
    ),

  removeDestination: (tourId, destinationId) =>
    api.delete(
      `/tours/${tourId}/destinations/${destinationId}`
    ),
};

export default tourDestinationService;