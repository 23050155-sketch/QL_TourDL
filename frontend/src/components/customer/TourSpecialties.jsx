import { useCallback, useState } from "react";

import {
  AlertCircle,
  Coffee,
  Gift,
  MapPin,
  ShoppingBag,
  Utensils,
} from "lucide-react";

import tourContentService from "@/services/tourContentService";
import useAsyncData from "@/hooks/useAsyncData";

const CATEGORY_CONFIG = {
  food: {
    label: "Món ăn",
    icon: Utensils,
    badgeStyle: "bg-orange-100 text-orange-800",
    imageStyle: "bg-orange-50 text-orange-400",
  },

  drink: {
    label: "Đồ uống",
    icon: Coffee,
    badgeStyle: "bg-violet-100 text-violet-800",
    imageStyle: "bg-violet-50 text-violet-400",
  },

  souvenir: {
    label: "Đặc sản làm quà",
    icon: Gift,
    badgeStyle: "bg-emerald-100 text-emerald-800",
    imageStyle: "bg-emerald-50 text-emerald-400",
  },
};

const DEFAULT_CATEGORY = {
  label: "Đặc sản",
  icon: ShoppingBag,
  badgeStyle: "bg-slate-100 text-slate-700",
  imageStyle: "bg-slate-100 text-slate-400",
};

function getCategory(category) {
  return Object.hasOwn(CATEGORY_CONFIG, category)
    ? CATEGORY_CONFIG[category]
    : DEFAULT_CATEGORY;
}

function getSafeImageUrl(value) {
  if (typeof value !== "string") {
    return null;
  }

  const url = value.trim();

  if (!url) {
    return null;
  }

  const hasControlCharacter = Array.from(url).some(
    (character) => character.charCodeAt(0) <= 31
  );

  if (hasControlCharacter || url.includes("\\")) {
    return null;
  }

  if (url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }

  try {
    const parsed = new URL(url);

    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }

    return parsed.href;
  } catch {
    return null;
  }
}

function SpecialtyImage({ imageUrl, name, category }) {
  const [failed, setFailed] = useState(false);

  const config = getCategory(category);
  const Icon = config.icon;

  const safeUrl = getSafeImageUrl(imageUrl);

  if (!safeUrl || failed) {
    return (
      <div
        className={`flex aspect-[16/10] w-full flex-col items-center justify-center gap-3 ${config.imageStyle}`}
      >
        <Icon size={42} aria-hidden="true" />

        <span className="text-xs font-medium text-slate-500">
          Hình ảnh đang được cập nhật
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeUrl}
      alt={name}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
}

function SpecialtyCard({ specialty }) {
  const config = getCategory(specialty.category);
  const Icon = config.icon;

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-md">
      <div className="overflow-hidden">
        <SpecialtyImage
          key={specialty.image_url || ""}
          imageUrl={specialty.image_url}
          name={specialty.name}
          category={specialty.category}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
        <div className="mb-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${config.badgeStyle}`}
          >
            <Icon size={14} aria-hidden="true" />

            {config.label}
          </span>
        </div>

        <h3 className="m-0 wrap-break-word text-lg font-bold leading-relaxed text-slate-900">
          {specialty.name}
        </h3>

        {specialty.province && (
          <p className="mb-0 mt-2 flex items-start gap-1.5 text-sm text-slate-500">
            <MapPin
              size={16}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-sky-600"
            />

            <span className="min-w-0 wrap-break-word">
              {specialty.province}
            </span>
          </p>
        )}

        {specialty.description && (
          <p className="mb-0 mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-600">
            {specialty.description}
          </p>
        )}
      </div>
    </article>
  );
}

