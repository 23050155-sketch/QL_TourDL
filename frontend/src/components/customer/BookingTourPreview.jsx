import { useState } from "react";
import { Link } from "react-router-dom";
import { Map, Clock } from "lucide-react";
import { formatDate } from "@/utils/formatters";

export default function BookingTourPreview({ tour, large = false }) {
  const [failed, setFailed] = useState(null);
  if (!tour) return <p className="my-3 text-slate-500">Chưa có thông tin tour</p>;
  const imageClass = large ? "h-56 w-full" : "h-28 w-full sm:w-40 shrink-0";
  return (
    <div className={`my-4 flex gap-4 overflow-hidden rounded-xl bg-slate-50 ${large ? "flex-col" : "flex-col sm:flex-row"}`}>
      {tour.image_url && failed !== tour.image_url ? (
        <img src={tour.image_url} alt={tour.title} loading="lazy" onError={() => setFailed(tour.image_url)} className={`${imageClass} object-cover rounded-xl`} />
      ) : (
        <div className={`${imageClass} flex items-center justify-center rounded-xl bg-sky-100 text-sky-600`}><Map size={36} /></div>
      )}
      <div className="min-w-0 flex-1 p-3">
        <h3 className="m-0 text-lg font-bold text-slate-800">{tour.title}</h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500"><Clock size={16} />{tour.duration_days} ngày {tour.duration_nights} đêm</p>
        <p className="text-sm text-slate-600">Khởi hành: {formatDate(tour.departure_date)}</p>
        <p className="text-sm text-slate-600">Kết thúc: {formatDate(tour.return_date)}</p>
        {tour.status === "active" && <Link className="text-sm text-sky-700" to={`/tours/${tour.id}`}>Xem tour</Link>}
      </div>
    </div>
  );
}
