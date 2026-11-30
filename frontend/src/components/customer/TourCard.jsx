import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Star, Map, ArrowRight } from "lucide-react";
import { formatCurrency } from "@/utils/formatters";

export default function TourCard({ tour }) {
  const [failedImage, setFailedImage] = useState(null);
  const showImage = tour.image_url && failedImage !== tour.image_url;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition-shadow hover:shadow-lg">
      <Link to={`/tours/${tour.id}`} className="block no-underline">
        {showImage ? (
          <img
            src={tour.image_url}
            alt={tour.title}
            loading="lazy"
            onError={() => setFailedImage(tour.image_url)}
            className="block h-52 w-full object-cover"
          />
        ) : (
          <div className="flex h-52 items-center justify-center bg-linear-to-br from-sky-100 to-cyan-200 text-sky-600">
            <Map size={52} strokeWidth={1.4} />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span className="flex items-center gap-2 text-sm text-slate-500">
          <Clock size={16} />
          {tour.duration_days} ngày {tour.duration_nights} đêm
        </span>

        <h3 className="my-3 text-lg text-slate-800">{tour.title}</h3>

        <div className="flex items-center gap-2 text-sm text-amber-600">
          <Star size={17} />
          {tour.total_reviews > 0
            ? `${Number(tour.average_rating).toFixed(1)}/5 (${tour.total_reviews} đánh giá)`
            : "Chưa có đánh giá"}
        </div>

        <div className="mt-auto pt-5">
          <span className="text-xs text-slate-500">Giá từ / khách</span>
          <div className="text-xl font-bold text-sky-600">
            {formatCurrency(tour.base_price)}
          </div>

          <Link
            to={`/tours/${tour.id}`}
            className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-sky-50 px-4 py-3 font-semibold text-sky-700 no-underline hover:bg-sky-100"
          >
            Xem chi tiết <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}
