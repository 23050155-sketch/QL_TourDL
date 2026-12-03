import BookingTourPreview from "@/components/customer/BookingTourPreview";
import { useCallback } from "react";
import { Link } from "react-router-dom";

import paymentService from "@/services/paymentService";
import useAsyncData from "@/hooks/useAsyncData";
import { formatCurrency, formatDate, getErrorMessage } from "@/utils/formatters";

const statuses = {
  pending: "Chờ xác nhận",
  success: "Thành công",
  failed: "Thất bại",
};

const methods = {
  cash: "Tiền mặt",
  bank_transfer: "Chuyển khoản",
  online: "Trực tuyến",
};

export default function MyPayments() {
  const load = useCallback(async () => {
    const response = await paymentService.getMyPayments();
    return response.data;
  }, []);

  const result = useAsyncData(load);

  const payments = Array.isArray(result.data)
    ? result.data
    : result.data?.items || [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Lịch sử thanh toán</h1>
        <button onClick={result.reload}>Làm mới</button>
      </div>

      {result.loading ? (
        <p role="status">Đang tải lịch sử thanh toán...</p>
      ) : result.error ? (
        <p role="alert">{getErrorMessage(result.error)}</p>
      ) : payments.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center">
          <p>Bạn chưa có giao dịch thanh toán.</p>
          <Link to="/my-bookings">Xem đơn đặt tour</Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {payments.map(payment => (
            <article
              key={payment.id}
              className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0">Giao dịch #{payment.id}</h2>

                <span className={`rounded-full px-3 py-2 text-sm ${
                  payment.status === "success"
                    ? "bg-green-50 text-green-700"
                    : payment.status === "failed"
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-700"
                }`}>
                  {statuses[payment.status] || payment.status}
                </span>
              </div>

              <BookingTourPreview tour={payment.tour} />
              <p>Đơn đặt tour: #{payment.booking_id}</p>
              <p>Phương thức: {methods[payment.payment_method] || payment.payment_method}</p>
              <p>Ngày tạo: {formatDate(payment.created_at)}</p>
              <p>Ngày thanh toán: {payment.paid_at ? formatDate(payment.paid_at) : "Chưa xác nhận"}</p>
              <p>Mã giao dịch: {payment.transaction_code || "Chưa có"}</p>

              <p className="text-xl font-bold text-sky-600">
                {formatCurrency(payment.amount)}
              </p>

              <Link to={`/my-bookings/${payment.booking_id}`}>
                Xem đơn đặt tour
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
