import { Star } from "lucide-react";

const labels = [
  "",
  "Rất không hài lòng",
  "Không hài lòng",
  "Bình thường",
  "Hài lòng",
  "Rất hài lòng",
];

export default function RatingInput({
  value,
  onChange,
  disabled = false,
}) {
  return (
    <div>
      <div
        role="group"
        aria-label="Điểm đánh giá"
        className="flex flex-wrap gap-2"
      >
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            disabled={disabled}
            aria-label={`${rating} sao`}
            aria-pressed={value === rating}
            onClick={() => onChange(rating)}
            className="cursor-pointer rounded-lg border-0 bg-transparent p-2"
          >
            <Star
              size={32}
              className={
                rating <= value
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300"
              }
            />
          </button>
        ))}
      </div>

      <p className="font-medium text-slate-600">
        {labels[value] || "Vui lòng chọn số sao"}
      </p>
    </div>
  );
}
