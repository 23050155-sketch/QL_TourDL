import {
  ArrowRight,
  Bus,
  Hotel,
  MapPin,
  Navigation,
  Route,
} from "lucide-react";

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function RouteInfoItem({ icon, label, value }) {
  const Icon = icon;

  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
        <Icon size={21} aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>

        <p className="mb-0 mt-2 wrap-break-word text-sm font-medium leading-relaxed text-slate-800">
          {hasText(value)
            ? value
            : "Thông tin đang được cập nhật."}
        </p>
      </div>
    </div>
  );
}

export default function TourRouteInfo({ tour }) {
  const fields = [
    tour?.departure_location,
    tour?.pickup_point,
    tour?.return_location,
    tour?.transportation,
    tour?.route_summary,
    tour?.accommodation,
  ];

  const hasRouteInformation = fields.some(hasText);

  const routeStops = hasText(tour?.route_summary)
    ? tour.route_summary
        .split("→")
        .map((stop) => stop.trim())
        .filter(Boolean)
    : [];

  return (
    <section
      aria-labelledby="tour-route-heading"
      className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:p-7"
    >
      <div className="mb-5 flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
          <Route size={25} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h2
            id="tour-route-heading"
            className="m-0 text-xl font-bold text-slate-900"
          >
            Thông tin hành trình
          </h2>

          <p className="mb-0 mt-1 text-sm leading-relaxed text-slate-500">
            Tìm hiểu điểm xuất phát, phương tiện và thông tin
            lưu trú trước chuyến đi.
          </p>
        </div>
      </div>

      {!hasRouteInformation ? (
        <div className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
          Thông tin chi tiết về tuyến hành trình đang được cập nhật.
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <RouteInfoItem
              icon={Navigation}
              label="Điểm xuất phát"
              value={tour.departure_location}
            />

            <RouteInfoItem
              icon={MapPin}
              label="Điểm đón khách"
              value={tour.pickup_point}
            />

            <RouteInfoItem
              icon={MapPin}
              label="Điểm trả khách"
              value={tour.return_location}
            />

            <RouteInfoItem
              icon={Bus}
              label="Phương tiện di chuyển"
              value={tour.transportation}
            />
          </div>

          <div className="mt-5 rounded-xl border border-sky-100 bg-sky-50 p-4 md:p-5">
            <h3 className="m-0 flex items-center gap-2 text-base font-semibold text-sky-900">
              <Route size={20} aria-hidden="true" />
              Tuyến hành trình
            </h3>

            {routeStops.length > 0 ? (
              <ol className="mb-0 mt-4 flex list-none flex-wrap items-center gap-2 p-0">
                {routeStops.map((stop, index) => (
                  <li
                    key={`${index}-${stop}`}
                    className="flex min-w-0 max-w-full items-center gap-2"
                  >
                    {index > 0 && (
                      <ArrowRight
                        size={16}
                        className="shrink-0 text-sky-500"
                        aria-hidden="true"
                      />
                    )}

                    <span className="min-w-0 wrap-break-word rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm font-medium leading-relaxed text-sky-900">
                      {stop}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mb-0 mt-3 text-sm text-slate-600">
                Tuyến hành trình đang được cập nhật.
              </p>
            )}
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 p-4 md:p-5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Hotel size={23} aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="m-0 text-base font-semibold text-slate-900">
                Thông tin lưu trú
              </h3>

              <p className="mb-0 mt-2 wrap-break-word text-sm leading-relaxed text-slate-600">
                {hasText(tour.accommodation)
                  ? tour.accommodation
                  : "Thông tin lưu trú đang được cập nhật."}
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}