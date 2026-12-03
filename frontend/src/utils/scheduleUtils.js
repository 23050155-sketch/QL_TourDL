
import {
  DEFAULT_SCHEDULE_CAPACITY,
  DEFAULT_SCHEDULE_STATUS,
} from "../constants/scheduleConstants.js";

// ==========================================
// LẤY NGÀY THEO MÚI GIỜ ĐỊA PHƯƠNG
// ==========================================

export function getLocalDateString(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, "0");

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// ==========================================
// CHUYỂN CHUỖI NGÀY THÀNH DATE
// ==========================================

function parseScheduleDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const date = new Date(`${value}T00:00:00Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
}

// ==========================================
// CỘNG SỐ NGÀY
// ==========================================

export function addDaysToDate(dateString, days) {
  const date = parseScheduleDate(dateString);

  if (!date || !Number.isInteger(days)) {
    return "";
  }

  date.setUTCDate(
    date.getUTCDate() + days
  );

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() < 1 ||
    date.getUTCFullYear() > 9999
  ) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

// ==========================================
// TÍNH THỜI LƯỢNG LỊCH KHỞI HÀNH
// ==========================================

export function getScheduleDurationDays(
  departureDate,
  returnDate
) {
  const departure = parseScheduleDate(departureDate);
  const returning = parseScheduleDate(returnDate);

  if (!departure || !returning) {
    return null;
  }

  if (returning < departure) {
    return null;
  }

  const millisecondsPerDay = 86400000;

  return (
    (returning.getTime() - departure.getTime()) /
      millisecondsPerDay
  ) + 1;
}

// ==========================================
// KHỞI TẠO DỮ LIỆU BIỂU MẪU
// ==========================================

export function createScheduleFormData(
  tour,
  editingItem = null
) {
  if (editingItem) {
    return {
      departure_date:
        editingItem.departure_date ?? "",

      return_date:
        editingItem.return_date ?? "",

      capacity: String(
        editingItem.capacity ?? DEFAULT_SCHEDULE_CAPACITY
      ),

      status:
        editingItem.status ?? DEFAULT_SCHEDULE_STATUS,
    };
  }

  const departureDate = getLocalDateString();

  const durationDays = Number(tour?.duration_days);

  const validDuration =
    Number.isInteger(durationDays) &&
    durationDays >= 1
      ? durationDays
      : 1;

  const returnDate = addDaysToDate(
    departureDate,
    validDuration - 1
  );

  return {
    departure_date: departureDate,

    return_date: returnDate,

    capacity: String(DEFAULT_SCHEDULE_CAPACITY),

    status: DEFAULT_SCHEDULE_STATUS,
  };
}

// ==========================================
// CHUẨN HÓA PAYLOAD GỬI BACKEND
// ==========================================

export function createSchedulePayload(
  tourId,
  formData,
  isEditing = false
) {
  const payload = {
    tour_id: Number(tourId),

    departure_date: formData.departure_date,

    return_date: formData.return_date,

    capacity: Number(formData.capacity),
  };

  if (isEditing) {
    payload.status = formData.status;
  }

  return payload;
}
