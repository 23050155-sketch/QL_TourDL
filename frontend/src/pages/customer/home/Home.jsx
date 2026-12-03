import { Link } from "react-router-dom";
import { ArrowRight, MapPin, CalendarDays, ShieldCheck } from "lucide-react";

import HeroBanner from "@/components/customer/HeroBanner";
import TourCard from "@/components/customer/TourCard";
import DestinationCard from "@/components/customer/DestinationCard";

import api from "@/services/api";
const EMPTY_HERO_ITEMS = [];
import useAsyncData from "@/hooks/useAsyncData";
import AutoCarousel from "@/components/customer/AutoCarousel";
import { Reveal, HomeStats, HomeSkeleton, ScrollTools } from "@/components/customer/HomeEffects";

const features = [
  { icon: MapPin, title: "Điểm đến đa dạng", description: "Khám phá những địa danh hấp dẫn trên khắp Việt Nam." },
  { icon: CalendarDays, title: "Lịch trình linh hoạt", description: "Lựa chọn chuyến đi phù hợp với thời gian của bạn." },
  { icon: ShieldCheck, title: "Đặt tour thuận tiện", description: "Quản lý chuyến đi và thông tin đặt tour trực tuyến." },
];

async function loadTours() {
  const pageSize = 20;
  const items = [];

  for (let page = 1; page <= 100; page++) {
    const response = await api.get("/tours/search", {
      params: {
        page,
        page_size: pageSize,
        sort_by: "newest"
      }
    });

    const batch = response.data.items;

    if (!Array.isArray(batch)) {
      throw new Error("Invalid tour response");
    }

    if (batch.length === 0) {
      return items;
    }

    const known = new Set(items.map(item => item.id));

    if (batch.every(item => known.has(item.id))) {
      throw new Error("Tour pagination did not advance");
    }

    items.push(...batch);

    if (batch.length < pageSize) {
      return items;
    }

    const total = response.data.total;

    if (
      typeof total === "number" &&
      items.length >= total
    ) {
      return items;
    }
  }

  throw new Error("Tour pagination limit reached");
}

async function loadDestinations() {
  const response = await api.get("/destinations/");
  return response.data;
}

export default function Home() {
  const tours = useAsyncData(loadTours);
  const destinations = useAsyncData(loadDestinations);


  return (
    <main className="vt-home-v4">
      <ScrollTools />

      <HeroBanner
        tours={tours.data ?? EMPTY_HERO_ITEMS}
        destinations={destinations.data ?? EMPTY_HERO_ITEMS}
      />

      {!tours.loading &&
        !destinations.loading &&
        !tours.error &&
        !destinations.error &&
        Array.isArray(tours.data) &&
        Array.isArray(destinations.data) && (
          <HomeStats
            tours={tours.data}
            destinations={destinations.data}
          />
        )}

      <Reveal>

      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="m-0 text-2xl md:text-3xl">{"Kh\u00e1m ph\u00e1 tour du l\u1ecbch"}</h2>
            <p className="text-slate-500">Khám phá những hành trình mới cùng VietTour.</p>
          </div>

          <Link to="/tours" className="flex items-center gap-2 font-semibold text-sky-600 no-underline">
            Xem tất cả <ArrowRight size={18} />
          </Link>
        </div>

        {tours.loading ? (
          <HomeSkeleton variant="tour" />
        ) : tours.error ? (
          <p role="alert">Không thể tải danh sách tour. <button onClick={tours.reload}>Thử lại</button></p>
        ) : tours.data.length === 0 ? (
          <p>Hiện chưa có tour nào.</p>
        ) : (
          <AutoCarousel
            items={tours.data}
            variant="tour"
            direction="left"
            speed={42}
            renderItem={tour => (
              <TourCard tour={tour} />
            )}
          />
        )}
      </section>
      </Reveal>

      <Reveal>
      <section className="bg-sky-50">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <h2 className="text-2xl md:text-3xl">Khám phá điểm đến</h2>
          <p className="mb-8 text-slate-500">Mỗi vùng đất, một trải nghiệm khác biệt.</p>

          {destinations.loading ? (
            <HomeSkeleton variant="destination" />
          ) : destinations.error ? (
            <p role="alert">Không thể tải điểm đến. <button onClick={destinations.reload}>Thử lại</button></p>
          ) : destinations.data.length === 0 ? (
            <p>Chưa có điểm đến.</p>
          ) : (
            <AutoCarousel
              items={destinations.data}
              variant="destination"
              direction="right"
              speed={32}
              renderItem={destination => (
                <DestinationCard destination={destination} />
              )}
            />
          )}
        </div>
      </section>
      </Reveal>

      <Reveal>
      <section className="mx-auto max-w-7xl px-4 py-12 text-center lg:px-8">
        <h2 className="mb-8 text-2xl md:text-3xl">Tại sao chọn VietTour?</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article key={title} className="vt-feature-card rounded-xl bg-white p-8 shadow-sm">
              <Icon size={36} className="text-sky-600" />
              <h3>{title}</h3>
              <p className="text-slate-500">{description}</p>
            </article>
          ))}
        </div>
      </section>
      </Reveal>
    </main>
  );
}
