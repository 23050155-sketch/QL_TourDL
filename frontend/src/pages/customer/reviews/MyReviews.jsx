import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Star, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import reviewService from "@/services/reviewService";
import useAsyncData from "@/hooks/useAsyncData";
import {
  formatDate,
  getErrorMessage,
} from "@/utils/formatters";

export default function MyReviews() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  const load = useCallback(async () => {
    const response = await reviewService.getMyReviews();
    return response.data;
  }, []);

  const result = useAsyncData(load);

  async function handleDelete(id) {
    if (submitting.current) return;

    if (!window.confirm("Bạn có chắc muốn xóa đánh giá này?")) {
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      await reviewService.deleteReview(id);
      toast.success("Đã xóa đánh giá.");
      result.reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">
        Đánh giá của tôi
      </h1>

      <p className="text-slate-600">
        Quản lý nhận xét về những chuyến đi đã hoàn thành.
      </p>

      <Link to="/my-bookings">
        Xem các đơn đặt tour
      </Link>

      {result.loading && <p>Đang tải đánh giá...</p>}

      {result.error && (
        <div role="alert">
          <p className="text-red-600">
            {getErrorMessage(result.error)}
          </p>
          <button onClick={result.reload}>Thử lại</button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-red-600">{error}</p>
      )}

      {!result.loading &&
        !result.error &&
        result.data?.length === 0 && (
          <section className="mt-6 rounded-xl bg-white p-8 text-center ring-1 ring-slate-200">
            <Star className="mx-auto text-slate-300" size={40} />
            <p>Bạn chưa có đánh giá nào.</p>
            <Link to="/my-bookings">Xem chuyến đi của tôi</Link>
          </section>
        )}

      <div className="mt-6 grid gap-4">
        {!result.loading &&
          !result.error &&
          (result.data || []).map((review) => (
            <article
              key={review.id}
              className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                  to={`/tours/${review.tour_id}`}
                  className="font-bold text-sky-700"
                >
                  Tour #{review.tour_id}
                </Link>

                <span className="text-sm text-slate-500">
                  {formatDate(review.created_at)}
                </span>
              </div>

              <div className="my-4 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={20}
                    className={
                      star <= review.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }
                  />
                ))}
                <span>{review.rating}/5</span>
              </div>

              <p className="whitespace-pre-wrap break-words">
                {review.comment || "Không có nhận xét."}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  to={`/reviews/edit/${review.id}`}
                  className="flex items-center gap-2 rounded-lg bg-sky-50 px-4 py-2 text-sky-700 no-underline"
                >
                  <Pencil size={16} />
                  Chỉnh sửa
                </Link>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(review.id)}
                  className="flex items-center gap-2 rounded-lg border-0 bg-red-50 px-4 py-2 text-red-700 disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Xóa
                </button>
              </div>
            </article>
          ))}
      </div>
    </main>
  );
}
