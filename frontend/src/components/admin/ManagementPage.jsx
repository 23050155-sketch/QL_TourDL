import { useState, useCallback } from "react";
import { toast } from "sonner";

import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import SearchBar from "@/components/admin/SearchBar";
import Pagination from "@/components/admin/Pagination";
import FormModal from "@/components/admin/FormModal";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorState";

import useAsyncData from "@/hooks/useAsyncData";
import { getErrorMessage } from "@/utils/formatters";
import { getStatusLabel } from "@/utils/statusUtils";

const buttonClass =
  "cursor-pointer rounded-lg border-0 bg-blue-100 px-3 py-2 text-sm text-blue-700 disabled:opacity-50";

export default function ManagementPage({
  title,
  description,
  list,
  columns,
  searchKeys = ["id"],
  statuses = [],
  actions = [],
  serverPagination = false,
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);

  const loader = useCallback(async () => {
    const response = await list(
      serverPagination
        ? {
            page,
            page_size: 10,
            search: search.trim() || undefined,
            status: status || undefined,
          }
        : undefined
    );

    return response.data;
  }, [list, serverPagination, page, search, status]);

  const { data, loading, error, reload } = useAsyncData(loader);

  const keyword = search.trim().toLocaleLowerCase("vi-VN");

  const rows = serverPagination
    ? data?.items ?? []
    : (Array.isArray(data) ? data : []).filter(row =>
        searchKeys.some(key =>
          String(row[key] ?? "")
            .toLocaleLowerCase("vi-VN")
            .includes(keyword)
        ) && (!status || row.status === status)
      );

  const totalItems = serverPagination
    ? data?.total ?? 0
    : rows.length;

  const totalPages = Math.max(
    1,
    serverPagination
      ? data?.total_pages ?? 1
      : Math.ceil(totalItems / 10)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleRows = serverPagination
    ? rows
    : rows.slice((currentPage - 1) * 10, currentPage * 10);

  async function openAction(action, row) {
    if (busy) return;

    setValue("");
    setDetail(null);

    if (action.detail) {
      setBusy(true);

      try {
        const response = await action.detail(row);
        setDetail(response.data);
        setSelected({ action, row });
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setBusy(false);
      }
    } else {
      setSelected({ action, row });
    }
  }

  async function execute(event) {
    event.preventDefault();

    if (!selected || busy) return;

    setBusy(true);

    try {
      await selected.action.run(selected.row, value.trim());

      toast.success("Thao tác thành công");
      setSelected(null);
      setPage(1);
      reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const tableColumns = [
    ...columns,
    {
      key: "actions",
      label: "Thao tác",
      render: row => (
        <div className="flex flex-wrap gap-2">
          {actions
            .filter(action => !action.when || action.when(row))
            .map(action => (
              <button
                key={action.label}
                type="button"
                disabled={busy}
                className={buttonClass}
                onClick={() => openAction(action, row)}
              >
                {action.label}
              </button>
            ))}
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-5">
      <PageHeader
        title={title}
        description={description}
        actions={
          <button
            type="button"
            disabled={loading || busy}
            onClick={reload}
            className={buttonClass}
          >
            Làm mới
          </button>
        }
      />

      <div className="min-w-0 space-y-4 rounded-xl bg-white p-4">
        <div className="flex flex-wrap gap-3">
          <SearchBar
            value={search}
            placeholder="Tìm kiếm..."
            onChange={next => {
              setSearch(next);
              setPage(1);
            }}
          />

          {!!statuses.length && (
            <select
              aria-label="Lọc trạng thái"
              value={status} name="status"
              onChange={event => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 p-3"
            >
              <option value="">Tất cả trạng thái</option>
              {statuses.map(item => (
                <option key={item} value={item}>
                  {getStatusLabel(item)}
                </option>
              ))}
            </select>
          )}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorState
            message={getErrorMessage(error)}
            onRetry={reload}
          />
        ) : (
          <>
            <DataTable columns={tableColumns} rows={visibleRows} />

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <FormModal
        open={!!selected}
        title={selected?.action.label ?? ""}
        busy={busy}
        onClose={() => setSelected(null)}
      >
        {selected && (
          selected.action.detail ? (
            <div className="space-y-4">
              {selected.action.renderDetail(detail)}
            </div>
          ) : (
            <form onSubmit={execute} className="space-y-4">
              <p>
                Xác nhận {selected.action.label.toLowerCase()}
                {" "}bản ghi #{selected.row.id}?
              </p>

              {selected.action.inputLabel && (
                <label className="block">
                  {selected.action.inputLabel}
                  <input
                    value={value} name="action_value"
                    onChange={event => setValue(event.target.value)}
                    maxLength={150}
                    disabled={busy}
                    className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                  />
                </label>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setSelected(null)}
                  className={buttonClass}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                >
                  {busy ? "Đang xử lý..." : "Xác nhận"}
                </button>
              </div>
            </form>
          )
        )}
      </FormModal>
    </section>
  );
}
