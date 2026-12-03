
import { useState } from "react";

import {
  Plus,
  Save,
  LoaderCircle,
  CalendarDays,
  Lock,
} from "lucide-react";

import FormModal from "@/components/admin/FormModal";

import {
  MIN_SCHEDULE_CAPACITY,
  MAX_SCHEDULE_CAPACITY,
  SCHEDULE_EDIT_STATUS_OPTIONS,
} from "@/constants/scheduleConstants";

import {
  getLocalDateString,
  addDaysToDate,
  getScheduleDurationDays,
  createScheduleFormData,
} from "@/utils/scheduleUtils";

import {
  validateScheduleForm,
} from "@/utils/scheduleValidation";

// ==========================================
// CẤU HÌNH GIAO DIỆN
// ==========================================

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

// ==========================================
// COMPONENT CHÍNH
// ==========================================

export default function TourScheduleForm({
  open,
  tour,
  editingItem = null,
  busy = false,
  onClose,
  onSubmit,
}) {
  const isEditing = editingItem !== null;

  const [formData, setFormData] = useState(() =>
    createScheduleFormData(tour, editingItem)
  );

  const [touched, setTouched] = useState({});

  const [showAllErrors, setShowAllErrors] =
    useState(false);

  // ========================================
  // THÔNG TIN LỊCH KHỞI HÀNH
  // ========================================

  const bookedSlots = Number(
    editingItem?.booked_slots ?? 0
  );

  const hasBookings =
    isEditing && bookedSlots > 0;

  const isCancelled =
    isEditing &&
    editingItem.status === "cancelled";

  const datesLocked =
    busy || hasBookings || isCancelled;

  const capacity = Number(formData.capacity);

  const validCapacity =
    Number.isInteger(capacity) &&
    capacity >= MIN_SCHEDULE_CAPACITY &&
    capacity <= MAX_SCHEDULE_CAPACITY;

  const remainingSlots = validCapacity
    ? Math.max(0, capacity - bookedSlots)
    : null;

  const actualDuration = getScheduleDurationDays(
    formData.departure_date,
    formData.return_date
  );

  const errors = validateScheduleForm(
    formData,
    tour,
    editingItem
  );

  // ========================================
  // XỬ LÝ THAY ĐỔI DỮ LIỆU
  // ========================================

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => {
      const next = {
        ...previous,
        [name]: value,
      };

      // Tự động đề xuất ngày kết thúc khi thêm mới
      if (
        name === "departure_date" &&
        !isEditing
      ) {
        const duration = Number(tour.duration_days);

        const validDuration =
          Number.isInteger(duration) &&
          duration >= 1
            ? duration
            : 1;

        next.return_date = addDaysToDate(
          value,
          validDuration - 1
        );
      }

      return next;
    });
  }

  // ========================================
  // XỬ LÝ VALIDATION
  // ========================================

  function handleBlur(event) {
    const { name } = event.target;

    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }));
  }

  function getFieldError(name) {
    if (!showAllErrors && !touched[name]) {
      return null;
    }

    return errors[name] ?? null;
  }

  function getFieldProps(name) {
    const error = getFieldError(name);

    return {
      onBlur: handleBlur,

      "aria-invalid": Boolean(error),

      "aria-describedby": error
        ? `schedule-${name}-error`
        : undefined,

      className: error
        ? inputClass
            .replace(
              "border-slate-300",
              "border-red-500"
            )
            .replace(
              "focus:border-blue-500 focus:ring-blue-100",
              "focus:border-red-500 focus:ring-red-100"
            )
        : inputClass,
    };
  }

  function renderFieldError(name) {
    const error = getFieldError(name);

    if (!error) return null;

    return (
      <p
        id={`schedule-${name}-error`}
        className="mt-1.5 text-xs text-red-600"
      >
        {error}
      </p>
    );
  }

  // ========================================
  // ĐẶT LẠI BIỂU MẪU
  // ========================================

  function handleReset() {
    if (busy) return;

    setFormData(
      createScheduleFormData(tour, editingItem)
    );

    setTouched({});
    setShowAllErrors(false);
  }

  // ========================================
  // XỬ LÝ SUBMIT
  // ========================================

  function handleSubmit(event) {
    event.preventDefault();

    if (busy || isCancelled) return;

    setShowAllErrors(true);

    if (Object.keys(errors).length > 0) {
      return;
    }

    onSubmit?.(formData);
  }

  // ========================================
  // GIAO DIỆN BIỂU MẪU
  // ========================================

  return (
    <FormModal
      open={open}
      title={
        isEditing
          ? `Chỉnh sửa lịch khởi hành #${editingItem.id}`
          : "Thêm lịch khởi hành"
      }
      onClose={onClose}
      busy={busy}
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* Thông tin tour */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
          <p className="text-xs text-blue-600">
            Tour đang quản lý
          </p>

          <p className="mt-1 text-sm font-semibold text-blue-800">
            {tour.title}
          </p>

          <p className="mt-1 text-xs text-blue-700">
            Mã tour: #{tour.id}
            {" · "}
            {tour.duration_days} ngày
            {" "}
            {tour.duration_nights} đêm
          </p>
        </div>

        {/* Lỗi chung của biểu mẫu */}
        {errors.form && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {errors.form}
          </div>
        )}

        {/* Cảnh báo lịch đã có khách đặt */}
        {hasBookings && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <Lock
              size={18}
              className="mt-0.5 shrink-0"
            />

            <p>
              Lịch khởi hành đã có {bookedSlots} khách
              đặt. Không thể thay đổi ngày khởi hành
              và ngày kết thúc.
            </p>
          </div>
        )}

        {/* Ngày khởi hành và kết thúc */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="schedule-departure_date"
              className={labelClass}
            >
              Ngày khởi hành *
            </label>

            <input
              id="schedule-departure_date"
              type="date"
              name="departure_date"
              value={formData.departure_date}
              onChange={handleChange}
              min={
                !isEditing ||
                formData.status === "open"
                  ? getLocalDateString()
                  : undefined
              }
              disabled={datesLocked}
              required
              {...getFieldProps("departure_date")}
            />

            {renderFieldError("departure_date")}
          </div>

          <div>
            <label
              htmlFor="schedule-return_date"
              className={labelClass}
            >
              Ngày kết thúc *
            </label>

            <input
              id="schedule-return_date"
              type="date"
              name="return_date"
              value={formData.return_date}
              onChange={handleChange}
              min={formData.departure_date || undefined}
              disabled={datesLocked}
              required
              {...getFieldProps("return_date")}
            />

            {renderFieldError("return_date")}
          </div>
        </div>

        {/* Thời lượng thực tế */}
        <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          <CalendarDays
            size={18}
            className="shrink-0 text-blue-600"
          />

          <span>
            Thời lượng thực tế:{" "}
            <strong>
              {actualDuration !== null
                ? `${actualDuration} ngày ${actualDuration - 1} đêm`
                : "Chưa xác định"}
            </strong>
          </span>
        </div>

        {/* Sức chứa */}
        <div>
          <label
            htmlFor="schedule-capacity"
            className={labelClass}
          >
            Sức chứa *
          </label>

          <input
            id="schedule-capacity"
            type="number"
            name="capacity"
            value={formData.capacity}
            onChange={handleChange}
            min={Math.max(
              MIN_SCHEDULE_CAPACITY,
              bookedSlots
            )}
            max={MAX_SCHEDULE_CAPACITY}
            step={1}
            disabled={busy || isCancelled}
            required
            {...getFieldProps("capacity")}
          />

          {renderFieldError("capacity")}

          <p className="mt-1.5 text-xs text-slate-500">
            Sức chứa từ 1 đến 1.000 khách.
          </p>
        </div>

        {/* Thống kê sức chứa khi chỉnh sửa */}
        {isEditing && (
          <div className="grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-4">
            <div>
              <p className="text-xs text-slate-500">
                Sức chứa dự kiến
              </p>

              <p className="mt-1 text-xl font-bold text-slate-800">
                {validCapacity ? capacity : "--"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Đã đặt
              </p>

              <p className="mt-1 text-xl font-bold text-blue-600">
                {bookedSlots}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Còn lại dự kiến
              </p>

              <p className="mt-1 text-xl font-bold text-green-600">
                {remainingSlots ?? "--"}
              </p>
            </div>
          </div>
        )}

        {/* Trạng thái */}
        {isEditing ? (
          <div>
            <label
              htmlFor="schedule-status"
              className={labelClass}
            >
              Trạng thái *
            </label>

            <select
              id="schedule-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={busy || isCancelled}
              required
              {...getFieldProps("status")}
            >
              {isCancelled && (
                <option value="cancelled">
                  Đã hủy
                </option>
              )}

              {SCHEDULE_EDIT_STATUS_OPTIONS.map(
                (option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                )
              )}
            </select>

            {renderFieldError("status")}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            Trạng thái mặc định:

            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
              Đang mở
            </span>
          </div>
        )}

        <p className="text-xs text-slate-500">
          Các trường có dấu (*) là bắt buộc.
        </p>

        {/* Các nút thao tác */}
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={handleReset}
            disabled={busy || isCancelled}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Đặt lại
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Hủy bỏ
          </button>

          <button
            type="submit"
            disabled={busy || isCancelled}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : isEditing ? (
              <Save size={17} />
            ) : (
              <Plus size={17} />
            )}

            {busy
              ? "Đang lưu..."
              : isEditing
                ? "Lưu thay đổi"
                : "Thêm lịch khởi hành"}
          </button>
        </div>
      </form>
    </FormModal>
  );
}
