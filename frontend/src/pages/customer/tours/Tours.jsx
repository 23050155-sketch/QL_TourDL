import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";

import TourCard from "@/components/customer/TourCard";
import TourFilters from "@/components/customer/TourFilters";
import api from "@/services/api";
import useAsyncData from "@/hooks/useAsyncData";
import { getErrorMessage } from "@/utils/formatters";

const defaults = {
  search: "",
  province: "",
  duration_days: "",
  min_price: "",
  max_price: "",
  sort_by: "newest",
};

async function loadProvinces() {
  const response = await api.get("/destinations/");
  return [...new Set(response.data.map((item) => item.province))].sort();
}

export default function Tours() {
  const [params, setParams] = useSearchParams();
  const [resetVersion, setResetVersion] = useState(0);
  const query = params.toString();

  const filters = Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [key, params.get(key) ?? value])
  );

  const page = Math.max(1, Math.min(10001, Math.floor(Number(params.get("page")) || 1)));

  const loadTours = useCallback(async () => {
    const current = new URLSearchParams(query);
    const request = { page, page_size: 12 };

    for (const key of Object.keys(defaults)) {
      const value = current.get(key);
      if (value) request[key] = value;
    }

    const response = await api.get("/tours/search", { params: request });
    return response.data;
  }, [query, page]);

  const result = useAsyncData(loadTours);
  const provinces = useAsyncData(loadProvinces);

  function applyFilters(values) {
    const next = new URLSearchParams();

    Object.entries(values).forEach(([key, value]) => {
      if (String(value).trim()) next.set(key, String(value).trim());
    });

    next.set("page", "1");
    setParams(next);
  }

  function resetFilters() {
    setResetVersion((value) => value + 1);
    setParams({});
  }

  function changePage(nextPage) {
    const next = new URLSearchParams(params);
    next.set("page", String(nextPage));
    setParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <h1 className="mb-2 text-3xl">Danh sách tour du lịch</h1>
      <p className="mb-8 text-slate-500">Tìm chuyến đi phù hợp với sở thích và ngân sách của bạn.</p>

      <TourFilters
        key={`${JSON.stringify(filters)}-${resetVersion}`}
        filters={filters}
        provinces={provinces.data || []}
        onApply={applyFilters}
        onReset={resetFilters}
      />

      {provinces.error && (
        <p role="alert" className="text-amber-700">Chưa tải được danh sách tỉnh. <button onClick={provinces.reload}>Thử lại</button></p>
      )}

      {result.loading ? (
        <p role="status" className="py-16 text-center">Đang tải danh sách tour...</p>
      ) : result.error ? (
        <div role="alert" className="my-6 rounded-xl bg-red-50 p-5 text-red-700">
          {getErrorMessage(result.error)}
          <button onClick={result.reload} className="ml-3">Thử lại</button>
        </div>
      ) : (
        <>
          <p className="my-6 text-slate-600">
            Tìm thấy <strong>{result.data.total}</strong> tour
          </p>

          {result.data.items.length === 0 ? (
            <div className="rounded-xl bg-white py-16 text-center text-slate-500">
              <SearchX size={42} />
              <h3>Không tìm thấy tour phù hợp</h3>
              <button onClick={resetFilters}>Xóa bộ lọc</button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.data.items.map((tour) => <TourCard key={tour.id} tour={tour} />)}
            </div>
          )}

          {result.data.total_pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                aria-label="Trang trước"
                disabled={page <= 1}
                onClick={() => changePage(page - 1)}
                className="rounded-lg border-0 bg-white p-3 shadow-sm disabled:opacity-40"
              >
                <ChevronLeft size={20} />
              </button>

              <span>Trang {page}/{result.data.total_pages}</span>

              <button
                aria-label="Trang tiếp theo"
                disabled={page >= result.data.total_pages}
                onClick={() => changePage(page + 1)}
                className="rounded-lg border-0 bg-white p-3 shadow-sm disabled:opacity-40"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
