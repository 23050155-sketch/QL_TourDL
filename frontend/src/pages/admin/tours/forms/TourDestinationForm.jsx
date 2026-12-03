import { useState } from "react";

import {
  Plus,
  Save,
  LoaderCircle,
} from "lucide-react";

import FormModal from "@/components/admin/FormModal";

import {
  MAX_VISIT_ORDER,
  validateTourDestinationForm,
} from "@/utils/tourDestinationValidation";

// ==========================================
// CẤU HÌNH GIAO DIỆN
// ==========================================

const inputClass =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors disabled:cursor-not-allowed disabled:bg-slate-100";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

function FieldError({ name, message }) {
  if (!message) return null;

  return (
    <p
      id={`destination-error-${name}`}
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

export default function TourDestinationForm({
  open,
  tour,
  items = [],
  availableDestinations = [],
  editingItem = null,
  nextVisitOrder = 1,
  busy = false,
  onClose,
  onSubmit,
}) {
  const isEditing = editingItem !== null;

  const [formData, setFormData] = useState(() => ({
    destination_id: String(
      editingItem?.destination_id ?? ""
    ),

    visit_order: String(
      editingItem?.visit_order ??
      nextVisitOrder ??
      ""
    ),
  }));

  const [touched, setTouched] = useState({});

  const [showAllErrors, setShowAllErrors] =
    useState(false);

  const errors = validateTourDestinationForm(
    formData,
    items,
    availableDestinations,
    editingItem
  );

  const isValid = Object.keys(errors).length === 0;

  const noAvailableDestinations =
    !isEditing && availableDestinations.length === 0;

  // ========================================
  // XỬ LÝ VALIDATION
  // ========================================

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
        ? `destination-error-${name}`
        : undefined,
    };
  }

  // ========================================
  // XỬ LÝ THAY ĐỔI DỮ LIỆU
  // ========================================

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // ========================================
  // XỬ LÝ SUBMIT
  // ========================================

  function handleSubmit(event) {
    event.preventDefault();

    if (busy || noAvailableDestinations) {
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
          ? "Cập nhật thứ tự tham quan"
          : "Thêm điểm đến vào tour"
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
            Đã liên kết {items.length} điểm đến
          </p>
        </div>

        {/* Điểm đến */}
        <div>
          <label
            htmlFor="tour-destination-id"
            className={labelClass}
          >
            Điểm đến *
          </label>

          {isEditing ? (
            <div
              id="tour-destination-id"
              className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-700"
            >
              {editingItem.name}
              {" - "}
              {editingItem.province || "Chưa cập nhật"}
            </div>
          ) : (
            <>
              <select
                id="tour-destination-id"
                name="destination_id"
                value={formData.destination_id}
                onChange={handleChange}
                required
                {...getFieldProps("destination_id")}
                disabled={busy || noAvailableDestinations}
              >
                <option value="">
                  -- Chọn điểm đến --
                </option>

                {availableDestinations.map(
                  (destination) => (
                    <option
                      key={destination.id}
                      value={destination.id}
                    >
                      {destination.name}
                      {" - "}
                      {destination.province ||
                        "Chưa cập nhật"}
                    </option>
                  )
                )}
              </select>

              <FieldError
                name="destination_id"
                message={getFieldError("destination_id")}
              />

              <p className="mt-1.5 text-xs text-slate-500">
                Chỉ hiển thị các điểm đến chưa được
                liên kết với tour này.
              </p>
            </>
          )}
        </div>

        {/* Không còn điểm đến để thêm */}
        {noAvailableDestinations && (
          <div
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700"
          >
            Không còn điểm đến khả dụng để thêm vào tour.
          </div>
        )}

        {/* Thứ tự tham quan */}
        <div>
          <label
            htmlFor="tour-destination-order"
            className={labelClass}
          >
            Thứ tự tham quan *
          </label>

          <input
            id="tour-destination-order"
            type="number"
            name="visit_order"
            value={formData.visit_order}
            onChange={handleChange}
            min={1}
            max={MAX_VISIT_ORDER}
            step={1}
            required
            {...getFieldProps("visit_order")}
          />

          <FieldError
            name="visit_order"
            message={getFieldError("visit_order")}
          />

          <p className="mt-1.5 text-xs text-slate-500">
            Thứ tự phải là số nguyên dương và không
            được trùng trong cùng tour.
          </p>
        </div>

        <p className="text-xs text-slate-500">
          Các trường có dấu (*) là bắt buộc.
        </p>

        {/* Thông báo validation */}
        {showAllErrors && !isValid && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            Vui lòng kiểm tra và sửa các thông tin
            không hợp lệ trước khi lưu.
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
            disabled={busy || noAvailableDestinations}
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
                : "Thêm điểm đến"}
          </button>
        </div>
      </form>
    </FormModal>
  );
}