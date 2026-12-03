
import {
  MAX_SPECIALTY_SORT_ORDER,
} from "../constants/specialtyConstants.js";

// ==========================================
// ĐỀ XUẤT THỨ TỰ HIỂN THỊ TIẾP THEO
// ==========================================

export function getNextSpecialtySortOrder(items = []) {
  const maxOrder = items.reduce((maximum, item) => {
    const order = Number(item.sort_order);

    if (
      !Number.isInteger(order) ||
      order < 1 ||
      order > MAX_SPECIALTY_SORT_ORDER
    ) {
      return maximum;
    }

    return Math.max(maximum, order);
  }, 0);

  return Math.min(
    maxOrder + 1,
    MAX_SPECIALTY_SORT_ORDER
  );
}

// ==========================================
// KHỞI TẠO DỮ LIỆU BIỂU MẪU
// ==========================================

export function createSpecialtyFormData(
  specialty = null,
  nextSortOrder = 1
) {
  return {
    name: specialty?.name ?? "",

    province: specialty?.province ?? "",

    description: specialty?.description ?? "",

    image_url: specialty?.image_url ?? "",

    category: specialty?.category ?? "food",

    sort_order: String(
      specialty?.sort_order ?? nextSortOrder
    ),
  };
}

// ==========================================
// CHUẨN HÓA CHUỖI VĂN BẢN
// ==========================================

function normalizeSingleLine(value) {
  return String(value ?? "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ");
}

function normalizeMultiline(value) {
  return String(value ?? "")
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

// ==========================================
// TẠO PAYLOAD GỬI ĐẾN BACKEND
// ==========================================

export function createSpecialtyPayload(formData) {
  return {
    name: normalizeSingleLine(formData.name),

    province: normalizeSingleLine(
      formData.province
    ),

    description:
      normalizeMultiline(formData.description) ||
      null,

    image_url:
      String(formData.image_url ?? "").trim() ||
      null,

    category: formData.category,

    sort_order: Number(formData.sort_order),
  };
}
