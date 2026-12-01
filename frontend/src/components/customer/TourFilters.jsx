import { useState } from "react";
import { Search, RotateCcw } from "lucide-react";

const inputClass = "w-full min-w-0 rounded-lg border border-solid border-slate-300 bg-white px-3 py-3 text-sm";

export default function TourFilters({ filters, provinces, onApply, onReset }) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState("");

  function update(name, value) {
    setDraft((previous) => ({ ...previous, [name]: value }));
    setError("");
  }

  function submit(event) {
    event.preventDefault();

    if (
      draft.min_price !== "" &&
      draft.max_price !== "" &&
      Number(draft.min_price) > Number(draft.max_price)
    ) {
      setError("Giá tối thiểu không được lớn hơn giá tối đa.");
      return;
    }

    onApply(draft);
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm font-medium">
          Từ khóa
          <input type="search" maxLength={255} className={inputClass} value={draft.search} name="search" onChange={(e) => update("search", e.target.value)} placeholder="Tên tour..." />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium">
          Tỉnh / Thành phố
          <select className={inputClass} value={draft.province} name="province" onChange={(e) => update("province", e.target.value)}>
            <option value="">Tất cả điểm đến</option>
            {[...new Set([...provinces, draft.province].filter(Boolean))].sort().map((province) => (
              <option key={province} value={province}>{province}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium">
          Thời lượng
          <input type="number" min="1" max="365" className={inputClass} value={draft.duration_days} name="duration_days" onChange={(e) => update("duration_days", e.target.value)} placeholder="Số ngày" />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium">
          Giá tối thiểu (đ)
          <input type="number" min="0" max="9999999999.99" step="0.01" className={inputClass} value={draft.min_price} name="min_price" onChange={(e) => update("min_price", e.target.value)} />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium">
          Giá tối đa (đ)
          <input type="number" min="0" max="9999999999.99" step="0.01" className={inputClass} value={draft.max_price} name="max_price" onChange={(e) => update("max_price", e.target.value)} />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium">
          Sắp xếp
          <select className={inputClass} value={draft.sort_by} name="sort_by" onChange={(e) => update("sort_by", e.target.value)}>
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
            <option value="duration_asc">Thời lượng tăng dần</option>
            <option value="duration_desc">Thời lượng giảm dần</option>
          </select>
        </label>
      </div>

      {error && <p role="alert" className="text-red-600">{error}</p>}

      <div className="mt-5 flex flex-wrap gap-3">
        <button className="flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-sky-600 px-5 py-3 text-white">
          <Search size={17} /> Tìm kiếm
        </button>

        <button type="button" onClick={onReset} className="flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-slate-100 px-5 py-3 text-slate-700">
          <RotateCcw size={17} /> Đặt lại
        </button>
      </div>
    </form>
  );
}
