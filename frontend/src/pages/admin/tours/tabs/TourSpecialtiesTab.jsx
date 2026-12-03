
import { useEffect, useRef, useState } from "react";

import {
  ShoppingBag,
  MapPin,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  SPECIALTY_CATEGORIES,
  getSpecialtyCategory,
} from "@/constants/specialtyConstants";

import tourContentService from "@/services/tourContentService";
import { toast } from "sonner";

import {
  getNextSpecialtySortOrder,
  createSpecialtyPayload,
} from "@/utils/specialtyUtils";

import TourSpecialtyForm from "../forms/TourSpecialtyForm";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorState";

// ==========================================
// SẮP XẾP DANH SÁCH ĐẶC SẢN
// ==========================================

function sortSpecialties(items) {
  return [...items].sort((a, b) => {
    const orderDifference =
      Number(a.sort_order) - Number(b.sort_order);

    if (orderDifference !== 0) {
      return orderDifference;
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
// COMPONENT HÌNH ẢNH ĐẶC SẢN
// ==========================================

function SpecialtyImage({ item }) {
  const [failedUrl, setFailedUrl] = useState(null);

  const config = getSpecialtyCategory(item.category);
  const Icon = config.icon;

  const showImage =
    Boolean(item.image_url) &&
    failedUrl !== item.image_url;

  return (
    <div
      className={`flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg sm:h-28 sm:w-28 ${config.imageStyle}`}
    >
      {showImage ? (
        <img
          src={item.image_url}
          alt={item.name}
          loading="lazy"
          onError={() => setFailedUrl(item.image_url)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Icon size={36} />
      )}
    </div>
  );
}

// ==========================================
// COMPONENT HIỂN THỊ MỘT ĐẶC SẢN
// ==========================================

function SpecialtyItem({item, onEdit, onDelete, busy = false,}) {
  const config = getSpecialtyCategory(item.category);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-200">
      <div className="flex flex-wrap items-start gap-4">

        <SpecialtyImage item={item} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words font-semibold text-slate-800">
              {item.name}
            </h3>

            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${config.badgeStyle}`}
            >
              {config.label}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} />
              {item.province}
            </span>

            <span>ID: {item.id}</span>

            <span>
              Thứ tự: {item.sort_order}
            </span>
          </div>

          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
            {item.description || "Chưa có mô tả."}
          </p>
        </div>

        {/* Các nút thao tác đặc sản */}
        <div className="flex shrink-0 gap-2">
            <button
                type="button"
                onClick={() => onEdit(item)}
                disabled={busy}
                aria-label={`Chỉnh sửa ${item.name}`}
                title="Chỉnh sửa đặc sản"
                className="rounded-lg border border-slate-200 p-2 text-blue-600 transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Pencil size={17} />
            </button>

            <button
                type="button"
                onClick={() => onDelete(item)}
                disabled={busy}
                aria-label={`Xóa ${item.name}`}
                title="Xóa đặc sản"
                className="rounded-lg border border-slate-200 p-2 text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Trash2 size={17} />
            </button>
        </div>

      </div>
    </article>
  );
}

// ==========================================
// COMPONENT CHÍNH
// ==========================================

export default function TourSpecialtiesTab({ tour }) {
  const tourId = tour.id;

  const [result, setResult] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  const [activeCategory, setActiveCategory] =
    useState("all");
  
  // Quản lý trạng thái form thêm và chỉnh sửa
  const [formState, setFormState] = useState(null);

  // Quản lý đặc sản đang được chọn để xóa
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Quản lý trạng thái lưu đặc sản
  const [saving, setSaving] = useState(false);

  // Ngăn gửi yêu cầu lưu nhiều lần
  const savingRef = useRef(false);

  // ========================================
  // LẤY DỮ LIỆU TỪ BACKEND
  // ========================================

  useEffect(() => {
    let cancelled = false;

    async function fetchSpecialties() {
      try {
        const response =
          await tourContentService.getAdminSpecialties(
            tourId
          );

        if (!Array.isArray(response.data)) {
          throw new Error("Invalid specialty response.");
        }

        if (!cancelled) {
          setResult({
            tourId,
            reloadKey,
            data: sortSpecialties(response.data),
            error: null,
          });
        }
      } catch (error) {
        if (cancelled) return;

        const status = error.response?.status;

        let message =
          "Không thể tải danh sách đặc sản.";

        if (status === 401) {
          message = "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
          message =
            "Bạn không có quyền quản lý đặc sản.";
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

    fetchSpecialties();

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

  // Đề xuất thứ tự cho đặc sản mới
  const nextSortOrder =
    getNextSpecialtySortOrder(items);

  // ========================================
  // THỐNG KÊ ĐẶC SẢN
  // ========================================

  const counts = {
    all: items.length,

    food: items.filter(
      (item) => item.category === "food"
    ).length,

    drink: items.filter(
      (item) => item.category === "drink"
    ).length,

    souvenir: items.filter(
      (item) => item.category === "souvenir"
    ).length,
  };

  const categories = [
    {
      value: "all",
      label: "Tất cả",
    },

    ...Object.entries(SPECIALTY_CATEGORIES).map(
      ([value, config]) => ({
        value,
        label: config.label,
      })
    ),
  ];

  // ========================================
  // LỌC DANH SÁCH
  // ========================================

  const filteredItems =
    activeCategory === "all"
      ? items
      : items.filter(
          (item) => item.category === activeCategory
        );

  function handleRetry() {
    setReloadKey((previous) => previous + 1);
  }

    // ========================================
    // QUẢN LÝ FORM ĐẶC SẢN
    // ========================================

    // Mở form thêm đặc sản
    function handleOpenCreate() {
    setFormState({
        mode: "create",
        editingItem: null,
    });
    }

    // Mở form chỉnh sửa đặc sản
    function handleOpenEdit(item) {
    setFormState({
        mode: "edit",
        editingItem: item,
    });
    }

    // Đóng form
    function handleCloseForm() {
        if (savingRef.current) return;

        setFormState(null);
    }

    
    // Xử lý thêm và cập nhật đặc sản
    async function handleFormSubmit(formData) {
        if (!formState || savingRef.current) {
            return;
        }

        // Xác định chế độ của biểu mẫu
        const isEdit = formState.mode === "edit";

        // Lấy ID đặc sản đang chỉnh sửa
        const itemId = formState.editingItem?.id;

        // Kiểm tra ID khi cập nhật
        if (isEdit && itemId == null) {
            toast.error(
                "Không xác định được đặc sản cần cập nhật."
            );
            return;
        }

        // Ngăn gửi yêu cầu nhiều lần
        savingRef.current = true;
        setSaving(true);

        try {
            // Chuẩn hóa dữ liệu trước khi gửi backend
            const payload = createSpecialtyPayload(formData);

            if (isEdit) {
                // Cập nhật đặc sản hiện có
                await tourContentService.updateSpecialty(
                    tourId,
                    itemId,
                    payload
                );
            } else {
                // Thêm đặc sản mới
                await tourContentService.createSpecialty(
                    tourId,
                    payload
                );
            }

            // Đóng biểu mẫu
            setFormState(null);

            // Chuyển về danh mục tất cả
            setActiveCategory("all");

            // Tải lại danh sách đặc sản
            setReloadKey((previous) => previous + 1);

            // Thông báo theo chế độ thao tác
            toast.success(
                isEdit
                    ? "Cập nhật đặc sản thành công."
                    : "Thêm đặc sản thành công."
            );

        } catch (error) {
            const status = error.response?.status;

            let message = isEdit
                ? "Không thể cập nhật đặc sản."
                : "Không thể thêm đặc sản.";

            if (status === 400) {
                message = "Thông tin đặc sản không hợp lệ.";

            } else if (status === 401) {
                message = "Phiên đăng nhập đã hết hạn.";

            } else if (status === 403) {
                message = isEdit
                    ? "Bạn không có quyền cập nhật đặc sản."
                    : "Bạn không có quyền thêm đặc sản.";

            } else if (status === 404) {
                message = isEdit
                    ? "Tour hoặc đặc sản không tồn tại."
                    : "Tour du lịch không tồn tại.";

            } else if (status === 409) {
                message =
                    "Đặc sản đã tồn tại hoặc dữ liệu bị xung đột.";

            } else if (status === 422) {
                message =
                    "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.";

            } else if (!error.response || status >= 500) {
                message =
                    "Chưa xác nhận được kết quả lưu. Hãy kiểm tra lại danh sách trước khi thử lại.";

                // Tải lại dữ liệu để xác nhận kết quả
                setFormState(null);
                setActiveCategory("all");
                setReloadKey((previous) => previous + 1);
            }

            toast.error(message);

        } finally {
            // Khôi phục trạng thái sau khi xử lý
            savingRef.current = false;
            setSaving(false);
        }
    }


    // ========================================
    // QUẢN LÝ XÓA ĐẶC SẢN
    // ========================================

    // Mở hộp thoại xác nhận xóa
    function handleOpenDelete(item) {
    if (savingRef.current || formState) {
        return;
    }

    if (item?.id == null) {
        toast.error(
        "Không xác định được đặc sản cần xóa."
        );
        return;
    }

    setDeleteTarget(item);
    }

    // Hủy thao tác xóa
    function handleCancelDelete() {
    if (savingRef.current) {
        return;
    }

    setDeleteTarget(null);
    }

    // Xác nhận xóa đặc sản
    async function handleConfirmDelete() {
    if (!deleteTarget || savingRef.current) {
        return;
    }

    const itemId = deleteTarget.id;

    if (itemId == null) {
        toast.error(
        "Không xác định được đặc sản cần xóa."
        );
        return;
    }

    // Ngăn gửi yêu cầu nhiều lần
    savingRef.current = true;
    setSaving(true);

    try {
        // Gọi API xóa đặc sản
        await tourContentService.deleteSpecialty(
        tourId,
        itemId
        );

        // Đóng hộp thoại xác nhận
        setDeleteTarget(null);

        // Chuyển về danh mục tất cả
        setActiveCategory("all");

        // Tải lại danh sách đặc sản
        setReloadKey((previous) => previous + 1);

        // Thông báo thành công
        toast.success("Xóa đặc sản thành công.");

    } catch (error) {
        const status = error.response?.status;

        let message = "Không thể xóa đặc sản.";

        if (status === 400) {
        message = "Yêu cầu xóa đặc sản không hợp lệ.";

        } else if (status === 401) {
        message = "Phiên đăng nhập đã hết hạn.";

        } else if (status === 403) {
        message = "Bạn không có quyền xóa đặc sản.";

        } else if (status === 404) {
        message = "Tour hoặc đặc sản không còn tồn tại.";

        // Đồng bộ lại danh sách hiện tại
        setDeleteTarget(null);
        setActiveCategory("all");
        setReloadKey((previous) => previous + 1);

        } else if (status === 409) {
        message = "Không thể xóa do dữ liệu bị xung đột.";

        } else if (status === 422) {
        message = "Thông tin yêu cầu xóa không hợp lệ.";

        } else if (!error.response || status >= 500) {
        message =
            "Chưa xác nhận được kết quả xóa. Hãy kiểm tra lại danh sách trước khi thử lại.";

        // Kiểm tra lại dữ liệu từ backend
        setDeleteTarget(null);
        setActiveCategory("all");
        setReloadKey((previous) => previous + 1);
        }

        toast.error(message);

    } finally {
        // Khôi phục trạng thái thao tác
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
            Ẩm thực và đặc sản
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý các đặc sản địa phương trong tour.
          </p>
        </div>

        <button
            type="button"
            onClick={handleOpenCreate}
            disabled={loading || Boolean(error) || saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
            <Plus size={18} />
            Thêm đặc sản
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <LoadingSpinner message="Đang tải danh sách đặc sản..." />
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
              label="Tổng đặc sản"
              value={counts.all}
              icon={ShoppingBag}
              iconStyle="bg-blue-100 text-blue-600"
            />

            {Object.entries(SPECIALTY_CATEGORIES).map(
              ([value, config]) => (
                <SummaryCard
                  key={value}
                  label={config.label}
                  value={counts[value]}
                  icon={config.icon}
                  iconStyle={config.iconStyle}
                />
              )
            )}
          </div>

          {/* Bộ lọc */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const isActive =
                activeCategory === category.value;

              return (
                <button
                  key={category.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() =>
                    setActiveCategory(category.value)
                  }
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {category.label}
                  {" "}
                  ({counts[category.value]})
                </button>
              );
            })}
          </div>

          {/* Danh sách trống */}
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
              <ShoppingBag
                size={42}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-4 font-semibold text-slate-700">
                {items.length === 0
                  ? "Tour chưa có đặc sản"
                  : "Không có đặc sản thuộc danh mục này"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {items.length === 0
                  ? "Danh sách đặc sản sẽ xuất hiện tại đây."
                  : "Hãy lựa chọn danh mục khác để xem đặc sản."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <SpecialtyItem
                    key={item.id}
                    item={item}
                    onEdit={handleOpenEdit}
                    onDelete={handleOpenDelete}
                    busy={saving}
                />
                ))}
                        </div>
          )}
        </>
      )}

        {/* Form thêm và chỉnh sửa đặc sản */}
        {formState && (
            <TourSpecialtyForm
                open={true}
                tour={tour}
                items={items}
                editingItem={formState.editingItem}
                nextSortOrder={nextSortOrder}
                busy={saving}
                onClose={handleCloseForm}
                onSubmit={handleFormSubmit}
            />
        )}


        {/* Hộp thoại xác nhận xóa đặc sản */}
        {deleteTarget && (
            <ConfirmDialog
                open={true}
                title="Xác nhận xóa đặc sản"
                message={`Bạn có chắc chắn muốn xóa đặc sản "${deleteTarget.name}" khỏi tour này không? Thao tác này không thể hoàn tác.`}
                busy={saving}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        )}

    </section>
  );
}