function TourSpecialtiesContent({ tourId }) {
  const [selectedCategory, setSelectedCategory] =
    useState("all");

  // Lấy danh sách đặc sản thông qua Service dùng chung
  const fetchSpecialties = useCallback(async () => {
    const response =
      await tourContentService.getSpecialties(tourId);

    // Kiểm tra cấu trúc dữ liệu trả về từ Backend
    if (!Array.isArray(response.data)) {
      throw new Error("Invalid specialties response.");
    }

    return response.data;
  }, [tourId]);

  const {
    data,
    loading,
    error,
    reload,
  } = useAsyncData(fetchSpecialties);

  const specialties = Array.isArray(data)
    ? [...data].sort(
        (a, b) =>
          Number(a.sort_order) - Number(b.sort_order) ||
          Number(a.id) - Number(b.id)
      )
    : [];

  const categories = [
    {
      value: "all",
      label: "Tất cả",
      count: specialties.length,
    },

    ...Object.entries(CATEGORY_CONFIG)
      .map(([value, config]) => ({
        value,
        label: config.label,
        count: specialties.filter(
          (item) => item.category === value
        ).length,
      }))
      .filter((item) => item.count > 0),
  ];

  const activeCategory = categories.some(
    (item) => item.value === selectedCategory
  )
    ? selectedCategory
    : "all";

  const filteredSpecialties =
    activeCategory === "all"
      ? specialties
      : specialties.filter(
          (item) => item.category === activeCategory
        );

  return (
    <section
      aria-labelledby="tour-specialties-heading"
      className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:p-7"
    >
      <div className="mb-5 flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
          <Utensils size={25} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h2
            id="tour-specialties-heading"
            className="m-0 text-xl font-bold text-slate-900"
          >
            Ẩm thực và đặc sản địa phương
          </h2>

          <p className="mb-0 mt-1 text-sm leading-relaxed text-slate-500">
            Khám phá hương vị đặc trưng và những
            món quà địa phương trong chuyến đi.
          </p>
        </div>
      </div>

      {loading ? (
        <div
          role="status"
          className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600"
        >
          Đang tải thông tin đặc sản...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4"
        >
          <p className="m-0 flex items-center gap-2 text-sm font-medium text-amber-900">
            <AlertCircle size={18} aria-hidden="true" />

            Chưa thể tải thông tin đặc sản.
          </p>

          <button
            type="button"
            onClick={() => reload()}
            className="mt-3 cursor-pointer rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-900"
          >
            Thử lại
          </button>
        </div>
      ) : specialties.length === 0 ? (
        <div className="rounded-xl bg-slate-50 p-5 text-sm leading-relaxed text-slate-600">
          Thông tin ẩm thực và đặc sản của tour
          đang được cập nhật.
        </div>
      ) : (
        <>
          <div
            role="group"
            aria-label="Lọc theo loại đặc sản"
            className="mb-5 flex flex-wrap gap-2"
          >
            {categories.map((category) => {
              const selected =
                activeCategory === category.value;

              return (
                <button
                  key={category.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setSelectedCategory(category.value)
                  }
                  className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                    selected
                      ? "border-sky-600 bg-sky-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50"
                  }`}
                >
                  {category.label}
                  {" ("}
                  {category.count}
                  {")"}
                </button>
              );
            })}
          </div>

          <p
            aria-live="polite"
            className="mb-4 mt-0 text-sm text-slate-500"
          >
            Hiển thị {filteredSpecialties.length}
            {" / "}
            {specialties.length} đặc sản
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredSpecialties.map((specialty) => (
              <SpecialtyCard
                key={specialty.id}
                specialty={specialty}
              />
            ))}
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 p-4">
            <ShoppingBag
              size={20}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-sky-600"
            />

            <p className="m-0 text-xs leading-relaxed text-slate-500">
              Thông tin trên mang tính giới thiệu
              đặc sản địa phương. Chi phí mua sắm
              và thưởng thức ngoài các bữa ăn
              trong chương trình không mặc nhiên
              được bao gồm trong giá tour.
            </p>
          </div>
        </>
      )}
    </section>
  );
}

export default function TourSpecialties({ tourId }) {
  return (
    <TourSpecialtiesContent
      key={tourId}
      tourId={tourId}
    />
  );
}