
import { useState } from "react";
import { Save, RotateCcw, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import tourService from "@/services/tourService";

import {
  TOUR_ROUTE_FIELDS,
  normalizeRouteText,
  validateTourRouteInfo,
} from "@/utils/tourValidation";

// Chuyển dữ liệu tour thành dữ liệu biểu mẫu
function createFormData(tour) {
  return {
    departure_location: tour.departure_location ?? "",
    pickup_point: tour.pickup_point ?? "",
    return_location: tour.return_location ?? "",
    transportation: tour.transportation ?? "",
    route_summary: tour.route_summary ?? "",
    accommodation: tour.accommodation ?? "",
  };
}

// Tạo payload chỉ chứa các trường đã thay đổi
function createUpdatePayload(formData, tour) {
  const payload = {};

  for (const field of TOUR_ROUTE_FIELDS) {
    const name = field.name;

    const newValue =
      normalizeRouteText(formData[name]) || null;

    const oldValue =
      normalizeRouteText(tour[name]) || null;

    if (newValue !== oldValue) {
      payload[name] = newValue;
    }
  }

  return payload;
}

// CSS dùng chung cho các ô nhập liệu
const inputClass =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-70";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";


// Hiển thị lỗi của từng trường nhập liệu
function FieldError({ name, message }) {
  if (!message) {
    return null;
  }

  return (
    <p
      id={`error-route-${name}`}
      className="mt-1.5 text-sm text-red-600"
      role="alert"
    >
      {message}
    </p>
  );
}


export default function TourRouteInfoTab({tour, onUpdated,}) {
  // Quản lý dữ liệu biểu mẫu
  const [formData, setFormData] = useState(
    () => createFormData(tour)
  );

// Quản lý các trường đã được tương tác
const [touched, setTouched] = useState({});

// Kiểm tra toàn bộ biểu mẫu
const [showAllErrors, setShowAllErrors] = useState(false);

// Danh sách lỗi Validation
const errors = validateTourRouteInfo(formData);

// Kiểm tra biểu mẫu có hợp lệ không
const isValid = Object.keys(errors).length === 0;

// Trạng thái đang lưu dữ liệu
const [isSaving, setIsSaving] = useState(false);


  // Lấy thông báo lỗi của từng trường
function getFieldError(name) {
  if (showAllErrors || touched[name]) {
    return errors[name];
  }

  return undefined;
}

// Xác định CSS dựa trên trạng thái lỗi
function getInputClass(name) {
  if (getFieldError(name)) {
    return `${inputClass} border-red-500 focus:border-red-500 focus:ring-red-100`;
  }

  return `${inputClass} border-slate-300 focus:border-blue-500 focus:ring-blue-100`;
}

    // Đánh dấu trường đã được tương tác
    function handleBlur(event) {
    const { name } = event.target;

    setTouched((previous) => ({
        ...previous,
        [name]: true,
    }));
    }

    // Thuộc tính dùng chung cho trường nhập liệu
    function getFieldProps(name) {
        const message = getFieldError(name);

        return {
            onBlur: handleBlur,
            disabled: isSaving,
            className: getInputClass(name),
            "aria-invalid": Boolean(message),
            "aria-describedby": message
            ? `error-route-${name}`
            : undefined,
        };
        }


  // Cập nhật dữ liệu khi Admin nhập thông tin
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Khôi phục dữ liệu ban đầu
  function handleReset() {
    if (isSaving) {
        return;
    }

    setFormData(createFormData(tour));
    setTouched({});
    setShowAllErrors(false);
    }

  // Xử lý gửi biểu mẫu
  async function handleSubmit(event) {
    event.preventDefault();

    // Không gửi thêm yêu cầu khi đang lưu
    if (isSaving) {
        return;
    }

    // Hiển thị toàn bộ lỗi Validation
    setShowAllErrors(true);

    if (!isValid) {
        toast.error(
        "Vui lòng kiểm tra lại thông tin hành trình."
        );

        return;
    }

    // Tạo dữ liệu cần cập nhật
    const payload = createUpdatePayload(formData, tour);

    // Kiểm tra có thay đổi dữ liệu hay không
    if (Object.keys(payload).length === 0) {
        toast.info("Không có thông tin nào thay đổi.");

        setShowAllErrors(false);

        return;
    }

    try {
        // Bắt đầu lưu
        setIsSaving(true);

        // Gọi API PATCH
        const response = await tourService.updateTourRoute(
        tour.id,
        payload
        );

        const updatedTour = response.data;

        // Đồng bộ dữ liệu biểu mẫu
        setFormData(createFormData(updatedTour));

        // Xóa trạng thái Validation
        setTouched({});
        setShowAllErrors(false);

        // Đồng bộ dữ liệu với component cha
        onUpdated?.(updatedTour);

        // Thông báo thành công
        toast.success(
        "Cập nhật thông tin hành trình thành công."
        );
    } catch (error) {
        const status = error.response?.status;

        let message =
        "Không thể cập nhật thông tin hành trình.";

        if (status === 401) {
        message = "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
        message = "Bạn không có quyền cập nhật tour.";
        } else if (status === 404) {
        message = "Tour du lịch không tồn tại.";
        } else if (status === 409) {
        message = "Dữ liệu đang bị xung đột. Vui lòng thử lại.";
        } else if (status === 422) {
        message = "Thông tin hành trình không hợp lệ.";
        } else if (!error.response) {
        message = "Không thể kết nối đến máy chủ.";
        }

        toast.error(message);
    } finally {
        // Kết thúc trạng thái Loading
        setIsSaving(false);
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
          Thông tin hành trình
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Quản lý nơi khởi hành, điểm đón khách,
          phương tiện di chuyển, tuyến hành trình
          và nơi lưu trú của tour.
        </p>
      </div>

      {/* Nơi khởi hành và điểm đón khách */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="route-departure"
            className={labelClass}
          >
            Nơi khởi hành
          </label>

          <input
            id="route-departure"
            name="departure_location"
            type="text"
            value={formData.departure_location}
            onChange={handleChange}
            maxLength={150}
            placeholder="Ví dụ: TP. Hồ Chí Minh"
            {...getFieldProps("departure_location")}
            />

            <FieldError
            name="departure_location"
            message={getFieldError("departure_location")}
            />
        </div>

        <div>
          <label
            htmlFor="route-pickup"
            className={labelClass}
          >
            Điểm đón khách
          </label>

          <input
            id="route-pickup"
            name="pickup_point"
            type="text"
            value={formData.pickup_point}
            onChange={handleChange}
            maxLength={255}
            placeholder="Ví dụ: Văn phòng VietTour"
            {...getFieldProps("pickup_point")}
            />

            <FieldError
            name="pickup_point"
            message={getFieldError("pickup_point")}
            />
        </div>
      </div>

      {/* Nơi kết thúc và phương tiện */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="route-return"
            className={labelClass}
          >
            Nơi kết thúc
          </label>

          <input
            id="route-return"
            name="return_location"
            type="text"
            value={formData.return_location}
            onChange={handleChange}
            maxLength={150}
            placeholder="Ví dụ: TP. Hồ Chí Minh"
            {...getFieldProps("return_location")}
            />

            <FieldError
            name="return_location"
            message={getFieldError("return_location")}
            />
        </div>

        <div>
          <label
            htmlFor="route-transportation"
            className={labelClass}
          >
            Phương tiện di chuyển
          </label>

          <input
            id="route-transportation"
            name="transportation"
            type="text"
            value={formData.transportation}
            onChange={handleChange}
            maxLength={150}
            placeholder="Ví dụ: Xe du lịch 29 chỗ"
            {...getFieldProps("transportation")}
            />

            <FieldError
            name="transportation"
            message={getFieldError("transportation")}
            />
        </div>
      </div>

      {/* Tuyến hành trình */}
      <div>
        <label
          htmlFor="route-summary"
          className={labelClass}
        >
          Tuyến hành trình
        </label>

        <textarea
            id="route-summary"
            name="route_summary"
            value={formData.route_summary}
            onChange={handleChange}
            rows={3}
            maxLength={500}
            placeholder="Ví dụ: TP.HCM - Phan Thiết - Mũi Né - TP.HCM"
            {...getFieldProps("route_summary")}
            className={`${getInputClass("route_summary")} resize-y`}
            />

            <FieldError
            name="route_summary"
            message={getFieldError("route_summary")}
            />

            <p className="mt-1 text-right text-xs text-slate-400">
            {formData.route_summary.length}/500 ký tự
            </p>
      </div>

      {/* Nơi lưu trú */}
      <div>
        <label
          htmlFor="route-accommodation"
          className={labelClass}
        >
          Nơi lưu trú
        </label>

        <textarea
            id="route-accommodation"
            name="accommodation"
            value={formData.accommodation}
            onChange={handleChange}
            rows={3}
            maxLength={500}
            placeholder="Ví dụ: Resort 3 sao tại Mũi Né"
            {...getFieldProps("accommodation")}
            className={`${getInputClass("accommodation")} resize-y`}
            />

            <FieldError
            name="accommodation"
            message={getFieldError("accommodation")}
            />

            <p className="mt-1 text-right text-xs text-slate-400">
            {formData.accommodation.length}/500 ký tự
            </p>
      </div>

      {/* Thông tin hướng dẫn */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
        Các thông tin hành trình không bắt buộc.
        Bạn có thể bổ sung hoặc cập nhật khi cần thiết.
      </div>

      {/* Thông báo dữ liệu không hợp lệ */}
    {showAllErrors && !isValid && (
    <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
    >
        Vui lòng kiểm tra và sửa các thông tin hành trình chưa hợp lệ.
    </div>
    )}


      {/* Các nút thao tác */}
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
        <button
            type="button"
            onClick={handleReset}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
            <RotateCcw size={17} />
            Khôi phục
        </button>

        <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
            {isSaving ? (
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
