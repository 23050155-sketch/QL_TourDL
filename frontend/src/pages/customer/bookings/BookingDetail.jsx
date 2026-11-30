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
  const [guides, setGuides] = useState(null);
  const submitting = useRef(false);

  const load = useCallback(async () => {
    const response = await bookingService.getBookingDetail(bookingId);
    return response.data;
  }, [bookingId]);

  const result = useAsyncData(load);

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
      setGuides(null);
      result.reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  async function loadGuides() {
    if (submitting.current) return;

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      const response = await bookingService.getBookingGuides(bookingId);
      setGuides(response.data);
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

          {booking.status === "paid" && (
            <section className={panel}>
              <h2>Hướng dẫn viên</h2>

              <button disabled={busy} onClick={loadGuides}>
                Xem thông tin hướng dẫn viên
              </button>

              {guides && (
                guides.length === 0
                  ? <p>Chưa có hướng dẫn viên được phân công.</p>
                  : guides.map(guide => (
                    <div key={guide.id} className="my-3 rounded-lg bg-slate-50 p-4">
                      <strong>{guide.full_name}</strong>
                      <p>{guide.phone}</p>
                      <p>{guide.email}</p>
                    </div>
                  ))
              )}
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
