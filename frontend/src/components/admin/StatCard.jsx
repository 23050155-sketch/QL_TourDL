export default function StatCard({ label, value, icon: Icon, color = "bg-blue-100 text-blue-600", description }) {
  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-slate-500">{label}</span>
        {Icon && (
          <div className={`rounded-lg p-3 ${color}`}>
            <Icon size={22} />
          </div>
        )}
      </div>
      <p className="my-3 break-words text-xl font-bold sm:text-2xl text-slate-800">{value ?? "—"}</p>
      {description && <p className="text-xs text-slate-500">{description}</p>}
    </article>
  );
}
