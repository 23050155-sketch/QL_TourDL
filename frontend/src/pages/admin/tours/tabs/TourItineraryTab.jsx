
import { useEffect, useRef, useState } from "react";

import { toast } from "sonner";

import { createItineraryPayload } from "@/utils/itineraryUtils";

import {
  CalendarDays,
  Clock,
  ListChecks,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  ACTIVITY_TYPES,
  DEFAULT_ACTIVITY,
} from "@/config/itineraryConfig";

import tourContentService from "@/services/tourContentService";
import tourDestinationService from "@/services/tourDestinationService";
import TourItineraryForm from "../forms/TourItineraryForm";

import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorState";
import ConfirmDialog from "@/components/admin/ConfirmDialog";


// ==========================================
// ĐỊNH DẠNG THỜI GIAN
// ==========================================

function formatTime(value) {
  if (
    typeof value !== "string" ||
    !/^\d{2}:\d{2}/.test(value)
  ) {
    return "--:--";
  }

  return value.slice(0, 5);
}

// ==========================================
// PHÂN NHÓM HOẠT ĐỘNG THEO NGÀY
// ==========================================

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
          String(a.start_time).localeCompare(
            String(b.start_time)
          ) ||
          Number(a.sort_order) -
            Number(b.sort_order) ||
          Number(a.id) - Number(b.id)
      ),
    }));
}

// ==========================================
// COMPONENT THỐNG KÊ
// ==========================================

function SummaryCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Icon size={17} aria-hidden="true" />
        {label}
      </div>

      <p className="mt-2 text-2xl font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

// ==========================================
// COMPONENT HIỂN THỊ MỘT HOẠT ĐỘNG
// ==========================================

function ActivityItem({activity, destination, onEdit, onDelete, busy = false,}) {
  const type =
    ACTIVITY_TYPES[activity.activity_type] ||
    DEFAULT_ACTIVITY;

  const Icon = type.icon;

  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 p-4 last:border-b-0 sm:flex-row sm:items-start">

      {/* Biểu tượng hoạt động */}
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${type.style}`}
      >
        <Icon size={20} aria-hidden="true" />
      </div>

      {/* Nội dung hoạt động */}
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2">

          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
            <Clock size={14} />
            {formatTime(activity.start_time)}
            {" – "}
            {formatTime(activity.end_time)}
          </span>

          <span
            className={`rounded-md px-2 py-1 text-xs font-medium ${type.style}`}
          >
            {type.label}
          </span>

          <span className="text-xs text-slate-500">
            STT: {activity.sort_order}
          </span>
        </div>

        <h4 className="wrap-break-word text-sm font-semibold text-slate-800">
          {activity.title}
        </h4>

        {activity.description && (
          <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-600">
            {activity.description}
          </p>
        )}

        {activity.destination_id != null && (
            <p className="mt-2 text-xs text-slate-500">
                Điểm đến:{" "}
                {destination
                ? [destination.name, destination.province]
                    .filter(Boolean)
                    .join(" – ")
                : `#${activity.destination_id}`}
            </p>
        )}
      </div>

      {/* Các nút thao tác */}
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => onEdit(activity)}
          disabled={busy}
          aria-label={`Chỉnh sửa ${activity.title}`}
          title="Chỉnh sửa hoạt động"
          className="rounded-lg border border-slate-200 p-2 text-blue-600 transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Pencil size={17} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(activity)}
          disabled={busy}
          aria-label={`Xóa ${activity.title}`}
          title="Xóa hoạt động"
          className="rounded-lg border border-slate-200 p-2 text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENT HIỂN THỊ LỊCH TRÌNH MỘT NGÀY
// ==========================================

