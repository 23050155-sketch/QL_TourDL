import BookingTourPreview from "@/components/customer/BookingTourPreview";
import { useState, useCallback } from "react";
import { Link } from "react-router-dom";

import bookingService from "@/services/bookingService";
import useAsyncData from "@/hooks/useAsyncData";
import { formatCurrency, formatDate, getErrorMessage } from "@/utils/formatters";

const statuses = {
  pending: "Chờ duyệt",
  awaiting_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  completed: "Hoàn thành",
  rejected: "Bị từ chối",
  cancelled: "Đã hủy",
};

export default function MyBookings() {
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    const response = await bookingService.getMyBookings();
    return response.data;
  }, []);

  const result = useAsyncData(load);

  const rows = Array.isArray(result.data)
    ? result.data
    : result.data?.items || [];

  const filtered = rows.filter(
    row => !status || row.status === status
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl">Đơn đặt tour của tôi</h1>

      <div className="my-6 flex flex-wrap items-center justify-between gap-4">
        <select
          aria-label="Lọc trạng thái"
          value={status} name="status"
          onChange={e => setStatus(e.target.value)}
          className="rounded-lg border border-solid border-slate-300 bg-white p-3"
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(statuses).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        <button onClick={result.reload}>Làm mới</button>
      </div>

      {result.loading ? (
        <p role="status">Đang tải đơn đặt tour...</p>
      ) : result.error ? (
        <p role="alert">{getErrorMessage(result.error)}</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center">
          <p>Không có đơn đặt tour phù hợp.</p>
          <Link to="/tours">Khám phá tour</Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map(booking => (
            <article
              key={booking.id}
              className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0">Đơn #{booking.id}</h2>

                <span className="rounded-full bg-sky-50 px-3 py-2 text-sm text-sky-700">
                  {statuses[booking.status] || booking.status}
                </span>
              </div>

              <BookingTourPreview tour={booking.tour} />
              <p>Mã lịch khởi hành: #{booking.schedule_id}</p>
              <p>Ngày đặt: {formatDate(booking.created_at)}</p>
              <p>Số hành khách: {booking.number_of_people}</p>

              <p className="text-xl font-bold text-sky-600">
                {formatCurrency(booking.total_amount)}
              </p>

              <Link
                to={`/my-bookings/${booking.id}`}
                className="inline-block rounded-lg bg-sky-600 px-4 py-3 text-white no-underline"
              >
                Xem chi tiết
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
