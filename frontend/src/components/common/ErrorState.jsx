import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorState({ message = "Không thể tải dữ liệu.", onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
      <AlertCircle size={32} />
      <p className="m-0">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}
          className="flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-red-600 px-4 py-2 text-white">
          <RefreshCw size={16} /> Thử lại
        </button>
      )}
    </div>
  );
}
