import { useCallback, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import RatingInput from "@/components/customer/RatingInput";
import bookingService from "@/services/bookingService";
import scheduleService from "@/services/scheduleService";
import reviewService from "@/services/reviewService";
import useAsyncData from "@/hooks/useAsyncData";
import { getErrorMessage } from "@/utils/formatters";

function ReviewEditor({ data }) {
  const navigate = useNavigate();
  const submitting = useRef(false);

  const [rating, setRating] = useState(data.review?.rating || 0);
  const [comment, setComment] = useState(data.review?.comment || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting.current) return;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError("Vui lòng chọn từ 1 đến 5 sao.");
      return;
    }

    if (comment.length > 2000) {
      setError("Nhận xét không được vượt quá 2000 ký tự.");
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      const payload = {
        rating,
        comment: comment.trim() || null,
      };

      if (data.review) {
        await reviewService.updateReview(
          data.review.id,
          payload
        );
      } else {
        await reviewService.createReview({
          tour_id: data.tourId,
          ...payload,
        });
      }

      toast.success(
        data.review
          ? "Đã cập nhật đánh giá."
          : "Đã gửi đánh giá."
      );

      navigate("/my-reviews", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div>
        <h2 className="text-lg font-bold">Điểm đánh giá</h2>

        <RatingInput
          value={rating}
          onChange={setRating}
          disabled={busy}
        />
      </div>

      <label className="grid gap-2">
        Nhận xét về chuyến đi

        <textarea
          rows={6}
          maxLength={2000}
          value={comment} name="comment"
          disabled={busy}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Chia sẻ trải nghiệm của bạn..."
          className="w-full rounded-lg border border-solid border-slate-300 p-4"
        />

        <span className="text-right text-sm text-slate-500">
          {comment.length}/2000
        </span>
      </label>

      {error && (
        <p role="alert" className="text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="rounded-lg border-0 bg-sky-600 p-3 font-medium text-white disabled:opacity-50"
      >
        {busy ? "Đang lưu..." : "Lưu đánh giá"}
      </button>
    </form>
  );
}

export default function ReviewForm() {
  const { bookingId, reviewId } = useParams();

  const load = useCallback(async () => {
    const response = await reviewService.getMyReviews();
    const reviews = response.data;

    if (reviewId) {
      const review = reviews.find(
        (item) => String(item.id) === reviewId
      );

      if (!review) {
        return { blocked: "Không tìm thấy đánh giá của bạn." };
      }

      return {
        tourId: review.tour_id,
        review,
      };
    }

    const bookingResponse =
      await bookingService.getBookingDetail(bookingId);

    const booking = bookingResponse.data;

    if (booking.status !== "completed") {
      return {
        blocked: "Bạn phải hoàn thành chuyến đi trước khi đánh giá.",
      };
    }

    const scheduleResponse =
      await scheduleService.getDepartureDetail(
        booking.schedule_id
      );

    const tourId = scheduleResponse.data.tour_id;

    const existing = reviews.find(
      (item) => String(item.tour_id) === String(tourId)
    );

    if (existing) {
      return {
        tourId,
        existing,
        blocked: "Bạn đã đánh giá tour này.",
      };
    }

    return { tourId };
  }, [bookingId, reviewId]);

  const result = useAsyncData(load);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/my-reviews">Quay lại đánh giá của tôi</Link>

      <section className="mt-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold">
          {reviewId ? "Chỉnh sửa đánh giá" : "Đánh giá chuyến đi"}
        </h1>

        {result.loading && <p>Đang kiểm tra thông tin...</p>}

        {result.error && (
          <div role="alert">
            <p className="text-red-600">
              {getErrorMessage(result.error)}
            </p>
            <button onClick={result.reload}>Thử lại</button>
          </div>
        )}

        {!result.loading &&
          !result.error &&
          result.data?.blocked && (
            <div className="rounded-lg bg-amber-50 p-4 text-amber-800">
              <p>{result.data.blocked}</p>

              {result.data.existing && (
                <Link to={`/reviews/edit/${result.data.existing.id}`}>
                  Chỉnh sửa đánh giá hiện có
                </Link>
              )}
            </div>
          )}

        {!result.loading &&
          !result.error &&
          result.data &&
          !result.data.blocked && (
            <>
              <p>Tour #{result.data.tourId}</p>

              <ReviewEditor
                key={`${bookingId || ""}:${reviewId || ""}`}
                data={result.data}
              />
            </>
          )}
      </section>
    </main>
  );
}
