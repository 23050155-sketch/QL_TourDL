import { useCallback, useState } from "react";

import {
  AlertCircle,
  BedDouble,
  Bus,
  CalendarDays,
  Camera,
  ChevronDown,
  Clock,
  Coffee,
  Compass,
  ListChecks,
  ShoppingBag,
  Utensils,
} from "lucide-react";

import api from "@/services/api";
import useAsyncData from "@/hooks/useAsyncData";

const ACTIVITY_TYPES = {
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

const DEFAULT_ACTIVITY = {
  label: "Hoạt động",
  icon: ListChecks,
  style: "bg-slate-100 text-slate-700",
};

function formatTime(value) {
  if (
    typeof value !== "string" ||
    !/^\d{2}:\d{2}/.test(value)
  ) {
    return "--:--";
  }

  return value.slice(0, 5);
}

function groupByDay(items) {
  const groups = new Map();

  for (const item of items) {
    const day = Number(item.day_number);

    if (!Number.isInteger(day) || day < 1) {
      continue;
    }

    if (!groups.has(day)) {
      groups.set(day, []);
    }

    groups.get(day).push(item);
  }

  return Array.from(groups.entries())
    .sort(([dayA], [dayB]) => dayA - dayB)
    .map(([day, activities]) => ({
      day,
      activities: [...activities].sort(
        (a, b) =>
          Number(a.sort_order) - Number(b.sort_order) ||
          String(a.start_time).localeCompare(
            String(b.start_time)
          ) ||
          Number(a.id) - Number(b.id)
      ),
    }));
}

function ActivityItem({ activity, isLast }) {
  const type =
    ACTIVITY_TYPES[activity.activity_type] ||
    DEFAULT_ACTIVITY;

  const Icon = type.icon;

  return (
    <li className="relative flex min-w-0 gap-3 md:gap-4">
      {!isLast && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-5 top-10 w-px bg-slate-200"
        />
      )}

      <div
        className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full ${type.style}`}
      >
        <Icon size={19} aria-hidden="true" />
      </div>

      <div
        className={`min-w-0 flex-1 ${
          isLast ? "" : "pb-6"
        }`}
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800">
              <Clock size={14} aria-hidden="true" />

              {formatTime(activity.start_time)}
              {" – "}
              {formatTime(activity.end_time)}
            </span>

            <span
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${type.style}`}
            >
              {type.label}
            </span>
          </div>

          <h4 className="m-0 wrap-break-word text-base font-bold leading-relaxed text-slate-900">
            {activity.title}
          </h4>

          {activity.description && (
            <p className="mb-0 mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-600">
              {activity.description}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

function DayTimeline({
  day,
  activities,
  expanded,
  onToggle,
}) {
  const firstActivity = activities[0];

  const lastActivity =
    activities[activities.length - 1];

  const contentId = `itinerary-day-${day}`;

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200">
      <h3 className="m-0">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={onToggle}
          className="flex w-full cursor-pointer items-center gap-3 border-0 bg-slate-50 p-4 text-left transition-colors hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky-600 md:p-5"
        >
          <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-sky-600 text-white">
            <span className="text-[10px] font-medium uppercase">
              Ngày
            </span>

            <span className="text-xl font-bold leading-none">
              {String(day).padStart(2, "0")}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <span className="block text-base font-bold text-slate-900">
              Lịch trình ngày {day}
            </span>

            <span className="mt-1 block text-xs font-normal leading-relaxed text-slate-500 md:text-sm">
              {activities.length} hoạt động
              {" · "}
              {formatTime(firstActivity?.start_time)}
              {" – "}
              {formatTime(lastActivity?.end_time)}
            </span>
          </div>

          <ChevronDown
            size={21}
            aria-hidden="true"
            className={`shrink-0 text-slate-500 transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </h3>

      <div id={contentId} hidden={!expanded}>
        {expanded && (
          <ol className="m-0 list-none bg-white p-4 md:p-5">
            {activities.map((activity, index) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                isLast={index === activities.length - 1}
              />
            ))}
          </ol>
        )}
      </div>
    </article>
  );
}

function TourItineraryContent({ tourId }) {
  const [expandedDays, setExpandedDays] = useState(null);

  const fetchItinerary = useCallback(async () => {
    const response = await api.get(
      `/tours/${tourId}/itineraries`
    );

    if (!Array.isArray(response.data)) {
      throw new Error("Invalid itinerary response.");
    }

    return response.data;
  }, [tourId]);

  const {
    data,
    loading,
    error,
    reload,
  } = useAsyncData(fetchItinerary);

  const items = Array.isArray(data) ? data : [];

  const days = groupByDay(items);

  const totalActivities = days.reduce(
    (total, group) =>
      total + group.activities.length,
    0
  );

  const activeDays =
    expandedDays ??
    (days.length > 0 ? [days[0].day] : []);

  function toggleDay(day) {
    setExpandedDays((previous) => {
      const current =
        previous ??
        (days.length > 0 ? [days[0].day] : []);

      return current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day];
    });
  }

  return (
    <section
      aria-labelledby="tour-itinerary-heading"
      className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:p-7"
    >
      <div className="mb-5 flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
          <CalendarDays size={25} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h2
            id="tour-itinerary-heading"
            className="m-0 text-xl font-bold text-slate-900"
          >
            Lịch trình chi tiết
          </h2>

          <p className="mb-0 mt-1 text-sm leading-relaxed text-slate-500">
            Khám phá các hoạt động và trải nghiệm
            trong từng ngày của chuyến đi.
          </p>
        </div>
      </div>

      {loading ? (
        <div
          role="status"
          className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600"
        >
          Đang tải lịch trình chuyến đi...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4"
        >
          <p className="m-0 flex items-center gap-2 text-sm font-medium text-amber-900">
            <AlertCircle size={18} aria-hidden="true" />
            Chưa thể tải lịch trình chuyến đi.
          </p>

          <button
            type="button"
            onClick={() => reload()}
            className="mt-3 cursor-pointer rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-900"
          >
            Thử lại
          </button>
        </div>
      ) : days.length === 0 ? (
        <div className="rounded-xl bg-slate-50 p-5 text-sm leading-relaxed text-slate-600">
          Lịch trình chi tiết của tour đang được cập nhật.
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-100 bg-sky-50 p-4">
            <div>
              <p className="m-0 text-sm font-bold text-sky-900">
                {days.length} ngày trải nghiệm
              </p>

              <p className="mb-0 mt-1 text-xs text-sky-700">
                {totalActivities} hoạt động trong lịch trình
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setExpandedDays(
                    days.map((group) => group.day)
                  )
                }
                className="cursor-pointer rounded-lg border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
              >
                Mở tất cả
              </button>

              <button
                type="button"
                onClick={() => setExpandedDays([])}
                className="cursor-pointer rounded-lg border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
              >
                Thu gọn tất cả
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {days.map(({ day, activities }) => (
              <DayTimeline
                key={day}
                day={day}
                activities={activities}
                expanded={activeDays.includes(day)}
                onToggle={() => toggleDay(day)}
              />
            ))}
          </div>

          <p className="mb-0 mt-5 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">
            Lịch trình và thời gian trên là kế hoạch dự kiến,
            có thể được điều chỉnh phù hợp với điều kiện
            thời tiết và tình hình thực tế của chuyến đi.
          </p>
        </>
      )}
    </section>
  );
}

export default function TourItinerary({ tourId }) {
  return (
    <TourItineraryContent
      key={tourId}
      tourId={tourId}
    />
  );
}