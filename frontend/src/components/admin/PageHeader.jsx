export default function PageHeader({ title, description, actions }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 sm:gap-4">
      <div>
        <h1 className="m-0 text-xl font-bold text-slate-800 sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex min-w-0 w-full flex-wrap gap-2 sm:w-auto">{actions}</div>}
    </div>
  );
}
