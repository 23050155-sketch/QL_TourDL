
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  CalendarDays,
  CalendarClock,
  CheckCircle,
  Lock,
  XCircle,
  Users,
  Plus,
  Pencil,
  ChevronDown,
} from "lucide-react";

import tourService from "@/services/tourService";

import scheduleService from "@/services/scheduleService";

import {
  createSchedulePayload,
} from "@/utils/scheduleUtils";

import StatusBadge from "@/components/admin/StatusBadge";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorState";

import {
  formatDate,
  formatNumber,
} from "@/utils/formatters";

import { getStatusLabel } from "@/utils/statusUtils";

import GuideAssignments from "../../schedules/GuideAssignments";
import TourScheduleForm from "../forms/TourScheduleForm";

// ==========================================
// CẤU HÌNH TRẠNG THÁI LỊCH KHỞI HÀNH
// ==========================================

const SCHEDULE_STATUSES = [
  {
    value: "open",
    icon: CheckCircle,
    iconStyle: "bg-green-100 text-green-600",
  },
  {
    value: "closed",
    icon: Lock,
    iconStyle: "bg-slate-100 text-slate-600",
  },
  {
    value: "cancelled",
    icon: XCircle,
    iconStyle: "bg-red-100 text-red-600",
  },
];

// ==========================================
// SẮP XẾP LỊCH KHỞI HÀNH
// ==========================================

function sortSchedules(items) {
  return [...items].sort((a, b) => {
    const dateDifference = String(
      a.departure_date ?? ""
    ).localeCompare(
      String(b.departure_date ?? "")
    );

    if (dateDifference !== 0) {
      return dateDifference;
    }

    return Number(a.id) - Number(b.id);
  });
}

// ==========================================
// COMPONENT THẺ THỐNG KÊ
// ==========================================

