
import {
  Camera,
  Bus,
  Utensils,
  Coffee,
  Compass,
  ShoppingBag,
  BedDouble,
  ListChecks,
} from "lucide-react";

// ==========================================
// CẤU HÌNH LOẠI HOẠT ĐỘNG LỊCH TRÌNH
// ==========================================

export const ACTIVITY_TYPES = {
  sightseeing: {
    label: "Tham quan",
    icon: Camera,
    style: "bg-sky-100 text-sky-700",
  },

  transport: {
    label: "Di chuyển",
    icon: Bus,
    style: "bg-blue-100 text-blue-700",
  },

  meal: {
    label: "Ăn uống",
    icon: Utensils,
    style: "bg-orange-100 text-orange-700",
  },

  leisure: {
    label: "Tự do khám phá",
    icon: Coffee,
    style: "bg-violet-100 text-violet-700",
  },

  experience: {
    label: "Trải nghiệm",
    icon: Compass,
    style: "bg-emerald-100 text-emerald-700",
  },

  shopping: {
    label: "Mua sắm",
    icon: ShoppingBag,
    style: "bg-pink-100 text-pink-700",
  },

  rest: {
    label: "Nghỉ ngơi",
    icon: BedDouble,
    style: "bg-slate-200 text-slate-700",
  },
};

// Cấu hình dự phòng
export const DEFAULT_ACTIVITY = {
  label: "Hoạt động",
  icon: ListChecks,
  style: "bg-slate-100 text-slate-700",
};

// Danh sách lựa chọn dành cho Form
export const ACTIVITY_TYPE_OPTIONS =
  Object.entries(ACTIVITY_TYPES).map(
    ([value, config]) => ({
      value,
      label: config.label,
    })
  );

// Giới hạn dữ liệu lịch trình
export const ITINERARY_LIMITS = {
  MIN_DAY: 1,
  MAX_DAY: 365,

  MIN_TITLE_LENGTH: 2,
  MAX_TITLE_LENGTH: 255,

  MAX_DESCRIPTION_LENGTH: 10000,

  MIN_SORT_ORDER: 1,
  MAX_SORT_ORDER: 2147483647,
};
