export const statuses = {
  active: ["Hoạt động", "bg-green-100 text-green-700"],
  inactive: ["Ngừng hoạt động", "bg-slate-200 text-slate-600"],
  open: ["Đang mở", "bg-green-100 text-green-700"],
  closed: ["Đã đóng", "bg-slate-200 text-slate-600"],
  pending: ["Chờ xử lý", "bg-amber-100 text-amber-700"],
  awaiting_payment: ["Chờ thanh toán", "bg-orange-100 text-orange-700"],
  paid: ["Đã thanh toán", "bg-blue-100 text-blue-700"],
  completed: ["Hoàn thành", "bg-green-100 text-green-700"],
  cancelled: ["Đã hủy", "bg-slate-200 text-slate-600"],
  rejected: ["Từ chối", "bg-red-100 text-red-700"],
  success: ["Thành công", "bg-green-100 text-green-700"],
  failed: ["Thất bại", "bg-red-100 text-red-700"],
};

export function getStatusLabel(status) {
  return statuses[status]?.[0] ?? status ?? "Không xác định";
}
