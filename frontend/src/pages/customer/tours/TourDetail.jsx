import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, MapPin, Star } from "lucide-react";

import api from "@/services/api";
import useAsyncData from "@/hooks/useAsyncData";
import { formatCurrency, formatDate, getErrorMessage } from "@/utils/formatters";
import ScheduleList from "@/components/customer/ScheduleList";
import ReviewList from "@/components/customer/ReviewList";
import TourRouteInfo from "@/components/customer/TourRouteInfo";
import TourItinerary from "@/components/customer/TourItinerary";
import TourSpecialties from "@/components/customer/TourSpecialties";

const panel = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:p-7";

function TourDetailContent({ tourId }) {
  const [failedImage, setFailedImage] = useState(null);
  const [selected, setSelected] = useState(null);

  const loadTour = useCallback(async () => {
    const response = await api.get(`/tours/${tourId}`);
    return response.data;
  }, [tourId]);

  const loadSchedules = useCallback(async () => {
    const response = await api.get(`/tours/${tourId}/departures`);
    return response.data;
  }, [tourId]);

  const loadDestinations = useCallback(async () => {
    const [links, destinations] = await Promise.all([
      api.get(`/tours/${tourId}/destinations`),
      api.get("/destinations/"),
    ]);

    if (!Array.isArray(links.data)) {
      throw new Error("Invalid tour destinations response");
    }

    const destinationMap = new Map(
      destinations.data.map((item) => [item.id, item])
    );

    return [...links.data]
      .sort((a, b) => a.visit_order - b.visit_order)
      .map((item) => ({
        ...item,
        destination: destinationMap.get(item.destination_id),
      }));
  }, [tourId]);

  const loadReviews = useCallback(async () => {
    const [reviews, summary] = await Promise.all([
      api.get(`/reviews/tour/${tourId}`),
      api.get(`/reviews/tour/${tourId}/summary`),
    ]);

    return { reviews: reviews.data, summary: summary.data };
  }, [tourId]);

  const tourResult = useAsyncData(loadTour);
  const schedules = useAsyncData(loadSchedules);
  const destinations = useAsyncData(loadDestinations);
  const reviews = useAsyncData(loadReviews);

  if (tourResult.loading) {
    return <main className="p-10 text-center" role="status">Đang tải chi tiết tour...</main>;
  }

  if (tourResult.error) {
    return (
      <main className="mx-auto max-w-7xl p-8">
        <p role="alert">{getErrorMessage(tourResult.error)}</p>
        <Link to="/tours">Quay lại danh sách tour</Link>
      </main>
    );
  }

  const tour = tourResult.data;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <Link to="/tours" className="mb-6 flex items-center gap-2 text-sky-600 no-underline">
        <ArrowLeft size={18} /> Quay lại danh sách tour
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="grid min-w-0 gap-6 lg:col-span-2">
          <section className={panel}>
            <h1 className="mt-0 text-3xl">{tour.title}</h1>

            <div className="mb-5 flex flex-wrap gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <Clock size={18} /> {tour.duration_days} ngày {tour.duration_nights} đêm
              </span>

              {reviews.data?.summary.total_reviews > 0 && (
                <span className="flex items-center gap-2 text-amber-600">
                  <Star size={18} /> {reviews.data.summary.average_rating}/5
                </span>
              )}
            </div>

            {tour.image_url && failedImage !== tour.image_url ? (
              <img
                src={tour.image_url}
                alt={tour.title}
                onError={() => setFailedImage(tour.image_url)}
                className="h-64 w-full rounded-xl object-cover md:h-96"
              />
            ) : (
              <div className="flex h-64 items-center justify-center rounded-xl bg-linear-to-br from-sky-100 to-cyan-200 text-sky-600 md:h-96">
                <MapPin size={72} strokeWidth={1.2} />
              </div>
            )}
          </section>

          <TourRouteInfo tour={tour} />

          <section className={panel}>
            <h2 className="mt-0 text-xl">Giới thiệu tour</h2>
            <p className="whitespace-pre-wrap wrap-break-word leading-relaxed text-slate-600">
              {tour.description || "Thông tin tour đang được cập nhật."}
            </p>
          </section>

          <TourItinerary tourId={tour.id} />

          <section className={panel}>
            <h2 className="mt-0 text-xl">Điểm đến trong hành trình</h2>

            {destinations.loading ? (
              <p role="status">Đang tải hành trình...</p>
            ) : destinations.error ? (
              <p role="alert">Không thể tải hành trình. <button onClick={destinations.reload}>Thử lại</button></p>
            ) : destinations.data.length === 0 ? (
              <p>Hành trình đang được cập nhật.</p>
            ) : (
              <div className="grid gap-4">
                {destinations.data.map((item) => (
                  <div key={item.destination_id} className="flex items-start gap-4 rounded-xl bg-slate-50 p-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-700">
                      {item.visit_order}
                    </span>

                    <div className="min-w-0">
                      <strong>{item.destination?.name || `Điểm đến #${item.destination_id}`}</strong>
                      <p className="my-1 text-sm text-sky-600">{item.destination?.province}</p>
                      <p className="mb-0 text-sm text-slate-600">{item.destination?.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <TourSpecialties tourId={tour.id} />

          <section className={panel}>
            <h2 className="mt-0 text-xl">Lịch khởi hành</h2>

            {schedules.loading ? (
              <p role="status">Đang tải lịch khởi hành...</p>
            ) : schedules.error ? (
              <p role="alert">Không thể tải lịch khởi hành. <button onClick={schedules.reload}>Thử lại</button></p>
            ) : (
              <ScheduleList schedules={schedules.data} onSelect={setSelected} />
            )}
          </section>

          <section className={panel}>
            <h2 className="mt-0 text-xl">Đánh giá của khách hàng</h2>

            {reviews.loading ? (
              <p role="status">Đang tải đánh giá...</p>
            ) : reviews.error ? (
              <p role="alert">Không thể tải đánh giá. <button onClick={reviews.reload}>Thử lại</button></p>
            ) : (
              <ReviewList reviews={reviews.data.reviews} summary={reviews.data.summary} />
            )}
          </section>
        </div>

        <aside className={`${panel} lg:sticky lg:top-28`}>
          <span className="text-sm text-slate-500">Giá tour / khách</span>

          <div className="my-3 text-3xl font-bold text-sky-600">
            {formatCurrency(tour.base_price)}
          </div>

          <p className="flex items-center gap-2 text-slate-600">
            <Clock size={18} /> {tour.duration_days} ngày {tour.duration_nights} đêm
          </p>

          {selected ? (
            <div className="rounded-lg bg-sky-50 p-4 text-sky-800" role="status">
              <strong>Lịch đã chọn</strong>
              <p>{formatDate(selected.departure_date)} - {formatDate(selected.return_date)}</p>
              <p>Còn {selected.remaining_slots} chỗ</p>
              <Link
                to={`/booking/create/${selected.id}`}
                className="mt-4 block rounded-lg bg-sky-600 px-4 py-3 text-center font-semibold text-white no-underline"
              >
                Đặt tour ngay
              </Link>
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              Vui lòng chọn lịch khởi hành phù hợp.
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}

export default function TourDetail() {
  const { tourId } = useParams();
  return <TourDetailContent key={tourId} tourId={tourId} />;
}
