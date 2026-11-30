export function formatCurrency(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "—";

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export function formatNumber(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "—";
  return new Intl.NumberFormat("vi-VN").format(Number(value));
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function getErrorMessage(error) {
  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).filter(Boolean).join("; ");
  }

  if (error?.response?.status === 401) return "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.";
  if (error?.response?.status === 403) return "Bạn không có quyền thực hiện thao tác này.";

  return "Không thể xử lý yêu cầu. Vui lòng kiểm tra kết nối và thử lại.";
}
