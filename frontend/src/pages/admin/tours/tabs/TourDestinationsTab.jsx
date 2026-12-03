
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import destinationService from "@/services/destinationService";

import TourDestinationForm from "../forms/TourDestinationForm";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

import {
  MAX_VISIT_ORDER,
  getAvailableDestinations,
  validateTourDestinationForm,
} from "@/utils/tourDestinationValidation";

import {
  MapPin,
  ListOrdered,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import tourDestinationService from "@/services/tourDestinationService";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorState";

export default function TourDestinationsTab({ tour }) {
  const tourId = tour.id;

  const [result, setResult] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Quản lý biểu mẫu
  const [formOpen, setFormOpen] = useState(false);

  // Điểm đến đang được chỉnh sửa
  const [editingItem, setEditingItem] = useState(null);

  // Điểm đến đang được yêu cầu gỡ liên kết
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Danh sách điểm đến có thể thêm
  const [availableDestinations, setAvailableDestinations] =
    useState([]);

  // Trạng thái tải danh sách lựa chọn
  const [loadingOptions, setLoadingOptions] =
    useState(false);

  // Trạng thái lưu dữ liệu
  const [saving, setSaving] = useState(false);

  // Ngăn gửi nhiều yêu cầu đồng thời
  const loadingOptionsRef = useRef(false);
  const savingRef = useRef(false);

  // Tải danh sách điểm đến đã liên kết với tour
  useEffect(() => {
    let cancelled = false;

    async function fetchDestinations() {
      try {
        const response =
          await tourDestinationService.getAdminTourDestinations(tourId);

        if (!Array.isArray(response.data)) {
          throw new Error("Invalid destination response.");
        }

        const items = [...response.data].sort(
          (a, b) =>
            Number(a.visit_order) - Number(b.visit_order)
        );

        if (!cancelled) {
          setResult({
            tourId,
            reloadKey,
            data: items,
            error: null,
          });
        }
      } catch (error) {
        if (cancelled) return;

        const status = error.response?.status;

        let message = "Không thể tải danh sách điểm đến.";

        if (status === 401) {
          message = "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
          message = "Bạn không có quyền quản lý điểm đến.";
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

    fetchDestinations();

    return () => {
      cancelled = true;
    };
  }, [tourId, reloadKey]);

  // Chỉ sử dụng dữ liệu thuộc lần tải hiện tại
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

  // Tính toán thông tin thống kê
  const totalDestinations = items.length;

  const maxVisitOrder = items.reduce(
    (max, item) =>
      Math.max(max, Number(item.visit_order)),
    0
  );

  const nextVisitOrder =
    maxVisitOrder < MAX_VISIT_ORDER
        ? maxVisitOrder + 1
        : null;

  function handleRetry() {
    setReloadKey((previous) => previous + 1);
  }

    // ==========================================
    // MỞ BIỂU MẪU THÊM ĐIỂM ĐẾN
    // ==========================================

    async function handleOpenCreate() {
    if (
        loading ||
        error ||
        loadingOptionsRef.current ||
        savingRef.current ||
        formOpen ||
        deleteTarget
        ) {
        return;
    }

    loadingOptionsRef.current = true;
    setLoadingOptions(true);

    try {
        const response =
        await destinationService.getDestinations();

        if (!Array.isArray(response.data)) {
        throw new Error("Invalid destination response.");
        }

        const available = getAvailableDestinations(
        response.data,
        items
        );

        const sortedDestinations = [...available].sort(
        (a, b) =>
            String(a.name).localeCompare(
            String(b.name),
            "vi"
            )
        );

        setEditingItem(null);
        setAvailableDestinations(sortedDestinations);
        setFormOpen(true);
    } catch (error) {
        const status = error.response?.status;

        let message =
        "Không thể tải danh sách điểm đến khả dụng.";

        if (status === 401) {
        message = "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
        message =
            "Bạn không có quyền truy cập danh sách điểm đến.";
        }

        toast.error(message);
    } finally {
        loadingOptionsRef.current = false;
        setLoadingOptions(false);
    }
    }

    // ==========================================
    // MỞ BIỂU MẪU CHỈNH SỬA ĐIỂM ĐẾN
    // ==========================================

    function handleOpenEdit(item) {
    if (
        loading ||
        error ||
        loadingOptionsRef.current ||
        savingRef.current ||
        formOpen ||
        deleteTarget
        ) {
        return;
    }

    setAvailableDestinations([]);
    setEditingItem(item);
    setFormOpen(true);
    }

    // ==========================================
    // ĐÓNG BIỂU MẪU
    // ==========================================

    function handleCloseForm() {
        if (savingRef.current) {
            return;
        }

        setFormOpen(false);
        setEditingItem(null);
        setAvailableDestinations([]);
    }

    // ==========================================
    // THÊM ĐIỂM ĐẾN VÀO TOUR
    // ==========================================

    async function handleCreateSubmit(formData) {
    if (!formOpen || savingRef.current) {
        return;
    }

    const errors = validateTourDestinationForm(
        formData,
        items,
        availableDestinations
    );

    if (Object.keys(errors).length > 0) {
        toast.error(
        "Thông tin điểm đến không hợp lệ."
        );
        return;
    }

    const destinationId = Number(
        formData.destination_id
    );

    if (
        !Number.isSafeInteger(destinationId) ||
        destinationId < 1
    ) {
        toast.error("Mã điểm đến không hợp lệ.");
        return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
        const payload = {
        destination_id: destinationId,
        visit_order: Number(formData.visit_order),
        };

        await tourDestinationService.addDestination(
        tourId,
        payload
        );

        // Đóng biểu mẫu
        setFormOpen(false);
        setAvailableDestinations([]);

        // Tải lại danh sách từ Backend
        setReloadKey((previous) => previous + 1);

        toast.success(
        "Thêm điểm đến vào tour thành công."
        );
    } catch (error) {
        const status = error.response?.status;

        let message =
        "Không thể thêm điểm đến vào tour.";

        if (status === 400) {
        message =
            "Thông tin liên kết điểm đến không hợp lệ.";
        } else if (status === 401) {
        message = "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
        message =
            "Bạn không có quyền thêm điểm đến.";
        } else if (status === 404) {
        message =
            "Tour hoặc điểm đến không tồn tại.";
        } else if (status === 409) {
        message =
            "Điểm đến hoặc thứ tự tham quan bị trùng. Vui lòng kiểm tra lại danh sách.";

        setFormOpen(false);
        setAvailableDestinations([]);
        setReloadKey((previous) => previous + 1);
        } else if (status === 422) {
        message =
            "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.";
        } else if (!error.response || status >= 500) {
        message =
            "Chưa xác nhận được kết quả lưu. Vui lòng kiểm tra lại danh sách.";

        setFormOpen(false);
        setAvailableDestinations([]);
        setReloadKey((previous) => previous + 1);
        }

        toast.error(message);
    } finally {
        savingRef.current = false;
        setSaving(false);
    }
        }

    
    // ==========================================
    // CẬP NHẬT THỨ TỰ THAM QUAN
    // ==========================================

    async function handleUpdateSubmit(formData) {
    if (
        !formOpen ||
        !editingItem ||
        savingRef.current
    ) {
        return;
    }

    // Kiểm tra dữ liệu trước khi gửi API
    const errors = validateTourDestinationForm(
        formData,
        items,
        [],
        editingItem
    );

    if (Object.keys(errors).length > 0) {
        toast.error(
        "Thông tin điểm đến không hợp lệ."
        );
        return;
    }

    // Lấy mã điểm đến đang chỉnh sửa
    const destinationId = Number(
        editingItem.destination_id
    );

    if (
        !Number.isSafeInteger(destinationId) ||
        destinationId < 1
    ) {
        toast.error("Mã điểm đến không hợp lệ.");
        return;
    }

    // Khóa thao tác trong quá trình lưu
    savingRef.current = true;
    setSaving(true);

    try {
        // Chỉ gửi trường được phép cập nhật
        const payload = {
        visit_order: Number(formData.visit_order),
        };

        // Gọi API Update
        await tourDestinationService.updateVisitOrder(
        tourId,
        destinationId,
        payload
        );

        // Đóng và đặt lại biểu mẫu
        setFormOpen(false);
        setEditingItem(null);
        setAvailableDestinations([]);

        // Tải lại dữ liệu từ Backend
        setReloadKey((previous) => previous + 1);

        toast.success(
        "Cập nhật thứ tự tham quan thành công."
        );
    } catch (error) {
        const status = error.response?.status;

        let message =
        "Không thể cập nhật thứ tự tham quan.";

        if (status === 400) {
        message =
            "Thông tin cập nhật không hợp lệ.";
        } else if (status === 401) {
        message =
            "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
        message =
            "Bạn không có quyền cập nhật điểm đến.";
        } else if (status === 404) {
        message =
            "Tour hoặc liên kết điểm đến không tồn tại.";
        } else if (status === 409) {
        message =
            "Thứ tự tham quan bị trùng hoặc dữ liệu đã thay đổi. Vui lòng kiểm tra lại danh sách.";
        } else if (status === 422) {
        message =
            "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.";
        } else if (!error.response || status >= 500) {
        message =
            "Chưa xác nhận được kết quả cập nhật. Vui lòng kiểm tra lại danh sách.";
        }

        // Đồng bộ lại khi dữ liệu có thể đã thay đổi
        if (
        status === 404 ||
        status === 409 ||
        !error.response ||
        status >= 500
        ) {
        setFormOpen(false);
        setEditingItem(null);
        setAvailableDestinations([]);
        setReloadKey((previous) => previous + 1);
        }

        toast.error(message);
    } finally {
        savingRef.current = false;
        setSaving(false);
    }
    }


    // ==========================================
    // MỞ HỘP THOẠI XÁC NHẬN XÓA
    // ==========================================

    function handleOpenDelete(item) {
    if (
        loading ||
        error ||
        loadingOptionsRef.current ||
        savingRef.current ||
        formOpen ||
        deleteTarget
    ) {
        return;
    }

    setDeleteTarget(item);
    }

    // ==========================================
    // HỦY THAO TÁC XÓA
    // ==========================================

    function handleCancelDelete() {
    if (savingRef.current) {
        return;
    }

    setDeleteTarget(null);
    }

    // ==========================================
    // XÁC NHẬN GỠ ĐIỂM ĐẾN KHỎI TOUR
    // ==========================================

    async function handleConfirmDelete() {
    if (!deleteTarget || savingRef.current) {
        return;
    }

    const destinationId = Number(
        deleteTarget.destination_id
    );

    if (
        !Number.isSafeInteger(destinationId) ||
        destinationId < 1
    ) {
        toast.error("Mã điểm đến không hợp lệ.");
        return;
    }

    // Khóa thao tác
    savingRef.current = true;
    setSaving(true);

    try {
        // Chỉ gỡ liên kết điểm đến khỏi tour
        await tourDestinationService.removeDestination(
        tourId,
        destinationId
        );

        // Đóng hộp thoại xác nhận
        setDeleteTarget(null);

        // Tải lại danh sách từ Backend
        setReloadKey((previous) => previous + 1);

        toast.success(
        "Gỡ điểm đến khỏi tour thành công."
        );
    } catch (error) {
        const status = error.response?.status;
        const detail = error.response?.data?.detail;

        let message =
        "Không thể gỡ điểm đến khỏi tour.";

        if (status === 400) {
        message =
            "Thông tin liên kết điểm đến không hợp lệ.";
        } else if (status === 401) {
        message =
            "Phiên đăng nhập đã hết hạn.";
        } else if (status === 403) {
        message =
            "Bạn không có quyền gỡ điểm đến.";
        } else if (status === 404) {
        message =
            "Tour hoặc liên kết điểm đến không tồn tại.";
        } else if (status === 409) {
        if (
            detail ===
            "Destination is used in tour itinerary"
        ) {
            message =
            "Không thể gỡ điểm đến vì đang được sử dụng trong lịch trình của tour.";
        } else {
            message =
            "Dữ liệu đang bị xung đột. Vui lòng kiểm tra lại.";
        }
        } else if (status === 422) {
        message =
            "Thông tin yêu cầu không hợp lệ.";
        } else if (!error.response || status >= 500) {
        message =
            "Chưa xác nhận được kết quả xóa. Vui lòng kiểm tra lại danh sách.";
        }

        // Đồng bộ lại khi dữ liệu có thể đã thay đổi
        if (
        status === 404 ||
        status === 409 ||
        !error.response ||
        status >= 500
        ) {
        setDeleteTarget(null);
        setReloadKey((previous) => previous + 1);
        }

        toast.error(message);
    } finally {
        savingRef.current = false;
        setSaving(false);
    }
    }


  return (
    <section className="space-y-5">
      {/* Tiêu đề và nút thêm */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Điểm đến trong tour
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý các địa điểm và thứ tự tham quan.
          </p>
        </div>

        <button
            type="button"
            onClick={handleOpenCreate}
            disabled={
                loading ||
                Boolean(error) ||
                loadingOptions ||
                saving ||
                formOpen ||
                Boolean(deleteTarget)
                }
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
            <Plus size={18} />

            {loadingOptions
                ? "Đang tải điểm đến..."
                : "Thêm điểm đến"}
            </button>
      </div>

      {/* Trạng thái tải dữ liệu */}
      {loading && (
        <LoadingSpinner message="Đang tải danh sách điểm đến..." />
      )}

      {/* Trạng thái lỗi */}
      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={handleRetry}
        />
      )}

      {/* Nội dung khi tải thành công */}
      {!loading && !error && (
        <>
          {/* Thống kê */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                <MapPin size={24} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Tổng điểm đến
                </p>

                <p className="text-2xl font-bold text-slate-800">
                  {totalDestinations}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-green-50 p-3 text-green-600">
                <ListOrdered size={24} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Thứ tự tiếp theo đề xuất
                </p>

                <p className="text-2xl font-bold text-slate-800">
                  {nextVisitOrder ?? "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Trạng thái danh sách trống */}
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <MapPin
                size={36}
                className="mx-auto mb-3 text-slate-400"
              />

              <p className="font-medium text-slate-700">
                Chưa có điểm đến
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Tour này chưa được liên kết với điểm đến nào.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <article
                  key={item.destination_id}
                  className="flex flex-wrap items-start gap-4 rounded-xl border border-slate-200 bg-white p-4"
                >
                  {/* Thứ tự tham quan */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-semibold text-blue-700">
                    {item.visit_order}
                  </div>

                  {/* Thông tin điểm đến */}
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-semibold text-slate-800">
                      {item.name}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={15} />
                        {item.province || "Chưa cập nhật"}
                      </span>

                      <span>
                        ID: {item.destination_id}
                      </span>
                    </div>

                    {item.description && (
                      <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Các nút thao tác */}
                  <div className="flex shrink-0 gap-2">
                    <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        disabled={
                            saving ||
                            loadingOptions ||
                            formOpen ||
                            Boolean(deleteTarget)
                        }
                        aria-label={`Chỉnh sửa ${item.name}`}
                        title="Cập nhật thứ tự tham quan"
                        className="rounded-lg border border-slate-200 p-2 text-blue-600 transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                        <Pencil size={17} />
                    </button>

                    <button
                        type="button"
                        onClick={() => handleOpenDelete(item)}
                        disabled={
                            saving ||
                            loadingOptions ||
                            formOpen ||
                            Boolean(deleteTarget)
                        }
                        aria-label={`Gỡ liên kết ${item.name}`}
                        title="Gỡ điểm đến khỏi tour"
                        className="rounded-lg border border-slate-200 p-2 text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                        <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}


    {/* Biểu mẫu thêm và chỉnh sửa điểm đến */}
    {formOpen && (
    <TourDestinationForm
        open={true}
        tour={tour}
        items={items}
        availableDestinations={availableDestinations}
        editingItem={editingItem}
        nextVisitOrder={nextVisitOrder}
        busy={saving}
        onClose={handleCloseForm}
        onSubmit={
        editingItem
            ? handleUpdateSubmit
            : handleCreateSubmit
        }
    />
    )}


    {/* Hộp thoại xác nhận gỡ điểm đến */}
    {deleteTarget && (
    <ConfirmDialog
        open={true}
        title="Xóa điểm đến khỏi tour"
        message={
        `Bạn có chắc chắn muốn gỡ điểm đến ` +
        `"${deleteTarget.name}" ` +
        `(ID: ${deleteTarget.destination_id}, ` +
        `thứ tự tham quan: ${deleteTarget.visit_order}) ` +
        `khỏi tour "${tour.title}" không? ` +
        `Thao tác này chỉ xóa liên kết với tour, ` +
        `không xóa điểm đến khỏi hệ thống.`
        }
        busy={saving}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
    />
    )}
    </section>
  );
}
