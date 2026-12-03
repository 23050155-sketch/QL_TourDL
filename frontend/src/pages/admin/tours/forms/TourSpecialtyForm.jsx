
import { useState } from "react";

import {
  Plus,
  Save,
  LoaderCircle,
} from "lucide-react";

import FormModal from "@/components/admin/FormModal";

import {
  SPECIALTY_CATEGORY_OPTIONS,
  MAX_SPECIALTY_SORT_ORDER,
} from "@/constants/specialtyConstants";

import {
  createSpecialtyFormData,
} from "@/utils/specialtyUtils";

import {
  validateSpecialtyForm,
} from "@/utils/specialtyValidation";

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

export default function TourSpecialtyForm({
  open,
  tour,
  items = [],
  editingItem = null,
  nextSortOrder = 1,
  busy = false,
  onClose,
  onSubmit,
}) {
  const isEditing = editingItem !== null;

  const [formData, setFormData] = useState(() =>
    createSpecialtyFormData(
      editingItem,
      nextSortOrder
    )
  );

    // Quản lý các trường đã tương tác
    const [touched, setTouched] = useState({});

    // Hiển thị toàn bộ lỗi khi submit
    const [showAllErrors, setShowAllErrors] =
    useState(false);

    // Kiểm tra dữ liệu hiện tại
    const errors = validateSpecialtyForm(
    formData,
    items,
    editingItem?.id ?? null
    );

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


    // Đánh dấu trường đã được tương tác
    function handleBlur(event) {
        const { name } = event.target;

        setTouched((previous) => ({
            ...previous,
            [name]: true,
        }));
        }

        // Lấy lỗi cần hiển thị
        function getFieldError(name) {
        if (!showAllErrors && !touched[name]) {
            return null;
        }

        return errors[name] ?? null;
        }

        // Cấu hình thuộc tính cho trường nhập liệu
        function getFieldProps(name) {
        const error = getFieldError(name);

        return {
            onBlur: handleBlur,

            "aria-invalid": Boolean(error),

            "aria-describedby": error
            ? `specialty-${name}-error`
            : undefined,

            className: error
            ? inputClass.replace(
                "border-slate-300",
                "border-red-500"
                ).replace(
                "focus:border-blue-500 focus:ring-blue-100",
                "focus:border-red-500 focus:ring-red-100"
                )
            : inputClass,
        };
        }

        // Hiển thị thông báo lỗi
        function renderFieldError(name) {
        const error = getFieldError(name);

        if (!error) return null;

        return (
            <p
            id={`specialty-${name}-error`}
            className="mt-1.5 text-xs text-red-600"
            >
            {error}
            </p>
        );
        }


  // ========================================
  // XỬ LÝ SUBMIT
  // ========================================

  function handleSubmit(event) {
    event.preventDefault();

    if (busy) return;

    // Hiển thị toàn bộ lỗi
    setShowAllErrors(true);

    // Không submit nếu dữ liệu không hợp lệ
    if (Object.keys(errors).length > 0) {
        return;
    }

    // Chuyển dữ liệu hợp lệ lên component cha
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
          ? "Chỉnh sửa đặc sản"
          : "Thêm đặc sản"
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
            Hiện có {items.length} đặc sản
          </p>
        </div>

        {/* Tên đặc sản */}
        <div>
          <label
            htmlFor="specialty-name"
            className={labelClass}
          >
            Tên đặc sản *
          </label>

          <input
            id="specialty-name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Nhập tên đặc sản"
            maxLength={150}
            required
            disabled={busy}
            {...getFieldProps("name")}
            />

            {renderFieldError("name")}
        </div>

        {/* Tỉnh / Thành phố */}
        <div>
          <label
            htmlFor="specialty-province"
            className={labelClass}
          >
            Tỉnh / Thành phố *
          </label>

          <input
            id="specialty-province"
            type="text"
            name="province"
            value={formData.province}
            onChange={handleChange}
            placeholder="Nhập tỉnh hoặc thành phố"
            maxLength={150}
            required
            disabled={busy}
            {...getFieldProps("province")}
            />

            {renderFieldError("province")}
        </div>

        {/* Loại đặc sản và thứ tự */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {/* Loại đặc sản */}
          <div>
            <label
              htmlFor="specialty-category"
              className={labelClass}
            >
              Loại đặc sản *
            </label>

            <select
                id="specialty-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                disabled={busy}
                {...getFieldProps("category")}
                >
                {SPECIALTY_CATEGORY_OPTIONS.map(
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

                {renderFieldError("category")}
          </div>

          {/* Thứ tự hiển thị */}
          <div>
            <label
              htmlFor="specialty-sort-order"
              className={labelClass}
            >
              Thứ tự hiển thị *
            </label>

            <input
                id="specialty-sort-order"
                type="number"
                name="sort_order"
                value={formData.sort_order}
                onChange={handleChange}
                min={1}
                max={MAX_SPECIALTY_SORT_ORDER}
                step={1}
                required
                disabled={busy}
                {...getFieldProps("sort_order")}
                />

                {renderFieldError("sort_order")}
          </div>
        </div>

        {/* URL hình ảnh */}
        <div>
          <label
            htmlFor="specialty-image-url"
            className={labelClass}
          >
            URL hình ảnh
          </label>

          <input
            id="specialty-image-url"
            type="url"
            name="image_url"
            value={formData.image_url}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            maxLength={500}
            disabled={busy}
            {...getFieldProps("image_url")}
            />

            {renderFieldError("image_url")}

          <p className="mt-1.5 text-xs text-slate-500">
            Có thể để trống nếu chưa có hình ảnh.
          </p>
        </div>

        {/* Mô tả */}
        <div>
          <label
            htmlFor="specialty-description"
            className={labelClass}
          >
            Mô tả đặc sản
          </label>

          <textarea
            id="specialty-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Nhập mô tả về đặc sản địa phương..."
            rows={4}
            maxLength={10000}
            disabled={busy}
            {...getFieldProps("description")}
            className={`${getFieldProps("description").className} resize-y`}
            />

            {renderFieldError("description")}
        </div>

        <p className="text-xs text-slate-500">
          Các trường có dấu (*) là bắt buộc.
        </p>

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
            ) : isEditing ? (
              <Save size={17} />
            ) : (
              <Plus size={17} />
            )}

            {busy
              ? "Đang lưu..."
              : isEditing
                ? "Lưu thay đổi"
                : "Thêm đặc sản"}
          </button>
        </div>
      </form>
    </FormModal>
  );
}
