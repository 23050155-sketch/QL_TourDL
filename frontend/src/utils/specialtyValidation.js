
import {
  SPECIALTY_CATEGORY_OPTIONS,
  MAX_SPECIALTY_SORT_ORDER,
} from "../constants/specialtyConstants.js";

import {
  createSpecialtyPayload,
} from "./specialtyUtils.js";

// ==========================================
// GIỚI HẠN DỮ LIỆU
// ==========================================

const MAX_NAME_LENGTH = 150;
const MAX_PROVINCE_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 10000;
const MAX_IMAGE_URL_LENGTH = 500;

// ==========================================
// HÀM HỖ TRỢ VALIDATION
// ==========================================

function getTextLength(value) {
  return [...String(value ?? "")].length;
}

function hasInvalidCharacters(value) {
  const text = String(value ?? "")
    .replace(/[\t\r\n]/g, "");

  return /[\p{Cc}\p{Cs}]/u.test(text);
}

function normalizeForComparison(value) {
  return String(value ?? "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ")
    .toLocaleLowerCase("vi-VN");
}

function isValidImageUrl(value) {
  if (!value) return true;

  if (
    /[\s\\\p{Cc}\p{Cs}]/u.test(value) ||
    !/^https?:\/\//i.test(value)
  ) {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

// ==========================================
// VALIDATION BIỂU MẪU ĐẶC SẢN
// ==========================================

export function validateSpecialtyForm(
  formData = {},
  items = [],
  editingId = null
) {
  const errors = {};

  const payload = createSpecialtyPayload(formData);

  // 1. Kiểm tra tên đặc sản
  if (hasInvalidCharacters(formData.name)) {
    errors.name =
      "Tên đặc sản chứa ký tự không hợp lệ.";
  } else if (!payload.name) {
    errors.name =
      "Vui lòng nhập tên đặc sản.";
  } else if (getTextLength(payload.name) < 2) {
    errors.name =
      "Tên đặc sản phải có ít nhất 2 ký tự.";
  } else if (
    getTextLength(payload.name) > MAX_NAME_LENGTH
  ) {
    errors.name =
      "Tên đặc sản không được vượt quá 150 ký tự.";
  }

  // 2. Kiểm tra tỉnh / thành phố
  if (hasInvalidCharacters(formData.province)) {
    errors.province =
      "Tỉnh / Thành phố chứa ký tự không hợp lệ.";
  } else if (!payload.province) {
    errors.province =
      "Vui lòng nhập tỉnh hoặc thành phố.";
  } else if (getTextLength(payload.province) < 2) {
    errors.province =
      "Tỉnh / Thành phố phải có ít nhất 2 ký tự.";
  } else if (
    getTextLength(payload.province) >
    MAX_PROVINCE_LENGTH
  ) {
    errors.province =
      "Tỉnh / Thành phố không được vượt quá 150 ký tự.";
  }

  // 3. Kiểm tra mô tả
  if (hasInvalidCharacters(formData.description)) {
    errors.description =
      "Mô tả chứa ký tự không hợp lệ.";
  } else if (
    getTextLength(payload.description) >
    MAX_DESCRIPTION_LENGTH
  ) {
    errors.description =
      "Mô tả không được vượt quá 10.000 ký tự.";
  }

  // 4. Kiểm tra URL hình ảnh
  if (
    /[\p{Cc}\p{Cs}]/u.test(
      String(formData.image_url ?? "")
    )
  ) {
    errors.image_url =
      "URL hình ảnh chứa ký tự không hợp lệ.";
  } else if (
    getTextLength(payload.image_url) >
    MAX_IMAGE_URL_LENGTH
  ) {
    errors.image_url =
      "URL hình ảnh không được vượt quá 500 ký tự.";
  } else if (!isValidImageUrl(payload.image_url)) {
    errors.image_url =
      "URL hình ảnh phải là địa chỉ HTTP hoặc HTTPS hợp lệ.";
  }

  // 5. Kiểm tra loại đặc sản
  const validCategory =
    SPECIALTY_CATEGORY_OPTIONS.some(
      (option) => option.value === payload.category
    );

  if (!validCategory) {
    errors.category =
      "Vui lòng chọn loại đặc sản hợp lệ.";
  }

  // 6. Kiểm tra thứ tự hiển thị
  const rawOrder = String(
    formData.sort_order ?? ""
  ).trim();

  if (
    !/^\d+$/.test(rawOrder) ||
    !Number.isInteger(payload.sort_order) ||
    payload.sort_order < 1 ||
    payload.sort_order > MAX_SPECIALTY_SORT_ORDER
  ) {
    errors.sort_order =
      "Thứ tự hiển thị phải là số nguyên từ 1 đến 2.147.483.647.";
  }

  // 7. Kiểm tra đặc sản trùng lặp
  if (!errors.name && !errors.province) {
    const normalizedName =
      normalizeForComparison(payload.name);

    const normalizedProvince =
      normalizeForComparison(payload.province);

    const isDuplicate = items.some((item) => {
      // Bỏ qua bản ghi đang chỉnh sửa
      if (
        editingId !== null &&
        String(item.id) === String(editingId)
      ) {
        return false;
      }

      return (
        normalizeForComparison(item.name) ===
          normalizedName &&
        normalizeForComparison(item.province) ===
          normalizedProvince
      );
    });

    if (isDuplicate) {
      errors.name =
        "Đặc sản này đã tồn tại trong tour tại tỉnh / thành phố đã chọn.";
    }
  }

  return errors;
}
