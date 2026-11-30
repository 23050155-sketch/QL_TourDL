import { LoaderCircle } from "lucide-react";

export default function LoadingSpinner({ message = "Đang tải dữ liệu..." }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 rounded-xl bg-white p-12 text-slate-500">
      <LoaderCircle size={32} className="animate-spin text-blue-600" />
      <span className="text-sm">{message}</span>
    </div>
  );
}
