import {
  ACTIVITY_TYPE_OPTIONS,
  ITINERARY_LIMITS,
} from "../config/itineraryConfig.js";

// ==========================================
// HÀM HỖ TRỢ KIỂM TRA DỮ LIỆU
// ==========================================

function isPositiveInteger(value) {
  const text = String(value ?? "").trim();

  return (
    /^\d+$/.test(text) &&
    Number.isSafeInteger(Number(text)) &&
    Number(text) > 0
  );
}

function isValidTime(value) {
  return (
    typeof value === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  );
}

function hasInvalidCharacters(value) {
  const text = value.replace(/[\t\r\n]/g, "");

  return /[\p{Cc}\p{Cs}]/u.test(text);
}

function normalizeTitle(value) {
  return String(value ?? "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ");
}

function normalizeDescription(value) {
  return String(value ?? "")
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

// ==========================================
// VALIDATION HOẠT ĐỘNG LỊCH TRÌNH
// ==========================================

export function validateItineraryForm(
  data,
  durationDays,
  destinations = []
) {
  const errors = {};

  const dayNumber = Number(data.day_number);
  const sortOrder = Number(data.sort_order);

  const rawTitle = String(data.title ?? "");
  const rawDescription = String(
    data.description ?? ""
  );

  const title = normalizeTitle(rawTitle);
  const description = normalizeDescription(
    rawDescription
  );

  const destinationId = String(
    data.destination_id ?? ""
  ).trim();

  // ========================================
  // 1. Ngày thực hiện
  // ========================================

  if (
    !isPositiveInteger(data.day_number) ||
    dayNumber > 365 ||
    dayNumber > Number(durationDays)
  ) {
    errors.day_number =
      `Ngày thực hiện phải từ 1 đến ${durationDays}.`;
  }

  // ========================================
  // 2. Thứ tự hoạt động
  // ========================================

  if (
    !isPositiveInteger(data.sort_order) ||
    sortOrder < ITINERARY_LIMITS.MIN_SORT_ORDER ||
    sortOrder > ITINERARY_LIMITS.MAX_SORT_ORDER
  ) {
    errors.sort_order =
      "Thứ tự hoạt động phải là số nguyên từ " +
      `${ITINERARY_LIMITS.MIN_SORT_ORDER} đến ` +
      `${ITINERARY_LIMITS.MAX_SORT_ORDER}.`;
  }

  // ========================================
  // 3. Giờ bắt đầu
  // ========================================

  if (!data.start_time) {
    errors.start_time =
      "Vui lòng nhập giờ bắt đầu.";
  } else if (!isValidTime(data.start_time)) {
    errors.start_time =
      "Giờ bắt đầu không hợp lệ.";
  }

  // ========================================
  // 4. Giờ kết thúc
  // ========================================

  if (!data.end_time) {
    errors.end_time =
      "Vui lòng nhập giờ kết thúc.";
  } else if (!isValidTime(data.end_time)) {
    errors.end_time =
      "Giờ kết thúc không hợp lệ.";
  } else if (
    !errors.start_time &&
    data.end_time <= data.start_time
  ) {
    errors.end_time =
      "Giờ kết thúc phải lớn hơn giờ bắt đầu.";
  }

  // ========================================
  // 5. Tên hoạt động
  // ========================================

  if (hasInvalidCharacters(rawTitle)) {
    errors.title =
      "Tên hoạt động chứa ký tự không hợp lệ.";
  } else if (!title) {
    errors.title =
      "Vui lòng nhập tên hoạt động.";
  } else if (
    [...title].length <
      ITINERARY_LIMITS.MIN_TITLE_LENGTH ||
    [...title].length >
      ITINERARY_LIMITS.MAX_TITLE_LENGTH
  ) {
    errors.title =
      "Tên hoạt động phải từ " +
      `${ITINERARY_LIMITS.MIN_TITLE_LENGTH} đến ` +
      `${ITINERARY_LIMITS.MAX_TITLE_LENGTH} ký tự.`;
  }

  // ========================================
  // 6. Loại hoạt động
  // ========================================

  const validActivityType =
    ACTIVITY_TYPE_OPTIONS.some(
      (option) =>
        option.value === data.activity_type
    );

  if (!validActivityType) {
    errors.activity_type =
      "Loại hoạt động không hợp lệ.";
  }

  // ========================================
  // 7. Điểm đến
  // ========================================

  if (destinationId !== "") {
    if (!isPositiveInteger(destinationId)) {
      errors.destination_id =
        "Mã điểm đến không hợp lệ.";
    } else {
      const belongsToTour = destinations.some(
        (destination) =>
          String(destination.id) === destinationId
      );

      if (!belongsToTour) {
        errors.destination_id =
          "Điểm đến chưa được liên kết với tour.";
      }
    }
  }

  // ========================================
  // 8. Mô tả hoạt động
  // ========================================

  if (hasInvalidCharacters(rawDescription)) {
    errors.description =
      "Mô tả chứa ký tự không hợp lệ.";
  } else if (
    [...description].length >
    ITINERARY_LIMITS.MAX_DESCRIPTION_LENGTH
  ) {
    errors.description =
      "Mô tả không được vượt quá " +
      `${ITINERARY_LIMITS.MAX_DESCRIPTION_LENGTH} ký tự.`;
  }

  return errors;
}