function SummaryCard({
  label,
  value,
  icon: Icon,
  iconStyle,
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}
      >
        <Icon size={23} />
      </div>

      <div className="min-w-0">
        <p className="text-sm text-slate-500">
          {label}
        </p>

        <p className="mt-1 text-2xl font-bold text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENT THÔNG TIN SỨC CHỨA
// ==========================================

function CapacityInfo({ schedule }) {
  const capacity = Number(schedule.capacity);
  const booked = Number(schedule.booked_slots);

  const hasValidCapacity =
    schedule.capacity != null &&
    schedule.booked_slots != null &&
    Number.isInteger(capacity) &&
    Number.isInteger(booked) &&
    capacity > 0 &&
    booked >= 0;

  const occupancyRate = hasValidCapacity
    ? Math.round((booked / capacity) * 100)
    : null;

  const progressWidth = Math.min(
    100,
    Math.max(0, occupancyRate ?? 0)
  );

  const progressColor =
    occupancyRate >= 100
      ? "bg-red-500"
      : occupancyRate >= 80
        ? "bg-amber-500"
        : "bg-blue-500";

  return (
    <div className="mt-4 rounded-lg bg-slate-50 p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-slate-500">
            Sức chứa
          </p>

          <p className="mt-1 text-xl font-bold text-slate-800">
            {formatNumber(schedule.capacity)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Đã đặt
          </p>

          <p className="mt-1 text-xl font-bold text-blue-600">
            {formatNumber(schedule.booked_slots)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Còn lại
          </p>

          <p className="mt-1 text-xl font-bold text-green-600">
            {formatNumber(schedule.remaining_slots)}
          </p>
        </div>
      </div>

      {hasValidCapacity && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-500">
            <span>Tỷ lệ lấp đầy</span>

            <span className="font-semibold">
              {occupancyRate}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Tỷ lệ lấp đầy lịch khởi hành"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressWidth}
            aria-valuetext={`${occupancyRate}%`}
            className="h-2 overflow-hidden rounded-full bg-slate-200"
          >
            <div
              className={`h-full rounded-full transition-all ${progressColor}`}
              style={{
                width: `${progressWidth}%`,
              }}
            />
          </div>

          {booked > capacity && (
            <p className="mt-2 text-xs font-medium text-red-600">
              Số chỗ đã đặt vượt quá sức chứa.
              Cần kiểm tra dữ liệu.
            </p>
          )}
        </div>
      )}
    </div>
  );
}


function getScheduleCancelReason(schedule) {
  if (schedule.status === "cancelled") {
    return "Lịch khởi hành đã bị hủy.";
  }

  const booked = Number(schedule.booked_slots);

  if (
    schedule.booked_slots == null ||
    !Number.isInteger(booked) ||
    booked < 0
  ) {
    return "Chưa xác định được số khách đã đặt.";
  }

  if (booked > 0) {
    return "Không thể hủy lịch đang có khách đặt.";
  }

  return null;
}


// ==========================================
// COMPONENT MỘT LỊCH KHỞI HÀNH
// ==========================================

function ScheduleItem({
  schedule,
  onEdit,
  onCancel,
  busy = false,
}) {
  const [showGuides, setShowGuides] = useState(false);

  const cancelReason = getScheduleCancelReason(schedule);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-200">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <CalendarDays size={24} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-slate-800">
                Lịch khởi hành #{schedule.id}
              </h3>

              <StatusBadge status={schedule.status} />
            </div>

            <p className="mt-2 text-sm text-slate-600">
              Khởi hành:{" "}
              <span className="font-medium">
                {formatDate(schedule.departure_date)}
              </span>
            </p>

            <p className="mt-1 text-sm text-slate-600">
              Kết thúc:{" "}
              <span className="font-medium">
                {formatDate(schedule.return_date)}
              </span>
            </p>
          </div>
        </div>

        {/* Các nút sẽ được tích hợp ở bước sau */}
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            disabled={busy || schedule.status === "cancelled"}
            onClick={() => onEdit(schedule)}
            aria-label="Chỉnh sửa lịch khởi hành"
            title={
                schedule.status === "cancelled"
                ? "Không thể chỉnh sửa lịch đã hủy"
                : "Chỉnh sửa lịch khởi hành"
            }
            className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            disabled={busy || Boolean(cancelReason)}
            onClick={() => onCancel(schedule)}
            aria-label="Hủy lịch khởi hành"
            title={cancelReason || "Hủy lịch khởi hành"}
            className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
            <XCircle size={17} />
          </button>
        </div>
      </div>

      {/* Thông tin sức chứa */}
      <CapacityInfo schedule={schedule} />

      {/* Khả năng đặt tour */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            schedule.is_bookable
              ? "bg-green-100 text-green-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {schedule.is_bookable
            ? "Có thể đặt tour"
            : "Không thể đặt tour"}
        </span>

        {schedule.is_full && (
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
            Hết chỗ
          </span>
        )}
      </div>

      {/* Phân công hướng dẫn viên */}
      <div className="mt-4 border-t border-slate-100 pt-4">
        <button
          type="button"
          aria-expanded={showGuides}
          onClick={() =>
            setShowGuides((previous) => !previous)
          }
          className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <span className="inline-flex items-center gap-2">
            <Users size={18} className="text-blue-600" />
            Phân công hướng dẫn viên
          </span>

          <ChevronDown
            size={18}
            className={`transition-transform ${
              showGuides ? "rotate-180" : ""
            }`}
          />
        </button>

        {showGuides && (
          <div className="mt-3 rounded-lg border border-slate-200 p-3">
            <GuideAssignments schedule={schedule} />
          </div>
        )}
      </div>
    </article>
  );
}

// ==========================================
// COMPONENT CHÍNH
// ==========================================

export default function TourSchedulesTab({ tour }) {
  const tourId = tour.id;

  const [result, setResult] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  const [activeStatus, setActiveStatus] =
    useState("all");

  const [formState, setFormState] = useState(null);

  const [cancelTarget, setCancelTarget] = useState(null);

  const [saving, setSaving] = useState(false);

  const savingRef = useRef(false);

  // ========================================
  // LẤY DỮ LIỆU TỪ BACKEND
  // ========================================

  useEffect(() => {
    let cancelled = false;

    async function fetchSchedules() {
      try {
        const response =
          await tourService.getAdminTourDepartures(
            tourId
          );

        if (!Array.isArray(response.data)) {
          throw new Error("Invalid schedule response.");
        }

        if (!cancelled) {
          setResult({
            tourId,
            reloadKey,
            data: sortSchedules(response.data),
            error: null,
          });
        }
      } catch (error) {
        if (cancelled) return;

        const status = error.response?.status;

        let message =
          "Không thể tải danh sách lịch khởi hành.";

        if (status === 401) {
          message = "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
          message =
            "Bạn không có quyền quản lý lịch khởi hành.";
        } else if (status === 404) {
          message = "Tour du lịch không tồn tại.";
        }

        setResult({
          tourId,
          reloadKey,
          data: [],
          error: message,
        });
      }
    }

    fetchSchedules();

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

  const loading = !isCurrentResult;

  const error = isCurrentResult
    ? result.error
    : null;

  const items = isCurrentResult
    ? result.data
    : [];

  // ========================================
  // THỐNG KÊ LỊCH KHỞI HÀNH
  // ========================================

  const counts = {
    all: items.length,

    open: items.filter(
      (item) => item.status === "open"
    ).length,

    closed: items.filter(
      (item) => item.status === "closed"
    ).length,

    cancelled: items.filter(
      (item) => item.status === "cancelled"
    ).length,
  };

  // ========================================
  // BỘ LỌC TRẠNG THÁI
  // ========================================

  const filters = [
    {
      value: "all",
      label: "Tất cả",
    },

    ...SCHEDULE_STATUSES.map((status) => ({
      value: status.value,
      label: getStatusLabel(status.value),
    })),
  ];

  const filteredItems =
    activeStatus === "all"
      ? items
      : items.filter(
          (item) => item.status === activeStatus
        );

  function handleRetry() {
    setReloadKey((previous) => previous + 1);
  }

    
    // ========================================
    // QUẢN LÝ BIỂU MẪU LỊCH KHỞI HÀNH
    // ========================================

    function handleOpenCreate() {
        if (
        savingRef.current ||
        loading ||
        error ||
        tour.status !== "active"
        ) {
        return;
        }

        setFormState({
        mode: "create",
        schedule: null,
        });
    }

    function handleOpenEdit(schedule) {
        if (
        savingRef.current ||
        schedule.status === "cancelled"
        ) {
        return;
        }

        setFormState({
        mode: "edit",
        schedule,
        });
    }

    function handleCloseForm() {
        if (savingRef.current) return;

        setFormState(null);
    }

    
    async function handleFormSubmit(formData) {
        if (!formState || savingRef.current) {
            return;
        }

        const isEditing = formState.mode === "edit";
        const editingItem = formState.schedule;
        const scheduleId = editingItem?.id;

        // Kiểm tra tour đang hoạt động
        if (tour.status !== "active") {
            toast.error(
            "Tour du lịch phải đang hoạt động."
            );
            return;
        }

        // Kiểm tra lịch cần cập nhật
        if (isEditing) {
            if (
            scheduleId == null ||
            String(editingItem.tour_id) !== String(tourId)
            ) {
            toast.error(
                "Không xác định được lịch khởi hành cần cập nhật."
            );
            return;
            }

            if (editingItem.status === "cancelled") {
            toast.error(
                "Không thể chỉnh sửa lịch khởi hành đã hủy."
            );
            return;
            }
        }

        // Ngăn gửi nhiều request đồng thời
        savingRef.current = true;
        setSaving(true);

        try {
            const payload = createSchedulePayload(
            tourId,
            formData,
            isEditing
            );

            if (isEditing) {
            // UPDATE
            await scheduleService.updateDeparture(
                scheduleId,
                payload
            );
            } else {
            // CREATE
            await scheduleService.createDeparture(
                payload
            );
            }

            // Đóng biểu mẫu
            setFormState(null);

            // Hiển thị tất cả lịch khởi hành
            setActiveStatus("all");

            // Tải lại dữ liệu từ Backend
            setReloadKey((previous) => previous + 1);

            toast.success(
            isEditing
                ? "Cập nhật lịch khởi hành thành công."
                : "Thêm lịch khởi hành thành công."
            );
        } catch (error) {
            const status = error.response?.status;
            const detail = error.response?.data?.detail;

            let message = isEditing
            ? "Không thể cập nhật lịch khởi hành."
            : "Không thể thêm lịch khởi hành.";

            if (status === 400) {
            message = "Thông tin lịch khởi hành không hợp lệ.";
            } else if (status === 401) {
            message = "Phiên đăng nhập đã hết hạn.";
            } else if (status === 403) {
            message = isEditing
                ? "Bạn không có quyền cập nhật lịch khởi hành."
                : "Bạn không có quyền thêm lịch khởi hành.";
            } else if (status === 404) {
            message = isEditing
                ? "Lịch khởi hành hoặc tour không tồn tại hoặc không còn hoạt động."
                : "Tour không tồn tại hoặc đã ngừng kinh doanh.";
            } else if (status === 409) {
            message = isEditing
                ? "Không thể cập nhật do xung đột dữ liệu. Hãy kiểm tra số khách đã đặt, trạng thái và lịch hướng dẫn viên."
                : "Dữ liệu lịch khởi hành bị xung đột.";
            } else if (status === 422) {
            message =
                detail === "Ngày khởi hành không được ở trong quá khứ"
                ? "Ngày khởi hành không được ở trong quá khứ."
                : "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.";
            } else if (!error.response || status >= 500) {
            message =
                "Chưa xác nhận được kết quả lưu. " +
                "Hãy kiểm tra lại danh sách trước khi thử lại.";
            }

            toast.error(message);
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    }



    // ========================================
    // HỦY LỊCH KHỞI HÀNH
    // ========================================

    function handleOpenCancel(schedule) {
    if (
        savingRef.current ||
        loading ||
        error ||
        formState ||
        cancelTarget
    ) {
        return;
    }

    if (
        schedule?.id == null ||
        String(schedule.tour_id) !== String(tourId)
    ) {
        toast.error(
        "Không xác định được lịch khởi hành cần hủy."
        );
        return;
    }

    const reason = getScheduleCancelReason(schedule);

    if (reason) {
        toast.error(reason);
        return;
    }

    setCancelTarget(schedule);
    }

    function handleCloseCancel() {
    if (savingRef.current) return;

    setCancelTarget(null);
    }

    async function handleConfirmCancel() {
    if (!cancelTarget || savingRef.current) {
        return;
    }

    const scheduleId = cancelTarget.id;

    if (
        scheduleId == null ||
        String(cancelTarget.tour_id) !== String(tourId)
    ) {
        toast.error(
        "Không xác định được lịch khởi hành cần hủy."
        );
        return;
    }

    const reason = getScheduleCancelReason(cancelTarget);

    if (reason) {
        toast.error(reason);
        return;
    }

    // Ngăn gửi nhiều request đồng thời
    savingRef.current = true;
    setSaving(true);

    try {
        // Gọi API hủy lịch khởi hành
        await scheduleService.cancelDeparture(scheduleId);

        // Đóng hộp thoại xác nhận
        setCancelTarget(null);

        // Hiển thị tất cả lịch khởi hành
        setActiveStatus("all");

        // Tải lại dữ liệu từ Backend
        setReloadKey((previous) => previous + 1);

        toast.success(
        "Hủy lịch khởi hành thành công."
        );
    } catch (error) {
        const status = error.response?.status;
        const detail = error.response?.data?.detail;

        let message = "Không thể hủy lịch khởi hành.";
        let shouldReload = false;

        if (status === 401) {
        message = "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
        message = "Bạn không có quyền hủy lịch khởi hành.";
        } else if (status === 404) {
        message = "Không tìm thấy lịch khởi hành.";
        shouldReload = true;
        } else if (status === 409) {
        if (detail === "Lịch khởi hành đã bị hủy trước đó") {
            message = "Lịch khởi hành đã bị hủy trước đó.";
        } else if (
            typeof detail === "string" &&
            detail.startsWith(
            "Không thể hủy lịch vì đang có "
            )
        ) {
            message = detail;
        } else {
            message =
            "Không thể hủy lịch do xung đột dữ liệu.";
        }

        shouldReload = true;
        } else if (status === 422) {
        message = "Dữ liệu yêu cầu không hợp lệ.";
        } else if (!error.response || status >= 500) {
        message =
            "Chưa xác nhận được kết quả hủy. " +
            "Hãy kiểm tra lại danh sách trước khi thử lại.";

        shouldReload = true;
        }

        if (shouldReload) {
        setCancelTarget(null);
        setActiveStatus("all");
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
    <section className="space-y-6">
      {/* Tiêu đề */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Lịch khởi hành
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý lịch khởi hành, sức chứa và
            hướng dẫn viên của tour.
          </p>
        </div>

        <button
            type="button"
            onClick={handleOpenCreate}
            disabled={
                loading ||
                saving ||
                Boolean(error) ||
                tour.status !== "active"
                }
            title={
                tour.status !== "active"
                ? "Tour phải đang hoạt động để thêm lịch"
                : "Thêm lịch khởi hành"
            }
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
            <Plus size={18} />
            Thêm lịch khởi hành
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <LoadingSpinner
          message="Đang tải danh sách lịch khởi hành..."
        />
      )}

      {/* Lỗi */}
      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={handleRetry}
        />
      )}

      {/* Nội dung */}
      {!loading && !error && (
        <>
          {/* Thống kê */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              label="Tổng lịch khởi hành"
              value={counts.all}
              icon={CalendarClock}
              iconStyle="bg-blue-100 text-blue-600"
            />

            {SCHEDULE_STATUSES.map((status) => (
              <SummaryCard
                key={status.value}
                label={getStatusLabel(status.value)}
                value={counts[status.value]}
                icon={status.icon}
                iconStyle={status.iconStyle}
              />
            ))}
          </div>

          {/* Bộ lọc */}
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => {
              const isActive =
                activeStatus === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() =>
                    setActiveStatus(filter.value)
                  }
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {filter.label} ({counts[filter.value]})
                </button>
              );
            })}
          </div>

          {/* Danh sách lịch khởi hành */}
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
              <CalendarDays
                size={42}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-4 font-semibold text-slate-700">
                {items.length === 0
                  ? "Tour chưa có lịch khởi hành"
                  : "Không có lịch khởi hành thuộc trạng thái này"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {items.length === 0
                  ? "Danh sách lịch khởi hành sẽ xuất hiện tại đây."
                  : "Hãy lựa chọn trạng thái khác để xem lịch."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((schedule) => (
                <ScheduleItem
                    key={schedule.id}
                    schedule={schedule}
                    onEdit={handleOpenEdit}
                    onCancel={handleOpenCancel}
                    busy={saving}
                />
              ))}
            </div>
          )}
        </>
      )}


        {/* Biểu mẫu thêm và chỉnh sửa lịch khởi hành */}
        {formState && (
        <TourScheduleForm
            key={
            formState.mode === "edit"
                ? `edit-${formState.schedule.id}`
                : "create"
            }
            open={true}
            tour={tour}
            editingItem={formState.schedule}
            busy={saving}
            onClose={handleCloseForm}
            onSubmit={handleFormSubmit}
        />
        )}


        {/* Hộp thoại xác nhận hủy lịch khởi hành */}
        {cancelTarget && (
            <ConfirmDialog
                open={true}
                title="Xác nhận hủy lịch khởi hành"
                message={
                `Bạn có chắc chắn muốn hủy lịch khởi hành ` +
                `#${cancelTarget.id} ngày ` +
                `${formatDate(cancelTarget.departure_date)} không? ` +
                `Lịch đã hủy sẽ không thể chỉnh sửa hoặc đặt tour.`
                }
                busy={saving}
                onConfirm={handleConfirmCancel}
                onCancel={handleCloseCancel}
            />
        )}
        
    </section>
  );
}
