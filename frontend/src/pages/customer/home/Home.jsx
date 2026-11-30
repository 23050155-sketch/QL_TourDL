import { Link } from "react-router-dom";
import { ArrowRight, MapPin, CalendarDays, ShieldCheck } from "lucide-react";

import HeroBanner from "@/components/customer/HeroBanner";
import TourCard from "@/components/customer/TourCard";
import DestinationCard from "@/components/customer/DestinationCard";

import api from "@/services/api";
import useAsyncData from "@/hooks/useAsyncData";

const features = [
  { icon: MapPin, title: "Điểm đến đa dạng", description: "Khám phá những địa danh hấp dẫn trên khắp Việt Nam." },
  { icon: CalendarDays, title: "Lịch trình linh hoạt", description: "Lựa chọn chuyến đi phù hợp với thời gian của bạn." },
  { icon: ShieldCheck, title: "Đặt tour thuận tiện", description: "Quản lý chuyến đi và thông tin đặt tour trực tuyến." },
];

async function loadTours() {
  const response = await api.get("/tours/search", {
    params: { page: 1, page_size: 6, sort_by: "newest" },
  });
  return response.data.items;
}

async function loadDestinations() {
  const response = await api.get("/destinations/");
  return response.data.slice(0, 8);
}

export default function Home() {
  const tours = useAsyncData(loadTours);
  const destinations = useAsyncData(loadDestinations);

  return (
    <main>
      <HeroBanner />

      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="m-0 text-2xl md:text-3xl">Tour mới nhất</h2>
            <p className="text-slate-500">Khám phá những hành trình mới cùng VietTour.</p>
          </div>

          <Link to="/tours" className="flex items-center gap-2 font-semibold text-sky-600 no-underline">
            Xem tất cả <ArrowRight size={18} />
          </Link>
        </div>

        {tours.loading ? (
          <p role="status">Đang tải tour...</p>
        ) : tours.error ? (
          <p role="alert">Không thể tải danh sách tour. <button onClick={tours.reload}>Thử lại</button></p>
        ) : tours.data.length === 0 ? (
          <p>Hiện chưa có tour nào.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tours.data.map((tour) => <TourCard key={tour.id} tour={tour} />)}
          </div>
        )}
      </section>

      <section className="bg-sky-50">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <h2 className="text-2xl md:text-3xl">Khám phá điểm đến</h2>
          <p className="mb-8 text-slate-500">Mỗi vùng đất, một trải nghiệm khác biệt.</p>

          {destinations.loading ? (
            <p role="status">Đang tải điểm đến...</p>
          ) : destinations.error ? (
            <p role="alert">Không thể tải điểm đến. <button onClick={destinations.reload}>Thử lại</button></p>
          ) : destinations.data.length === 0 ? (
            <p>Chưa có điểm đến.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {destinations.data.map((destination) => (
                <DestinationCard key={destination.id} destination={destination} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 text-center lg:px-8">
        <h2 className="mb-8 text-2xl md:text-3xl">Tại sao chọn VietTour?</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-xl bg-white p-8 shadow-sm">
              <Icon size={36} className="text-sky-600" />
              <h3>{title}</h3>
              <p className="text-slate-500">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
