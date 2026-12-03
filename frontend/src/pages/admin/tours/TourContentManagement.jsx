
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Info,
  Route,
  CalendarDays,
  MapPin,
  Utensils,
  CalendarClock,
  Clock,
  Wallet,
} from "lucide-react";

import api from "@/services/api";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorState";

import TourBasicInfoTab from "./tabs/TourBasicInfoTab";
import TourRouteInfoTab from "./tabs/TourRouteInfoTab";
import TourItineraryTab from "./tabs/TourItineraryTab";
import TourDestinationsTab from "./tabs/TourDestinationsTab";
import TourSpecialtiesTab from "./tabs/TourSpecialtiesTab";

// Danh sách các tab quản lý nội dung tour
const TABS = [
  {
    id: "basic",
    label: "Thông tin cơ bản",
    icon: Info,
  },
  {
    id: "route",
    label: "Thông tin hành trình",
    icon: Route,
  },
  {
    id: "itinerary",
    label: "Lịch trình chi tiết",
    icon: CalendarDays,
  },
  {
    id: "destinations",
    label: "Điểm đến",
    icon: MapPin,
  },
  {
    id: "specialties",
    label: "Ẩm thực và đặc sản",
    icon: Utensils,
  },
  {
    id: "schedules",
    label: "Lịch khởi hành",
    icon: CalendarClock,
  },
];

// Định dạng tiền Việt Nam
const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

export default function TourContentManagement() {
  const { tourId } = useParams();

  // Quản lý tab đang được chọn
  const [activeTab, setActiveTab] = useState("basic");

  // Quản lý kết quả tải dữ liệu tour
  const [result, setResult] = useState(null);

  // Dùng để gọi lại API khi nhấn Thử lại
  const [reloadKey, setReloadKey] = useState(0);

  const currentTab = TABS.find(
    (tab) => tab.id === activeTab
  );

  // Tải thông tin chi tiết tour dành cho Admin
  useEffect(() => {
    const controller = new AbortController();

    async function fetchTour() {
      try {
        const response = await api.get(
          `/tours/admin/${tourId}`,
          {
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {
          setResult({
            tourId,
            reloadKey,
            data: response.data,
            error: null,
          });
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        const status = error.response?.status;

        let message = "Không thể tải thông tin tour.";

        if (status === 404) {
          message = "Tour du lịch không tồn tại.";
        } else if (status === 403) {
          message = "Bạn không có quyền quản lý tour này.";
        } else if (status === 401) {
          message = "Phiên đăng nhập đã hết hạn.";
        }

        setResult({
          tourId,
          reloadKey,
          data: null,
          error: message,
        });
      }
    }

    fetchTour();

    return () => controller.abort();
  }, [tourId, reloadKey]);

  // Chỉ sử dụng dữ liệu thuộc tour và lần tải hiện tại
  const isCurrentResult =
    result?.tourId === tourId &&
    result?.reloadKey === reloadKey;

  const loading = !isCurrentResult;

  const tour = isCurrentResult
    ? result.data
    : null;

  const error = isCurrentResult
    ? result.error
    : null;

  // Tải lại dữ liệu
  function handleRetry() {
    setReloadKey((previous) => previous + 1);
  }


  // Đồng bộ thông tin tour sau khi cập nhật thành công
  function handleTourUpdated(updatedTour) {
    setResult((previous) => {
      if (
        !previous ||
        previous.tourId !== tourId ||
        previous.reloadKey !== reloadKey ||
        previous.data?.id !== updatedTour.id
      ) {
        return previous;
      }

      return {
        ...previous,
        data: updatedTour,
        error: null,
      };
    });
  }


  return (
    <section className="space-y-5">
      {/* Quay lại danh sách tour */}
      <Link
        to="/admin/tours"
        className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        <ArrowLeft size={18} />
        Quay lại danh sách tour
      </Link>

      {/* Tiêu đề trang */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Quản lý nội dung tour
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Quản lý toàn bộ nội dung và thông tin
          liên quan đến tour du lịch.
        </p>
      </div>

      {/* Trạng thái đang tải */}
      {loading && (
        <LoadingSpinner
          message="Đang tải thông tin tour..."
        />
      )}

      {/* Trạng thái lỗi */}
      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={handleRetry}
        />
      )}

      {/* Nội dung khi tải thành công */}
      {!loading && !error && tour && (
        <>
          {/* Thông tin tổng quan của tour */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  {tour.title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Mã tour: #{tour.id}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  tour.status === "active"
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {tour.status === "active"
                  ? "Hoạt động"
                  : "Ngừng hoạt động"}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Clock
                  size={18}
                  className="text-blue-600"
                />

                {tour.duration_days} ngày{" "}
                {tour.duration_nights} đêm
              </div>

              <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                <Wallet size={18} />

                {currencyFormatter.format(
                  tour.base_price
                )}
                / khách
              </div>
            </div>
          </div>

          {/* Khu vực quản lý nội dung */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* Danh sách tab */}
            <nav
              aria-label="Các mục quản lý nội dung tour"
              className="flex gap-1 overflow-x-auto border-b border-slate-200 p-2"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Icon size={18} />

                    {tab.label}
                  </button>
                );
              })}
            </nav>


            {/* Nội dung tab */}
            <div className="min-h-72 p-6">
              {activeTab === "basic" ? (
                <TourBasicInfoTab
                  key={tour.id}
                  tour={tour}
                  onUpdated={handleTourUpdated}
                />
              ) : activeTab === "route" ? (
                <TourRouteInfoTab
                  key={tour.id}
                  tour={tour}
                  onUpdated={handleTourUpdated}
                />
              ) : activeTab === "itinerary" ? (
                <TourItineraryTab
                  key={tour.id}
                  tour={tour}
                />
              ) : activeTab === "destinations" ? (
                <TourDestinationsTab
                  key={tour.id}
                  tour={tour}
                />
              ) : activeTab === "specialties" ? (
                <TourSpecialtiesTab
                  key={tour.id}
                  tour={tour}
                />
              ) : (
                <>
                  <h2 className="text-lg font-semibold text-slate-800">
                    {currentTab.label}
                  </h2>

                  <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                    <p className="font-medium text-slate-700">
                      {currentTab.label}
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Chức năng đang được xây dựng.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
