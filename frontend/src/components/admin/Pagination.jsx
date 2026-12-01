import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, totalPages, totalItems, onPageChange }) {
  const buttonClass = "flex cursor-pointer items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <span className="text-sm text-slate-500">
        Tổng cộng {totalItems} bản ghi
      </span>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <button type="button" className={buttonClass} disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={16} /> Trước
        </button>
        <span className="text-sm">Trang {page}/{Math.max(1, totalPages)}</span>
        <button type="button" className={buttonClass} disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}>
          Sau <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