function DayGroup({
  day,
  activities,
  expanded,
  onToggle,
  destinationMap,
  onEdit,
  onDelete,
  busy = false,
}) {
  const contentId = `admin-itinerary-day-${day}`;

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* Tiêu đề ngày */}
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={contentId}
          className="flex w-full items-center gap-3 bg-slate-50 p-4 text-left transition-colors hover:bg-blue-50"
        >
          <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-blue-600 text-white">
            <span className="text-xs">Ngày</span>

            <span className="text-xl font-bold">
              {String(day).padStart(2, "0")}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <span className="block font-semibold text-slate-800">
              Lịch trình ngày {day}
            </span>

            <span className="mt-1 block text-sm text-slate-500">
              {activities.length} hoạt động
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

      {/* Danh sách hoạt động */}
      <div id={contentId} hidden={!expanded}>
        {expanded &&
          activities.map((activity) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
              destination={destinationMap.get(
                String(activity.destination_id)
              )}
              onEdit={onEdit}
              onDelete={onDelete}
              busy={busy}
            />
          ))}
      </div>
    </article>
  );
}

// ==========================================
// COMPONENT CHÍNH
// ==========================================

export default function TourItineraryTab({ tour }) {
  const tourId = tour.id;

  const [result, setResult] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [expandedDays, setExpandedDays] =
    useState(null);
  const [formState, setFormState] = useState(null);

  // Hoạt động đang được chọn để xóa
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Trạng thái xử lý thêm, sửa và xóa
  const [saving, setSaving] = useState(false);

  const savingRef = useRef(false);

  // ========================================
  // LẤY DỮ LIỆU TỪ API
  // ========================================

  useEffect(() => {
    let cancelled = false;

    async function fetchItineraries() {
      try {
        const [itineraryResponse, destinationResponse] =
            await Promise.all([
                tourContentService.getAdminItineraries(tourId),

                tourDestinationService.getAdminTourDestinations(
                tourId
                ),
            ]);

            if (!Array.isArray(itineraryResponse.data)) {
            throw new Error(
                "Invalid itinerary response."
            );
            }

            if (!Array.isArray(destinationResponse.data)) {
            throw new Error(
                "Invalid destination response."
            );
            }

            const destinations = destinationResponse.data.map(
            (item) => ({
                id: item.destination_id,
                name: item.name,
                province: item.province,
                visit_order: item.visit_order,
            })
            );

        if (!cancelled) {
            setResult({
                tourId,
                reloadKey,
                data: itineraryResponse.data,
                destinations,
                error: null,
            });
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        const status = error.response?.status;

        let message =
            "Không thể tải lịch trình hoặc danh sách điểm đến.";

        if (status === 401) {
          message =
            "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
          message =
            "Bạn không có quyền quản lý lịch trình.";
        } else if (status === 404) {
          message =
            "Tour du lịch không tồn tại.";
        }

        setResult({
            tourId,
            reloadKey,
            data: [],
            destinations: [],
            error: message,
        });
      }
    }

    fetchItineraries();

    return () => {
      cancelled = true;
    };
  }, [tourId, reloadKey]);

  // ========================================
  // XỬ LÝ TRẠNG THÁI DỮ LIỆU
  // ========================================

  const isCurrentResult =
    result?.tourId === tourId &&
    result?.reloadKey === reloadKey;

  const destinations = isCurrentResult
    ? result.destinations ?? []
    : [];

  const destinationMap = new Map(
    destinations.map((destination) => [
      String(destination.id),
      destination,
    ])
  );

  const loading = !isCurrentResult;

  const error = isCurrentResult
    ? result.error
    : null;

  const items = isCurrentResult
    ? result.data
    : [];

  const days = groupByDay(items);

  const totalActivities = items.length;

  const coveredDays = days.filter(
    (group) => group.day <= tour.duration_days
  ).length;

  const activeDays =
    expandedDays ??
    (days.length > 0 ? [days[0].day] : []);

  // ========================================
  // CÁC HÀM XỬ LÝ GIAO DIỆN
  // ========================================

  function handleRetry() {
    setReloadKey((previous) => previous + 1);
  }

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

  function expandAll() {
    setExpandedDays(
      days.map((group) => group.day)
    );
  }

  function collapseAll() {
    setExpandedDays([]);
  }


  // ========================================
  // QUẢN LÝ FORM THÊM VÀ CHỈNH SỬA
  // ========================================

  function handleOpenCreate() {
    setFormState({
      mode: "create",
      activity: null,
      defaultDay: 1,
    });
  }

  function handleOpenEdit(activity) {
    setFormState({
      mode: "edit",
      activity,
      defaultDay: activity.day_number,
    });
  }

  function handleCloseForm() {
    if (savingRef.current) {
      return;
    }

    setFormState(null);
  }

  async function handleFormSubmit(formData) {
    if (!formState || savingRef.current) {
      return;
    }

    // 1. Xác định chế độ thêm hoặc chỉnh sửa
    const isEdit = formState.mode === "edit";
    const activityId = formState.activity?.id;

    if (isEdit && activityId == null) {
      toast.error("Không xác định được hoạt động cần cập nhật.");
      return;
    }

    // 2. Khóa thao tác trong quá trình lưu
    savingRef.current = true;
    setSaving(true);

    try {
      // 3. Chuẩn hóa dữ liệu
      const payload = createItineraryPayload(formData);

      // 4. Gọi API tương ứng với chế độ Form
      if (isEdit) {
        await tourContentService.updateItinerary(
          tourId,
          activityId,
          payload
        );
      } else {
        await tourContentService.createItinerary(
          tourId,
          payload
        );
      }

      // 5. Mở ngày chứa hoạt động vừa lưu
      setExpandedDays((previous) => {
        const current = previous ?? activeDays;

        return [
          ...new Set([
            ...current,
            payload.day_number,
          ]),
        ];
      });

      // 6. Đóng biểu mẫu
      setFormState(null);

      // 7. Tải lại danh sách lịch trình
      setReloadKey((previous) => previous + 1);

      // 8. Thông báo thành công
      toast.success(
        isEdit
          ? "Cập nhật hoạt động lịch trình thành công."
          : "Thêm hoạt động lịch trình thành công."
      );
    } catch (error) {
      const status = error.response?.status;
      const detail = error.response?.data?.detail;

      let message = isEdit
        ? "Không thể cập nhật hoạt động lịch trình."
        : "Không thể thêm hoạt động lịch trình.";

      if (status === 400) {
        if (detail === "Day exceeds tour duration") {
          message =
            "Ngày thực hiện vượt quá thời lượng tour.";
        } else if (
          detail ===
          "Destination does not belong to this tour"
        ) {
          message =
            "Điểm đến chưa được liên kết với tour.";
        } else {
          message =
            "Thông tin hoạt động không hợp lệ.";
        }
      } else if (status === 401) {
        message =
          "Phiên đăng nhập đã hết hạn.";
      } else if (status === 403) {
        message = isEdit
          ? "Bạn không có quyền cập nhật hoạt động."
          : "Bạn không có quyền thêm hoạt động.";
      } else if (status === 404) {
        message = isEdit
          ? "Tour hoặc hoạt động lịch trình không tồn tại."
          : "Tour du lịch không tồn tại.";
      } else if (status === 409) {
        if (
          detail ===
          "Activity time overlaps another activity"
        ) {
          message =
            "Thời gian bị trùng với hoạt động khác trong cùng ngày.";
        } else {
          message =
            "Dữ liệu hoạt động bị trùng hoặc xung đột.";
        }
      } else if (status === 422) {
        message =
          "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.";
      } else if (!error.response || status >= 500) {
        message =
          "Chưa xác nhận được kết quả lưu. Hãy kiểm tra lại danh sách trước khi thử lại.";
      }

      toast.error(message);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  
  // ========================================
  // QUẢN LÝ XÓA HOẠT ĐỘNG LỊCH TRÌNH
  // ========================================

  function handleOpenDelete(activity) {
    if (savingRef.current || formState || deleteTarget) {
      return;
    }

    if (activity?.id == null) {
      toast.error("Không xác định được hoạt động cần xóa.");
      return;
    }

    setDeleteTarget(activity);
  }

  function handleCancelDelete() {
    if (savingRef.current) {
      return;
    }

    setDeleteTarget(null);
  }

  async function handleConfirmDelete() {
    if (deleteTarget?.id == null || savingRef.current) {
      return;
    }

    const activityId = deleteTarget.id;

    // Khóa thao tác
    savingRef.current = true;
    setSaving(true);

    try {
      // Gọi API xóa hoạt động
      await tourContentService.deleteItinerary(
        tourId,
        activityId
      );

      // Đóng hộp thoại xác nhận
      setDeleteTarget(null);

      // Tải lại danh sách lịch trình
      setReloadKey((previous) => previous + 1);

      // Thông báo thành công
      toast.success(
        "Xóa hoạt động lịch trình thành công."
      );
    } catch (error) {
      const status = error.response?.status;

      let message =
        "Không thể xóa hoạt động lịch trình.";

      if (status === 401) {
        message =
          "Phiên đăng nhập đã hết hạn.";
      } else if (status === 403) {
        message =
          "Bạn không có quyền xóa hoạt động lịch trình.";
      } else if (status === 404) {
        message =
          "Tour hoặc hoạt động lịch trình không còn tồn tại.";

        setDeleteTarget(null);
        setReloadKey((previous) => previous + 1);
      } else if (status === 409) {
        message =
          "Không thể xóa do dữ liệu đang bị xung đột.";
      } else if (status === 422) {
        message =
          "Thông tin hoạt động không hợp lệ.";
      } else if (!error.response || status >= 500) {
        message =
          "Chưa xác nhận được kết quả xóa. Danh sách sẽ được tải lại để kiểm tra.";

        setDeleteTarget(null);
        setReloadKey((previous) => previous + 1);
      }

      toast.error(message);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }


  // ========================================
  // GIAO DIỆN CHÍNH
  // ========================================

  return (
    <section className="space-y-5">

      {/* Tiêu đề và nút thêm */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Lịch trình chi tiết
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý các hoạt động theo từng ngày của tour.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          disabled={loading || Boolean(error) || saving}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus size={18} />
          Thêm hoạt động
        </button>
      </div>

      {/* Trạng thái Loading */}
      {loading && (
        <LoadingSpinner message="Đang tải lịch trình..." />
      )}

      {/* Trạng thái lỗi */}
      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={handleRetry}
        />
      )}

      {/* Nội dung lịch trình */}
      {!loading && !error && (
        <>
          {/* Thống kê */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
              label="Thời lượng tour"
              value={`${tour.duration_days} ngày`}
              icon={CalendarDays}
            />

            <SummaryCard
              label="Ngày có lịch trình"
              value={`${coveredDays}/${tour.duration_days}`}
              icon={CalendarDays}
            />

            <SummaryCard
              label="Tổng hoạt động"
              value={totalActivities}
              icon={ListChecks}
            />
          </div>

          {/* Trạng thái chưa có dữ liệu */}
          {days.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <CalendarDays
                size={40}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-4 font-semibold text-slate-700">
                Chưa có lịch trình chi tiết
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Tour này chưa có hoạt động lịch trình.
              </p>
            </div>
          ) : (
            <>
              {/* Công cụ mở và thu gọn */}
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={expandAll}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Mở tất cả
                </button>

                <button
                  type="button"
                  onClick={collapseAll}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Thu gọn tất cả
                </button>
              </div>

              {/* Danh sách từng ngày */}
              <div className="space-y-4">
                {days.map(({ day, activities }) => (
                  <DayGroup
                    key={day}
                    day={day}
                    activities={activities}
                    destinationMap={destinationMap}
                    expanded={activeDays.includes(day)}
                    onToggle={() => toggleDay(day)}
                    onEdit={handleOpenEdit}
                    onDelete={handleOpenDelete}
                    busy={saving}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}

      
      {/* Form thêm và chỉnh sửa hoạt động */}
      {formState && (
        <TourItineraryForm
          open={true}
          tour={tour}
          activity={formState.activity}
          items={items}
          destinations={destinations}
          defaultDay={formState.defaultDay}
          busy={saving}
          onClose={handleCloseForm}
          onSubmit={handleFormSubmit}
        />
      )}


      {/* Hộp thoại xác nhận xóa hoạt động */}
      {deleteTarget && (
        <ConfirmDialog
          open={true}
          title="Xác nhận xóa hoạt động"
          message={`Bạn có chắc chắn muốn xóa hoạt động "${deleteTarget.title}" thuộc ngày ${deleteTarget.day_number} (${formatTime(deleteTarget.start_time)} – ${formatTime(deleteTarget.end_time)}) không? Thao tác này không thể hoàn tác.`}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
          busy={saving}
        />
      )}
    </section>
  );
}
