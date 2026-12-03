
import {
  Utensils,
  Coffee,
  Gift,
  ShoppingBag,
} from "lucide-react";

// ==========================================
// CẤU HÌNH PHÂN LOẠI ĐẶC SẢN
// ==========================================

export const SPECIALTY_CATEGORIES = {
  food: {
    label: "Món ăn",
    icon: Utensils,
    badgeStyle: "bg-orange-100 text-orange-800",
    imageStyle: "bg-orange-50 text-orange-400",
    iconStyle: "bg-orange-100 text-orange-600",
  },

  drink: {
    label: "Đồ uống",
    icon: Coffee,
    badgeStyle: "bg-violet-100 text-violet-800",
    imageStyle: "bg-violet-50 text-violet-400",
    iconStyle: "bg-violet-100 text-violet-600",
  },

  souvenir: {
    label: "Đặc sản làm quà",
    icon: Gift,
    badgeStyle: "bg-emerald-100 text-emerald-800",
    imageStyle: "bg-emerald-50 text-emerald-400",
    iconStyle: "bg-emerald-100 text-emerald-600",
  },
};

// ==========================================
// CẤU HÌNH DỰ PHÒNG
// ==========================================

export const DEFAULT_SPECIALTY_CATEGORY = {
  label: "Đặc sản",
  icon: ShoppingBag,
  badgeStyle: "bg-slate-100 text-slate-700",
  imageStyle: "bg-slate-100 text-slate-400",
  iconStyle: "bg-slate-100 text-slate-600",
};

// ==========================================
// DANH SÁCH LỰA CHỌN TRONG FORM
// ==========================================

export const SPECIALTY_CATEGORY_OPTIONS =
  Object.entries(SPECIALTY_CATEGORIES).map(
    ([value, config]) => ({
      value,
      label: config.label,
    })
  );

// ==========================================
// GIÁ TRỊ MẶC ĐỊNH VÀ GIỚI HẠN
// ==========================================

export const DEFAULT_SPECIALTY_CATEGORY_VALUE = "food";

export const MAX_SPECIALTY_SORT_ORDER = 2147483647;

// ==========================================
// LẤY CẤU HÌNH THEO LOẠI ĐẶC SẢN
// ==========================================

export function getSpecialtyCategory(category) {
  return Object.hasOwn(SPECIALTY_CATEGORIES, category)
    ? SPECIALTY_CATEGORIES[category]
    : DEFAULT_SPECIALTY_CATEGORY;
}
