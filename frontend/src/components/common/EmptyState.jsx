import { Inbox } from "lucide-react";

export default function EmptyState({ message = "Không có dữ liệu" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-slate-500">
      <Inbox size={36} className="text-slate-400" />
      <span className="text-sm">{message}</span>
    </div>
  );
}
