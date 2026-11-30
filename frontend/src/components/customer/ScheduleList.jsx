import { CalendarDays, Users } from "lucide-react";
import { formatDate } from "@/utils/formatters";

export default function ScheduleList({ schedules = [], onSelect }) {
  if (!schedules.length) {
    return <p className="text-slate-500">Hiện chưa có lịch khởi hành phù hợp.</p>;
  }

  return (
    <div className="grid gap-3">
      {schedules.map((schedule) => (
        <article key={schedule.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-solid border-slate-200 p-4">
          <div>
            <div className="flex items-center gap-2 font-semibold">
              <CalendarDays size={18} className="text-sky-600" />
              {formatDate(schedule.departure_date)} - {formatDate(schedule.return_date)}
            </div>

            <p className="mb-0 flex items-center gap-2 text-sm text-slate-500">
              <Users size={16} />
              Còn {schedule.remaining_slots}/{schedule.capacity} chỗ
            </p>
          </div>

          <button
            type="button"
            disabled={!schedule.is_bookable}
            onClick={() => onSelect(schedule)}
            className="cursor-pointer rounded-lg border-0 bg-sky-600 px-4 py-3 text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {schedule.is_bookable ? "Chọn lịch" : "Không thể đặt"}
          </button>
        </article>
      ))}
    </div>
  );
}
