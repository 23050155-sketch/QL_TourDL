
import api from "@/services/api";

const tourService = {
  // Lấy danh sách tour đang hoạt động
  getTours: () =>
    api.get("/tours/"),

  // Admin lấy toàn bộ danh sách tour
  getAllTours: (params = {}) =>
    api.get("/tours/admin/all", { params }),

  // Tìm kiếm và lọc tour
  searchTours: (params = {}) =>
    api.get("/tours/search", { params }),

  // Khách hàng lấy chi tiết tour
  getTourDetail: (id) =>
    api.get(`/tours/${id}`),

  // Admin lấy chi tiết tour
  getAdminTourDetail: (id) =>
    api.get(`/tours/admin/${id}`),

  // Tạo tour mới
  createTour: (data) =>
    api.post("/tours/", data),

  // Cập nhật tour
  updateTour: (id, data) =>
    api.put(`/tours/${id}`, data),

  // Cập nhật riêng thông tin hành trình của tour
  updateTourRoute: (id, data) =>
    api.patch(`/tours/${id}/route`, data),

  // Ngừng hoạt động tour
  deleteTour: (id) =>
    api.delete(`/tours/${id}`),

  // PUBLIC: Lấy danh sách lịch khởi hành
  getTourDepartures: (id) =>
    api.get(`/tours/${id}/departures`),

  // ADMIN: Lấy toàn bộ lịch khởi hành của tour
  getAdminTourDepartures: (id) =>
    api.get(`/tours/admin/${id}/departures`),
};

export default tourService;
