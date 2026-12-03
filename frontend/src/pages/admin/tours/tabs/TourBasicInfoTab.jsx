
import { useState } from "react";
import { Save, RotateCcw, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import tourService from "@/services/tourService";
import { validateTourBasicInfo } from "@/utils/tourValidation";

// Chuyển dữ liệu tour thành dữ liệu biểu mẫu
function createFormData(tour) {
  return {
    title: tour.title ?? "",
    description: tour.description ?? "",
    duration_days: String(tour.duration_days ?? 1),
    duration_nights: String(tour.duration_nights ?? 0),
    base_price: String(tour.base_price ?? ""),
    image_url: tour.image_url ?? "",
    status: tour.status ?? "active",
  };
}


// Chuẩn hóa dữ liệu trước khi gửi API cập nhật tour
function createUpdatePayload(formData) {
  return {
    title: formData.title.trim(),

    description:
      formData.description.trim() || null,

    duration_days:
      Number(formData.duration_days),

    duration_nights:
      Number(formData.duration_nights),

    base_price:
      formData.base_price.trim(),

    image_url:
      formData.image_url.trim() || null,

    status: formData.status,
  };
}


// CSS dùng chung cho các ô nhập liệu
const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";


// Hiển thị thông báo lỗi của từng trường
function FieldError({ name, message }) {
  if (!message) {
    return null;
  }

  return (
    <p
      id={`error-${name}`}
      className="mt-1.5 text-sm text-red-600"
      role="alert"
    >
      {message}
    </p>
  );
}  


export default function TourBasicInfoTab({tour, onUpdated,}) {
  // Dữ liệu biểu mẫu
  const [formData, setFormData] = useState(
    () => createFormData(tour)
  );

  // Quản lý các trường đã được tương tác
  const [touched, setTouched] = useState({});

  // Quản lý trạng thái kiểm tra toàn bộ biểu mẫu
  const [showAllErrors, setShowAllErrors] = useState(false);

  // Trạng thái đang lưu dữ liệu
  const [saving, setSaving] = useState(false);

  // Thông báo lỗi từ API
  const [saveError, setSaveError] = useState("");

  // Kiểm tra dữ liệu hiện tại
  const errors = validateTourBasicInfo(formData);

  // Kiểm tra biểu mẫu có hợp lệ hay không
  const isValid = Object.keys(errors).length === 0;

  // Lấy lỗi cần hiển thị của từng trường
  function getFieldError(name) {
    if (showAllErrors || touched[name]) {
      return errors[name];
    }

    return undefined;
  }

  // CSS của trường nhập liệu
  function getInputClass(name) {
    if (getFieldError(name)) {
      return `${inputClass} border-red-500 focus:border-red-500 focus:ring-red-100`;
    }

    return inputClass;
  }

  // Thuộc tính hỗ trợ hiển thị và truy cập lỗi
  function getFieldProps(name) {
    const message = getFieldError(name);

    return {
      onBlur: handleBlur,
      disabled: saving,
      className: `${getInputClass(name)} disabled:cursor-not-allowed disabled:bg-slate-100`,
      "aria-invalid": Boolean(message),
      "aria-describedby": message
        ? `error-${name}`
        : undefined,
    };
  }

  // Cập nhật dữ liệu khi người dùng nhập
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSaveError("");
  }

  // Đánh dấu trường đã được tương tác
  function handleBlur(event) {
    const { name } = event.target;

    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }));
  }

  // Khôi phục thông tin ban đầu
  function handleReset() {
    if (saving) {
      return;
    }

    setFormData(createFormData(tour));
    setTouched({});
    setShowAllErrors(false);
    setSaveError("");
  }


  // Lưu thông tin cơ bản của tour
  async function handleSubmit(event) {
    event.preventDefault();

    // Ngăn gửi yêu cầu khi đang lưu
    if (saving) {
      return;
    }

    setShowAllErrors(true);
    setSaveError("");

    // Kiểm tra dữ liệu trước khi gọi API
    if (!isValid) {
      toast.error("Vui lòng kiểm tra lại thông tin tour.");
      return;
    }

    setSaving(true);

    try {
      // Chuẩn hóa dữ liệu
      const payload = createUpdatePayload(formData);

      // Gọi API cập nhật tour
      const response = await tourService.updateTour(
        tour.id,
        payload
      );

      // Lấy dữ liệu mới nhất từ Backend
      const updatedTour = response.data;

      // Cập nhật lại biểu mẫu
      setFormData(createFormData(updatedTour));

      // Xóa trạng thái Validation
      setTouched({});
      setShowAllErrors(false);

      // Đồng bộ dữ liệu với component cha
      onUpdated(updatedTour);

      // Thông báo thành công
      toast.success("Cập nhật thông tin tour thành công.");
    } catch (error) {
      const status = error.response?.status;

      let message =
        "Không thể cập nhật thông tin tour. Vui lòng thử lại.";

      if (status === 401) {
        message = "Phiên đăng nhập đã hết hạn.";
      } else if (status === 403) {
        message = "Bạn không có quyền cập nhật tour.";
      } else if (status === 404) {
        message = "Tour du lịch không tồn tại.";
      } else if (status === 409) {
        message =
          "Thời lượng tour không phù hợp với lịch trình hiện có.";
      } else if (status === 422) {
        message =
          "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại thông tin.";
      } else if (!error.response) {
        message =
          "Không nhận được phản hồi từ máy chủ. Hãy kiểm tra lại dữ liệu trước khi thử lưu.";
      }

      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Tiêu đề biểu mẫu */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Thông tin cơ bản
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Cập nhật thông tin giới thiệu, thời lượng,
          giá và trạng thái của tour du lịch.
        </p>
      </div>

      {/* Tên tour */}
      <div>
        <label
          htmlFor="tour-title"
          className={labelClass}
        >
          Tên tour <span className="text-red-500">*</span>
        </label>

        <input
          id="tour-title"
          name="title"
          type="text"
          value={formData.title}
          onChange={handleChange}
          required
          minLength={3}
          maxLength={255}
          placeholder="Nhập tên tour du lịch"
          {...getFieldProps("title")}
        />

        <FieldError
          name="title"
          message={getFieldError("title")}
        />
      </div>

      {/* Mô tả tour */}
      <div>
        <label
          htmlFor="tour-description"
          className={labelClass}
        >
          Mô tả tour
        </label>

        <textarea
          id="tour-description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={5}
          maxLength={10000}
          placeholder="Nhập nội dung giới thiệu tour"
          {...getFieldProps("description")}
          className={`${getInputClass("description")} resize-y disabled:cursor-not-allowed disabled:bg-slate-100`}
        />

        <FieldError
          name="description"
          message={getFieldError("description")}
        />

        <p className="mt-1 text-right text-xs text-slate-400">
          {formData.description.length}/10000 ký tự
        </p>
      </div>

      {/* Thời lượng tour */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="tour-days"
            className={labelClass}
          >
            Số ngày <span className="text-red-500">*</span>
          </label>

          <input
            id="tour-days"
            name="duration_days"
            type="number"
            value={formData.duration_days}
            onChange={handleChange}
            required
            min={1}
            max={365}
            step={1}
            {...getFieldProps("duration_days")}
          />

          <FieldError
            name="duration_days"
            message={getFieldError("duration_days")}
          />
        </div>

        <div>
          <label
            htmlFor="tour-nights"
            className={labelClass}
          >
            Số đêm <span className="text-red-500">*</span>
          </label>

          <input
            id="tour-nights"
            name="duration_nights"
            type="number"
            value={formData.duration_nights}
            onChange={handleChange}
            required
            min={0}
            max={364}
            step={1}
            {...getFieldProps("duration_nights")}
          />

          <FieldError
            name="duration_nights"
            message={getFieldError("duration_nights")}
          />
        </div>
      </div>

      {/* Giá và trạng thái */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="tour-price"
            className={labelClass}
          >
            Giá tour (VNĐ/khách)
            <span className="text-red-500"> *</span>
          </label>

          <input
            id="tour-price"
            name="base_price"
            type="number"
            value={formData.base_price}
            onChange={handleChange}
            required
            min={0.01}
            max={9999999999.99}
            step={0.01}
            placeholder="Nhập giá tour"
            {...getFieldProps("base_price")}
          />

          <FieldError
            name="base_price"
            message={getFieldError("base_price")}
          />
        </div>

        <div>
          <label
            htmlFor="tour-status"
            className={labelClass}
          >
            Trạng thái
          </label>

          <select
            id="tour-status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
            {...getFieldProps("status")}
          >
            <option value="active">
              Hoạt động
            </option>

            <option value="inactive">
              Ngừng hoạt động
            </option>
          </select>

          <FieldError
            name="status"
            message={getFieldError("status")}
          />
        </div>
      </div>

      {/* Đường dẫn hình ảnh */}
      <div>
        <label
          htmlFor="tour-image"
          className={labelClass}
        >
          Đường dẫn hình ảnh
        </label>

        <input
          id="tour-image"
          name="image_url"
          type="url"
          value={formData.image_url}
          onChange={handleChange}
          maxLength={500}
          placeholder="https://example.com/image.jpg"
          {...getFieldProps("image_url")}
        />

        <FieldError
          name="image_url"
          message={getFieldError("image_url")}
        />

        <p className="mt-2 text-xs text-slate-500">
          Nhập đường dẫn hình ảnh đại diện của tour.
        </p>
      </div>

      {showAllErrors && !isValid && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          Vui lòng kiểm tra và sửa các thông tin chưa hợp lệ.
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {saveError}
        </div>
      )}


      {/* Các nút thao tác */}
      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RotateCcw size={17} />
          Khôi phục
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <>
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
              Đang lưu...
            </>
          ) : (
            <>
              <Save size={17} />
              Lưu thay đổi
            </>
          )}
        </button>
      </div>
    </form>
  );
}
