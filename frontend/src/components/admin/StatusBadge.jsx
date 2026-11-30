import { statuses, getStatusLabel } from "@/utils/statusUtils";

export default function StatusBadge({ status }) {
  const color = statuses[status]?.[1] ?? "bg-slate-100 text-slate-600";

  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${color}`}>
      {getStatusLabel(status)}
    </span>
  );
}
