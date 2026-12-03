
import { useState } from "react";
import { Save, LoaderCircle } from "lucide-react";
import { validateItineraryForm } from "@/utils/itineraryValidation";

import FormModal from "@/components/admin/FormModal";

import {
  ACTIVITY_TYPE_OPTIONS,
  ITINERARY_LIMITS,
} from "@/config/itineraryConfig";

import {
  createItineraryFormData,
  getNextSortOrder,
} from "@/utils/itineraryUtils";

// ==========================================
// CẤU HÌNH GIAO DIỆN
// ==========================================

const inputClass =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors disabled:cursor-not-allowed disabled:bg-slate-100";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

function FieldError({ name, message }) {
  if (!message) {
    return null;
  }

  return (
    <p
      id={`itinerary-error-${name}`}
      role="alert"
      className="mt-1.5 text-sm text-red-600"
    >
      {message}
    </p>
  );
}

// ==========================================
// COMPONENT CHÍNH
// ==========================================

export default function TourItineraryForm({
  open,
  tour,
  activity = null,
  items = [],
  destinations = [],
  defaultDay = 1,
  busy = false,
  onClose,
  onSubmit,
}) {
  const isEditing = activity !== null;

  const [formData, setFormData] = useState(() =>
    createItineraryFormData(
      activity,
      defaultDay,
      getNextSortOrder(items, defaultDay)
    )
  );

  const durationDays = Number(tour.duration_days);

  const [touched, setTouched] = useState({});

  const [showAllErrors, setShowAllErrors] =
    useState(false);

  const errors = validateItineraryForm(
    formData,
    durationDays,
    destinations
  );

  const isValid = Object.keys(errors).length === 0;

  const dayOptions = Array.from(
    { length: durationDays },
    (_, index) => index + 1
  );

  
  function getFieldError(name) {
    if (showAllErrors || touched[name]) {
      return errors[name];
    }

    return undefined;
  }

  function handleBlur(event) {
    const { name } = event.target;

    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }));
  }

  function getFieldProps(name) {
    const message = getFieldError(name);

    const borderClass = message
      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
      : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    return {
      onBlur: handleBlur,
      disabled: busy,

      className: `${inputClass} ${borderClass}`,

      "aria-invalid": Boolean(message),

      "aria-describedby": message
        ? `itinerary-error-${name}`
        : undefined,
    };
  }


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

      // Đề xuất thứ tự khi đổi ngày
      if (name === "day_number") {
        const otherItems = items.filter(
          (item) => item.id !== activity?.id
        );

        next.sort_order = String(
          getNextSortOrder(otherItems, value)
        );
      }

      return next;
    });
  }

  // ========================================
  // XỬ LÝ SUBMIT
  // ========================================

  function handleSubmit(event) {
    event.preventDefault();

    if (busy) {
      return;
    }

    setShowAllErrors(true);

    if (!isValid) {
      return;
    }

    onSubmit?.(formData);
  }

  // ========================================
  // GIAO DIỆN FORM
  // ========================================

  return (
    <FormModal
      open={open}
      title={
        isEditing
          ? "Chỉnh sửa hoạt động lịch trình"
          : "Thêm hoạt động lịch trình"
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
            Thời lượng: {tour.duration_days} ngày
            {" "}
            {tour.duration_nights} đêm
          </p>
        </div>

        {/* Ngày thực hiện và thứ tự */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="itinerary-day"
              className={labelClass}
            >
              Ngày thực hiện *
            </label>

            <select
              id="itinerary-day"
              name="day_number"
              value={formData.day_number}
              onChange={handleChange}
              required
              {...getFieldProps("day_number")}
            >
              {dayOptions.map((day) => (
                <option key={day} value={day}>
                  Ngày {day}
                </option>
              ))}
            </select>

            <FieldError
              name="day_number"
              message={getFieldError("day_number")}
            />
          </div>

          <div>
            <label
              htmlFor="itinerary-order"
              className={labelClass}
            >
              Thứ tự hoạt động *
            </label>

            <input
              id="itinerary-order"
              type="number"
              name="sort_order"
              value={formData.sort_order}
              onChange={handleChange}
              min={ITINERARY_LIMITS.MIN_SORT_ORDER}
              max={ITINERARY_LIMITS.MAX_SORT_ORDER}
              step="1"
              required
              {...getFieldProps("sort_order")}
            />

            <FieldError
              name="sort_order"
              message={getFieldError("sort_order")}
            />
          </div>
        </div>

        {/* Thời gian */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="itinerary-start"
              className={labelClass}
            >
              Giờ bắt đầu *
            </label>

            <input
              id="itinerary-start"
              type="time"
              name="start_time"
              value={formData.start_time}
              onChange={handleChange}
              required
              {...getFieldProps("start_time")}
            />

            <FieldError
              name="start_time"
              message={getFieldError("start_time")}
            />
          </div>

          <div>
            <label
              htmlFor="itinerary-end"
              className={labelClass}
            >
              Giờ kết thúc *
            </label>

            <input
              id="itinerary-end"
              type="time"
              name="end_time"
              value={formData.end_time}
              onChange={handleChange}
              required
              {...getFieldProps("end_time")}
            />

            <FieldError
              name="end_time"
              message={getFieldError("end_time")}
            />
          </div>
        </div>

        {/* Tên hoạt động */}
        <div>
          <label
            htmlFor="itinerary-title"
            className={labelClass}
          >
            Tên hoạt động *
          </label>

          <input
            id="itinerary-title"
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            minLength={
              ITINERARY_LIMITS.MIN_TITLE_LENGTH
            }
            maxLength={
              ITINERARY_LIMITS.MAX_TITLE_LENGTH
            }
            placeholder="Ví dụ: Tham quan Bàu Trắng"
            required
            {...getFieldProps("title")}
          />

          <FieldError
            name="title"
            message={getFieldError("title")}
          />
        </div>

        {/* Loại hoạt động */}
        <div>
          <label
            htmlFor="itinerary-type"
            className={labelClass}
          >
            Loại hoạt động *
          </label>

          <select
            id="itinerary-type"
            name="activity_type"
            value={formData.activity_type}
            onChange={handleChange}
            required
            {...getFieldProps("activity_type")}
          >
            {ACTIVITY_TYPE_OPTIONS.map(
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

          <FieldError
            name="activity_type"
            message={getFieldError("activity_type")}
          />
        </div>

        {/* Điểm đến */}
        <div>
          <label
            htmlFor="itinerary-destination"
            className={labelClass}
          >
            Điểm đến
          </label>

          <select
            id="itinerary-destination"
            name="destination_id"
            value={formData.destination_id}
            onChange={handleChange}
            {...getFieldProps("destination_id")}
          >
            <option value="">
              Không chọn điểm đến
            </option>

            {destinations.map((destination) => (
              <option
                key={destination.id}
                value={destination.id}
              >
                {destination.name}
              </option>
            ))}
          </select>

          <FieldError
            name="destination_id"
            message={getFieldError("destination_id")}
          />

          <p className="mt-1.5 text-xs text-slate-500">
            Chỉ lựa chọn điểm đến đã liên kết với tour.
          </p>
        </div>

        {/* Mô tả */}
        <div>
          <label
            htmlFor="itinerary-description"
            className={labelClass}
          >
            Mô tả hoạt động
          </label>

          <textarea
            id="itinerary-description"
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            maxLength={
              ITINERARY_LIMITS.MAX_DESCRIPTION_LENGTH
            }
            placeholder="Nhập nội dung chi tiết hoạt động..."
            {...getFieldProps("description")}
            className={`${getFieldProps("description").className} resize-y`}
          />

          <FieldError
            name="description"
            message={getFieldError("description")}
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {formData.description.length}/
            {ITINERARY_LIMITS.MAX_DESCRIPTION_LENGTH}
            {" ký tự"}
          </p>
        </div>

        {/* Ghi chú */}
        <p className="text-xs text-slate-500">
          Các trường có dấu (*) là bắt buộc.
        </p>

        {showAllErrors && !isValid && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            Vui lòng kiểm tra và sửa các thông tin
            không hợp lệ trước khi lưu hoạt động.
          </div>
        )}

        {/* Các nút thao tác */}
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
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
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {busy
              ? "Đang lưu..."
              : "Lưu hoạt động"}
          </button>
        </div>
      </form>
    </FormModal>
  );
}
