import EmptyState from "@/components/common/EmptyState";

export default function DataTable({ columns, rows = [], rowKey = "id" }) {
  if (!rows.length) {
    return <EmptyState />;
  }

  return (
    <div className="min-w-0 w-full max-w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-max border-collapse text-left text-sm">
        <thead className="bg-slate-100 text-slate-600">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="whitespace-nowrap px-3 py-3 font-semibold sm:px-4">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]} className="border-t border-slate-200 hover:bg-slate-50">
              {columns.map((column) => (
                <td key={column.key} className="max-w-72 break-words px-3 py-3 align-middle text-slate-700 sm:px-4">
                  {column.render ? column.render(row) : (row[column.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
