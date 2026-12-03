import BookingTourPreview from "@/components/customer/BookingTourPreview";
import { useCallback, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import bookingService from "@/services/bookingService";
import useAsyncData from "@/hooks/useAsyncData";
import { formatCurrency, formatDate, getErrorMessage } from "@/utils/formatters";

const statuses = {
  pending: "Chờ quản trị viên duyệt",
  awaiting_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  completed: "Đã hoàn thành",
  rejected: "Đã từ chối",
  cancelled: "Đã hủy",
};

const panel =
  "rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200";

export default function BookingDetail() {
  const { bookingId } = useParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submitting = useRef(false);

  const load = useCallback(async () => {
    const response = await bookingService.getBookingDetail(bookingId);
    return response.data;
  }, [bookingId]);

  const result = useAsyncData(load);

  const canViewGuides = result.data?.status === "paid";

  const loadAssignedGuides = useCallback(async () => {
    if (!canViewGuides) return [];

    const response = await bookingService.getBookingGuides(
      bookingId
    );

    return response.data;
  }, [bookingId, canViewGuides]);

  const guideResult = useAsyncData(loadAssignedGuides);

  async function cancelBooking() {
    if (submitting.current) return;

    if (!window.confirm("Bạn có chắc muốn hủy đơn đặt tour này?")) {
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      await bookingService.cancelBooking(bookingId);
      toast.success("Đã hủy đơn đặt tour.");

      result.reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (result.loading) {
    return <main className="p-10">Đang tải chi tiết đơn...</main>;
  }

  if (result.error || !result.data) {
    return (
      <main className="p-10">
        <p role="alert">
          {result.error
            ? getErrorMessage(result.error)
            : "Không tìm thấy đơn."}
        </p>
        <Link to="/my-bookings">Quay lại</Link>
      </main>
    );
  }

  const booking = result.data;

  const canCancel = ["pending", "awaiting_payment"].includes(
    booking.status
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/my-bookings">Quay lại danh sách đơn</Link>

      <h1 className="my-6 text-3xl">Chi tiết đơn #{booking.id}</h1>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <section className={panel}>
            <BookingTourPreview tour={booking.tour} large />
            <h2>Thông tin đặt tour</h2>
            <p>Mã lịch khởi hành: #{booking.schedule_id}</p>
            <p>Ngày đặt: {formatDate(booking.created_at)}</p>
            <p>Số hành khách: {booking.number_of_people}</p>
            <p>Trạng thái: {statuses[booking.status] || booking.status}</p>
          </section>

          <section className={panel}>
            <h2>Danh sách hành khách</h2>

            {(booking.passengers || []).map((passenger, index) => (
              <article
                key={passenger.id}
                className="my-3 rounded-lg bg-slate-50 p-4"
              >
                <strong>
                  {index + 1}. {passenger.full_name}
                </strong>

                <p>Ngày sinh: {passenger.date_of_birth ? formatDate(passenger.date_of_birth) : "Chưa cung cấp"}</p>
                <p>Điện thoại: {passenger.phone || "Chưa cung cấp"}</p>
              </article>
            ))}
          </section>

          {canViewGuides && (
            <section className={panel}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0">
                  Hướng dẫn viên phụ trách
                </h2>

                <button
                  type="button"
                  disabled={guideResult.loading}
                  onClick={guideResult.reload}
                  className="rounded-lg border-0 bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  Làm mới thông tin
                </button>
              </div>

              {guideResult.loading ? (
                <p role="status" className="mt-4 text-slate-500">
                  Đang tải thông tin hướng dẫn viên...
                </p>
              ) : guideResult.error ? (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-red-50 p-3 text-red-700"
                >
                  {getErrorMessage(guideResult.error)}
                </p>
              ) : !guideResult.data?.length ? (
                <p className="mt-4 rounded-lg bg-amber-50 p-4 text-amber-800">
                  Chưa có hướng dẫn viên được phân công hoặc đang hoạt động.
                </p>
              ) : (
                <div className="mt-4 grid gap-4">
                  {guideResult.data.map((guide) => (
                    <article
                      key={guide.id}
                      className="rounded-xl bg-slate-50 p-5 ring-1 ring-slate-200"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xl font-bold text-sky-700">
                          {guide.full_name?.charAt(0) || "H"}
                        </div>

                        <div className="min-w-0">
                          <strong className="text-lg text-slate-900">
                            {guide.full_name}
                          </strong>

                          <p className="m-0 text-sm text-sky-700">
                            Hướng dẫn viên du lịch
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-2 text-sm">
                        <div>
                          <strong>Số điện thoại: </strong>
                          {guide.phone || "Chưa cung cấp"}
                        </div>

                        <div className="break-all">
                          <strong>Email: </strong>
                          {guide.email || "Chưa cung cấp"}
                        </div>

                        {guide.experience_years != null && (
                          <div>
                            <strong>Kinh nghiệm: </strong>
                            {guide.experience_years} năm
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <p className="mb-0 mt-4 text-sm text-slate-500">
                Thông tin liên hệ hướng dẫn viên phục vụ chuyến đi của bạn.
              </p>
            </section>
          )}
        </div>

        <aside className={panel}>
          <h2>Chi phí</h2>

          <p>Đơn giá: {formatCurrency(booking.unit_price)}</p>

          <p className="text-2xl font-bold text-sky-600">
            {formatCurrency(booking.total_amount)}
          </p>

          {booking.status === "pending" && (
            <p className="rounded-lg bg-amber-50 p-3 text-amber-800">
              Đơn đang chờ quản trị viên duyệt.
            </p>
          )}

          {booking.status === "completed" && (
            <Link
              to={`/reviews/create/${booking.id}`}
              className="block rounded-lg bg-amber-500 p-3 text-center font-medium text-white no-underline"
            >
              Đánh giá chuyến đi
            </Link>
          )}

          {booking.status === "awaiting_payment" && (
            <Link
              to={`/payments/create/${booking.id}`}
              className="block rounded-lg bg-sky-600 p-3 text-center text-white no-underline"
            >
              Gửi yêu cầu thanh toán
            </Link>
          )}

          {error && <p role="alert" className="text-red-600">{error}</p>}

          <button
            disabled={busy}
            onClick={result.reload}
            className="mt-3 w-full rounded-lg border-0 bg-slate-100 p-3"
          >
            Làm mới trạng thái
          </button>

          {canCancel && (
            <button
              disabled={busy}
              onClick={cancelBooking}
              className="mt-3 w-full rounded-lg border-0 bg-red-50 p-3 text-red-700"
            >
              Hủy đơn đặt tour
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}
