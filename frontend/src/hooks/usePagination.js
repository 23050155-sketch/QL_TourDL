import { useState } from "react";

export default function usePagination(items = [], pageSize = 10) {
  const [requestedPage, setPage] = useState(1);
  const size = Math.max(1, Math.floor(Number(pageSize) || 10));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / size));
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  const start = (page - 1) * size;

  return {
    page,
    setPage,
    totalItems,
    totalPages,
    paginatedItems: items.slice(start, start + size),
    resetPage: () => setPage(1),
  };
}
