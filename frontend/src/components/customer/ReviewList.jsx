import { Star } from "lucide-react";
import { formatDate, formatNumber } from "@/utils/formatters";

export default function ReviewList({ reviews = [], summary }) {
  return (
    <div>
      {summary && (
        <div className="mb-5 rounded-xl bg-amber-50 p-5">
          <div className="flex items-center gap-2 text-2xl font-bold text-amber-600">
            <Star size={25} fill="currentColor" />
            {formatNumber(summary.average_rating)}/5
          </div>
          <p>{summary.total_reviews} lượt đánh giá</p>

          {[
            [5, summary.five_stars],
            [4, summary.four_stars],
            [3, summary.three_stars],
            [2, summary.two_stars],
            [1, summary.one_star],
          ].map(([stars, count]) => (
            <div key={stars} className="my-2 flex items-center gap-3 text-sm">
              <span>{stars} sao</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-amber-100">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${summary.total_reviews ? count / summary.total_reviews * 100 : 0}%` }}
                />
              </div>
              <span>{count}</span>
            </div>
          ))}
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="text-slate-500">Tour này chưa có đánh giá.</p>
      ) : (
        <div className="grid gap-4">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-xl border border-solid border-slate-200 p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <strong>
                  {review.reviewer_name || "Khách du lịch"}
                </strong>
                <span className="text-sm text-slate-500">{formatDate(review.created_at)}</span>
              </div>

              <div className="my-2 flex gap-1 text-amber-500" aria-label={`${review.rating}/5 sao`}>
                {Array.from({ length: 5 }, (_, index) => (
                  <Star key={index} size={17} fill={index < review.rating ? "currentColor" : "none"} />
                ))}
              </div>

              <p className="whitespace-pre-wrap wrap-break-word">{review.comment || "Không có nhận xét."}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
