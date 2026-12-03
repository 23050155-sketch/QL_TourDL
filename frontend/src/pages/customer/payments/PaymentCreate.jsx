import BookingTourPreview from "@/components/customer/BookingTourPreview";
import { useCallback, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import bookingService from "@/services/bookingService";
import paymentService from "@/services/paymentService";
import useAsyncData from "@/hooks/useAsyncData";
import { formatCurrency, getErrorMessage } from "@/utils/formatters";

const methods = [
  { value: "cash", label: "Tiền mặt" },
  { value: "bank_transfer", label: "Chuyển khoản" },
  { value: "online", label: "Trực tuyến (chế độ demo)" },
];

export default function PaymentCreate() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [method, setMethod] = useState("cash");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  const load = useCallback(async () => {
    const response = await bookingService.getBookingDetail(bookingId);
    return response.data;
  }, [bookingId]);

  const result = useAsyncData(load);

  async function submit(event) {
    event.preventDefault();

    if (
      submitting.current ||
      result.data?.status !== "awaiting_payment"
    ) return;

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      await paymentService.createPayment({
        booking_id: Number(bookingId),
        payment_method: method,
      });

      toast.success("Đã gửi yêu cầu thanh toán. Vui lòng chờ xác nhận.");

      navigate("/my-payments", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (result.loading) {
    return <main className="p-10">Đang tải thông tin thanh toán...</main>;
  }

  if (result.error || !result.data) {
    return (
      <main className="p-10">
        <p role="alert">
          {result.error
            ? getErrorMessage(result.error)
            : "Không tìm thấy đơn."}
        </p>
        <Link to="/my-bookings">Quay lại danh sách đơn</Link>
      </main>
    );
  }

  const booking = result.data;
  const eligible = booking.status === "awaiting_payment";

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to={`/my-bookings/${bookingId}`}>Quay lại chi tiết đơn</Link>

      <h1 className="my-6 text-3xl">Thanh toán đơn #{bookingId}</h1>

      <form
        onSubmit={submit}
        className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >
        <BookingTourPreview tour={booking.tour} large />
        <p>Tổng số tiền của đơn</p>

        <div className="mb-6 text-3xl font-bold text-sky-600">
          {formatCurrency(booking.total_amount)}
        </div>

        <fieldset disabled={busy || !eligible} className="grid gap-3 border-0 p-0">
          <legend className="mb-4 font-semibold">
            Phương thức thanh toán
          </legend>

          {methods.map(item => (
            <label
              key={item.value}
              className="flex items-center gap-3 rounded-xl border border-solid border-slate-200 p-4"
            >
              <input
                type="radio"
                name="payment_method"
                value={item.value}
                checked={method === item.value}
                onChange={e => setMethod(e.target.value)}
              />

              {item.label}
            </label>
          ))}
        </fieldset>

        <div className="my-6 rounded-xl bg-amber-50 p-4 text-amber-800">
          Đây là hệ thống quản lý thanh toán của dự án học tập.
          Không thực hiện chuyển tiền thật hoặc nhập thông tin thẻ.
          Yêu cầu cần được quản trị viên xác nhận.
        </div>

        {!eligible && (
          <p role="alert" className="text-red-600">
            Đơn hiện không đủ điều kiện thanh toán.
          </p>
        )}

        {error && <p role="alert" className="text-red-600">{error}</p>}

        <button
          disabled={busy || !eligible}
          type="submit"
          className="w-full rounded-lg border-0 bg-sky-600 p-3 text-white disabled:opacity-50"
        >
          {busy ? "Đang gửi..." : "Gửi yêu cầu thanh toán"}
        </button>
      </form>
    </main>
  );
}
