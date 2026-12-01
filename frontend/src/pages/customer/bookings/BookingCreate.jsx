import { useCallback, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import bookingService from "@/services/bookingService";
import scheduleService from "@/services/scheduleService";
import tourService from "@/services/tourService";
import useAsyncData from "@/hooks/useAsyncData";
import PassengerForm from "@/components/customer/PassengerForm";

import {
  formatCurrency,
  formatDate,
  getErrorMessage,
} from "@/utils/formatters";

const panel =
  "rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200";

const emptyPassenger = () => ({
  full_name: "",
  date_of_birth: "",
  phone: "",
});

export default function BookingCreate() {
  const { scheduleId } = useParams();
  const navigate = useNavigate();

  const [passengers, setPassengers] = useState([emptyPassenger()]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  const load = useCallback(async () => {
    const scheduleResponse =
      await scheduleService.getDepartureDetail(scheduleId);

    const schedule = scheduleResponse.data;

    const tourResponse =
      await tourService.getTourDetail(schedule.tour_id);

    return {
      schedule,
      tour: tourResponse.data,
    };
  }, [scheduleId]);

  const result = useAsyncData(load);

  if (result.loading) {
    return <main className="p-10">Đang tải thông tin đặt tour...</main>;
  }

  if (result.error || !result.data) {
    return (
      <main className="p-10">
        <p role="alert">
          {result.error
            ? getErrorMessage(result.error)
            : "Không tìm thấy lịch khởi hành."}
        </p>
        <Link to="/tours">Quay lại danh sách tour</Link>
      </main>
    );
  }

  const { schedule, tour } = result.data;

  const maxPeople = Math.min(
    100,
    Math.max(0, schedule.remaining_slots)
  );

  const canBook = schedule.is_bookable && maxPeople > 0;

  function changePeople(value) {
    const count = Number(value);

    if (!Number.isInteger(count) || count < 1 || count > maxPeople) {
      return;
    }

    setPassengers(previous =>
      Array.from(
        { length: count },
        (_, index) => previous[index] || emptyPassenger()
      )
    );
  }

  async function submit(event) {
    event.preventDefault();

    if (submitting.current || !canBook) return;

    setError("");

    if (
      passengers.length > maxPeople ||
      passengers.some(p => p.full_name.trim().length < 2)
    ) {
      setError("Vui lòng kiểm tra số người và họ tên hành khách.");
      return;
    }

    submitting.current = true;
    setBusy(true);

    try {
      const response = await bookingService.createBooking({
        schedule_id: Number(scheduleId),
        number_of_people: passengers.length,
        passengers: passengers.map(p => ({
          full_name: p.full_name.trim(),
          date_of_birth: p.date_of_birth || null,
          phone: p.phone.trim() || null,
        })),
      });

      toast.success("Đã gửi yêu cầu đặt tour.");

      navigate(`/my-bookings/${response.data.id}`, {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <Link to={`/tours/${tour.id}`}>Quay lại chi tiết tour</Link>

      <h1 className="my-6 text-3xl">Đặt tour du lịch</h1>

      <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-3">
        <section className={`${panel} lg:col-span-2`}>
          <h2>{tour.title}</h2>

          <p>
            {formatDate(schedule.departure_date)}
            {" - "}
            {formatDate(schedule.return_date)}
          </p>

          <p>Còn {schedule.remaining_slots} chỗ</p>

          {!canBook ? (
            <p role="alert" className="text-red-600">
              Lịch khởi hành hiện không thể đặt.
            </p>
          ) : (
            <>
              <label className="mb-6 flex flex-col gap-2">
                Số lượng hành khách
                <select
                  disabled={busy}
                  value={passengers.length} name="number_of_people"
                  onChange={e => changePeople(e.target.value)}
                  className="rounded-lg border border-solid border-slate-300 p-3"
                >
                  {Array.from({ length: maxPeople }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} người
                    </option>
                  ))}
                </select>
              </label>

              <PassengerForm
                passengers={passengers}
                onChange={setPassengers}
                disabled={busy}
              />
            </>
          )}
        </section>

        <aside className={`${panel} lg:sticky lg:top-28`}>
          <h2>Tóm tắt đặt tour</h2>

          <p>Đơn giá: {formatCurrency(tour.base_price)}</p>
          <p>Số hành khách: {passengers.length}</p>

          <p className="text-sm text-slate-500">Tổng tiền dự kiến</p>

          <div className="text-2xl font-bold text-sky-600">
            {formatCurrency(Number(tour.base_price) * passengers.length)}
          </div>

          <p className="text-sm text-slate-500">
            Giá chính thức được xác nhận bởi hệ thống khi tạo đơn.
            Đơn đặt tour cần được quản trị viên duyệt.
          </p>

          {error && (
            <p role="alert" className="text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={busy || !canBook}
            className="w-full rounded-lg border-0 bg-sky-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Đang gửi yêu cầu..." : "Xác nhận đặt tour"}
          </button>
        </aside>
      </form>
    </main>
  );
}
