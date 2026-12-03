
import api from "@/services/api";

const tourContentService = {
  // ==========================================
  // QUẢN LÝ LỊCH TRÌNH CHI TIẾT
  // ==========================================

  // PUBLIC: Lấy lịch trình của tour
  getItineraries: (tourId) =>
    api.get(`/tours/${tourId}/itineraries`),

  // ADMIN: Lấy lịch trình của tour
  getAdminItineraries: (tourId) =>
    api.get(`/tours/admin/${tourId}/itineraries`),

  // ADMIN: Thêm hoạt động lịch trình
  createItinerary: (tourId, data) =>
    api.post(`/tours/${tourId}/itineraries`, data),

  // ADMIN: Cập nhật hoạt động lịch trình
  updateItinerary: (tourId, itemId, data) =>
    api.put(
      `/tours/${tourId}/itineraries/${itemId}`,
      data
    ),

  // ADMIN: Xóa hoạt động lịch trình
  deleteItinerary: (tourId, itemId) =>
    api.delete(
      `/tours/${tourId}/itineraries/${itemId}`
    ),

  // ==========================================
  // QUẢN LÝ ẨM THỰC VÀ ĐẶC SẢN
  // ==========================================

  // PUBLIC: Lấy danh sách đặc sản của tour
  getSpecialties: (tourId) =>
    api.get(`/tours/${tourId}/specialties`),

  // ADMIN: Lấy danh sách đặc sản của tour
  getAdminSpecialties: (tourId) =>
    api.get(`/tours/admin/${tourId}/specialties`),

  // ADMIN: Thêm đặc sản vào tour
  createSpecialty: (tourId, data) =>
    api.post(`/tours/${tourId}/specialties`, data),

  // ADMIN: Cập nhật đặc sản
  updateSpecialty: (tourId, itemId, data) =>
    api.put(
      `/tours/${tourId}/specialties/${itemId}`,
      data
    ),

  // ADMIN: Xóa đặc sản khỏi tour
  deleteSpecialty: (tourId, itemId) =>
    api.delete(
      `/tours/${tourId}/specialties/${itemId}`
    ),
};

export default tourContentService;
