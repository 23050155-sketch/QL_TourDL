
// ==========================================
// CẤU HÌNH GIỚI HẠN LỊCH KHỞI HÀNH
// ==========================================

export const MIN_SCHEDULE_CAPACITY = 1;

export const MAX_SCHEDULE_CAPACITY = 1000;

export const DEFAULT_SCHEDULE_CAPACITY = 20;

export const MAX_SCHEDULE_DURATION_DAYS = 365;

// ==========================================
// TRẠNG THÁI LỊCH KHỞI HÀNH
// ==========================================

export const SCHEDULE_STATUS = Object.freeze({
  OPEN: "open",
  CLOSED: "closed",
  CANCELLED: "cancelled",
});

// ==========================================
// DANH SÁCH TRẠNG THÁI
// ==========================================

export const SCHEDULE_STATUS_OPTIONS = [
  {
    value: SCHEDULE_STATUS.OPEN,
    label: "Đang mở",
  },
  {
    value: SCHEDULE_STATUS.CLOSED,
    label: "Đã đóng",
  },
  {
    value: SCHEDULE_STATUS.CANCELLED,
    label: "Đã hủy",
  },
];

// ==========================================
// TRẠNG THÁI ĐƯỢC PHÉP CHỈNH SỬA
// ==========================================

export const SCHEDULE_EDIT_STATUS_OPTIONS =
  SCHEDULE_STATUS_OPTIONS.filter(
    (option) =>
      option.value !== SCHEDULE_STATUS.CANCELLED
  );

// ==========================================
// TRẠNG THÁI MẶC ĐỊNH
// ==========================================

export const DEFAULT_SCHEDULE_STATUS =
  SCHEDULE_STATUS.OPEN;
