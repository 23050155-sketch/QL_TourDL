import { useState } from "react";
import { useNavigate, createSearchParams } from "react-router-dom";
import { Search } from "lucide-react";

export default function HeroBanner() {
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  function handleSearch(event) {
    event.preventDefault();
    const params = keyword.trim() ? { search: keyword.trim() } : {};
    navigate({ pathname: "/tours", search: createSearchParams(params).toString() });
  }

  return (
    <section className="hero">
      <div className="hero-content">
        <span className="rounded-full bg-white/20 px-4 py-2 text-sm">
          Hành trình khám phá Việt Nam
        </span>

        <h1 className="mt-6!">Khám phá vẻ đẹp Việt Nam</h1>
        <p>Tìm kiếm những chuyến du lịch phù hợp và tạo nên những kỷ niệm đáng nhớ.</p>

        <form onSubmit={handleSearch} className="mx-auto flex max-w-xl flex-col gap-2 rounded-xl bg-white p-3 sm:flex-row">
          <input
            type="search"
            aria-label="Tìm kiếm tour"
            value={keyword} name="search"
            maxLength={255}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Bạn muốn đi đâu?"
            className="min-w-0 flex-1 rounded-lg border-0 px-4 py-3 text-base text-slate-800"
          />
          <button className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-sky-600 px-6 py-3 font-semibold text-white">
            <Search size={19} /> Tìm tour
          </button>
        </form>
      </div>
    </section>
  );
}
