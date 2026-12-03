
import {
  MIN_SCHEDULE_CAPACITY,
  MAX_SCHEDULE_CAPACITY,
  SCHEDULE_STATUS,
  SCHEDULE_EDIT_STATUS_OPTIONS,
} from "../constants/scheduleConstants.js";

import {
  getLocalDateString,
  getScheduleDurationDays,
} from "./scheduleUtils.js";

// ==========================================
// KIỂM TRA NGÀY HỢP LỆ
// ==========================================

function isValidScheduleDate(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    value.slice(0, 4) !== "0000" &&
    getScheduleDurationDays(value, value) === 1
  );
}

// ==========================================
// VALIDATION BIỂU MẪU LỊCH KHỞI HÀNH
// ==========================================

export function validateScheduleForm(
  formData,
  tour,
  editingItem = null
) {
  const errors = {};

  const isEditing = editingItem !== null;

  const today = getLocalDateString();

  const departureDate = String(
    formData.departure_date ?? ""
  );

  const returnDate = String(
    formData.return_date ?? ""
  );

  const capacityValue = String(
    formData.capacity ?? ""
  ).trim();

  const capacity = Number(capacityValue);

  const status = isEditing
    ? formData.status
    : SCHEDULE_STATUS.OPEN;

  const bookedSlots = Number(
    editingItem?.booked_slots ?? 0
  );

  // ========================================
  // 1. KIỂM TRA TOUR
  // ========================================

  if (!tour?.id) {
    errors.form =
      "Không xác định được tour du lịch.";
  } else if (tour.status !== "active") {
    errors.form =
      "Tour du lịch phải đang hoạt động.";
  }

  // ========================================
  // 2. KIỂM TRA LỊCH ĐÃ HỦY
  // ========================================

  if (
    isEditing &&
    editingItem.status === SCHEDULE_STATUS.CANCELLED
  ) {
    errors.form =
      "Không thể chỉnh sửa lịch khởi hành đã hủy.";
  }

  // ========================================
  // 3. KIỂM TRA NGÀY KHỞI HÀNH
  // ========================================

  if (!departureDate) {
    errors.departure_date =
      "Vui lòng chọn ngày khởi hành.";
  } else if (!isValidScheduleDate(departureDate)) {
    errors.departure_date =
      "Ngày khởi hành không hợp lệ.";
  } else if (
    (!isEditing || status === SCHEDULE_STATUS.OPEN) &&
    departureDate < today
  ) {
    errors.departure_date =
      "Ngày khởi hành không được trong quá khứ.";
  }

  // ========================================
  // 4. KIỂM TRA NGÀY KẾT THÚC
  // ========================================

  if (!returnDate) {
    errors.return_date =
      "Vui lòng chọn ngày kết thúc.";
  } else if (!isValidScheduleDate(returnDate)) {
    errors.return_date =
      "Ngày kết thúc không hợp lệ.";
  } else if (
    isValidScheduleDate(departureDate) &&
    returnDate < departureDate
  ) {
    errors.return_date =
      "Ngày kết thúc không được trước ngày khởi hành.";
  }

  // ========================================
  // 5. KIỂM TRA SỨC CHỨA
  // ========================================

  if (!capacityValue) {
    errors.capacity =
      "Vui lòng nhập sức chứa.";
  } else if (
    !/^\d+$/.test(capacityValue) ||
    !Number.isInteger(capacity) ||
    capacity < MIN_SCHEDULE_CAPACITY ||
    capacity > MAX_SCHEDULE_CAPACITY
  ) {
    errors.capacity =
      "Sức chứa phải là số nguyên từ 1 đến 1.000.";
  } else if (
    isEditing &&
    capacity < bookedSlots
  ) {
    errors.capacity =
      `Sức chứa không được nhỏ hơn ${bookedSlots} khách đã đặt.`;
  }

  // ========================================
  // 6. KIỂM TRA TRẠNG THÁI
  // ========================================

  if (isEditing) {
    const validStatus =
      SCHEDULE_EDIT_STATUS_OPTIONS.some(
        (option) => option.value === status
      );

    if (!validStatus) {
      errors.status =
        "Vui lòng chọn trạng thái hợp lệ.";
    }
  }

  // ========================================
  // 7. KHÔNG ĐỔI NGÀY KHI ĐÃ CÓ KHÁCH ĐẶT
  // ========================================

  if (isEditing && bookedSlots > 0) {
    if (
      !errors.departure_date &&
      departureDate !== editingItem.departure_date
    ) {
      errors.departure_date =
        "Không thể đổi ngày khởi hành khi đã có khách đặt.";
    }

    if (
      !errors.return_date &&
      returnDate !== editingItem.return_date
    ) {
      errors.return_date =
        "Không thể đổi ngày kết thúc khi đã có khách đặt.";
    }
  }

  return errors;
}
