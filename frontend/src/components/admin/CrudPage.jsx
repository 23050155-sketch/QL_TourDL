import { useState, useCallback } from "react";
import { Plus, Pencil, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import SearchBar from "@/components/admin/SearchBar";
import Pagination from "@/components/admin/Pagination";
import FormModal from "@/components/admin/FormModal";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorState";

import useAsyncData from "@/hooks/useAsyncData";
import usePagination from "@/hooks/usePagination";
import { getErrorMessage } from "@/utils/formatters";
import { getStatusLabel } from "@/utils/statusUtils";

const inputClass =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

const primaryClass =
  "flex cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-blue-600 px-4 py-2.5 text-sm text-white disabled:opacity-50";

export default function CrudPage({
  title,
  description,
  entityName,
  list,
  create,
  update,
  remove,
  fields,
  columns,
  searchKeys,
  statuses = [],
  removeLabel = "Xóa",
  loadOptions,
  validate,
  extraActions,
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [editor, setEditor] = useState(null);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loader = useCallback(async () => {
    const [response, options] = await Promise.all([
      list(),
      loadOptions ? loadOptions() : Promise.resolve({})
    ]);

    if (!Array.isArray(response.data)) {
      throw new Error("Invalid list response");
    }

    return { rows: response.data, options };
  }, [list, loadOptions]);

  const { data, loading, error, reload } = useAsyncData(loader);

  const keyword = search.trim().toLocaleLowerCase("vi-VN");

  const filtered = (data?.rows ?? []).filter(row => {
    const matchesSearch = searchKeys.some(key =>
      String(row[key] ?? "")
        .toLocaleLowerCase("vi-VN")
        .includes(keyword)
    );

    return matchesSearch && (!status || row.status === status);
  });

  const pagination = usePagination(filtered, 10);

  function openEditor(row = null) {
    const values = {};

    fields.forEach(field => {
      values[field.name] =
        row?.[field.name] ?? field.defaultValue ?? "";
    });

    setEditor({ row, values });
  }

  function changeField(name, value) {
    setEditor(previous => ({
      ...previous,
      values: { ...previous.values, [name]: value }
    }));
  }

  async function save(event) {
    event.preventDefault();
    if (!editor || busy) return;

    const payload = {};

    for (const field of fields) {
      if (field.editOnly && !editor.row) continue;

      const raw = editor.values[field.name];

      if (raw === "" && !field.required) {
        payload[field.name] = null;
      } else if (field.type === "number" || field.numeric) {
        payload[field.name] = Number(raw);
      } else {
        payload[field.name] =
          typeof raw === "string" ? raw.trim() : raw;
      }
    }

    const validationError = validate?.(payload);

    if (validationError) {
      toast.error(validationError);
      return;
    }

    setBusy(true);

    try {
      if (editor.row) {
        await update(editor.row.id, payload);
      } else {
        await create(payload);
      }

      toast.success(
        editor.row ? "Cập nhật thành công" : "Thêm mới thành công"
      );

      setEditor(null);
      reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function confirmRemove() {
    if (!target || busy) return;

    setBusy(true);

    try {
      await remove(target.id);
      toast.success("Thao tác thành công");
      setTarget(null);
      reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const tableColumns = [
    ...columns.map(column => ({
      ...column,
      render: column.render
        ? row => column.render(row, data?.options ?? {})
        : undefined
    })),
    {
      key: "actions",
      label: "Thao tác",
      render: row => (
        <div className="flex items-center gap-2">
          {extraActions?.(row)}

          <button
            type="button"
            title="Chỉnh sửa"
            aria-label={`Chỉnh sửa ${entityName} ${row.id}`}
            onClick={() => openEditor(row)}
            className="cursor-pointer rounded-lg border-0 bg-blue-100 p-2 text-blue-700"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            title={removeLabel}
            aria-label={`${removeLabel} ${entityName} ${row.id}`}
            onClick={() => setTarget(row)}
            className="cursor-pointer rounded-lg border-0 bg-red-100 p-2 text-red-700"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <section className="space-y-5">
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <button
              type="button"
              onClick={reload}
              disabled={loading || busy}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-solid border-slate-300 bg-white px-4 py-2.5"
            >
              <RefreshCw size={16} /> Làm mới
            </button>

            <button
              type="button"
              disabled={loading || !!error || busy}
              onClick={() => openEditor()}
              className={primaryClass}
            >
              <Plus size={18} /> Thêm mới
            </button>
          </>
        }
      />

      {loading ? <LoadingSpinner /> : error ? (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={reload}
        />
      ) : (
        <div className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-3">
            <SearchBar
              value={search}
              placeholder={`Tìm kiếm ${entityName}...`}
              onChange={value => {
                setSearch(value);
                pagination.resetPage();
              }}
            />

            {!!statuses.length && (
              <select
                aria-label="Lọc trạng thái"
                value={status} name="status"
                onChange={event => {
                  setStatus(event.target.value);
                  pagination.resetPage();
                }}
                className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-3"
              >
                <option value="">Tất cả trạng thái</option>
                {statuses.map(value => (
                  <option key={value} value={value}>
                    {getStatusLabel(value)}
                  </option>
                ))}
              </select>
            )}
          </div>

          <DataTable
            columns={tableColumns}
            rows={pagination.paginatedItems}
          />

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalItems}
            onPageChange={pagination.setPage}
          />
        </div>
      )}

      <FormModal
        open={!!editor}
        title={`${editor?.row ? "Chỉnh sửa" : "Thêm mới"} ${entityName}`}
        onClose={() => setEditor(null)}
        busy={busy}
      >
        {editor && (
          <form onSubmit={save} className="space-y-4">
            {fields
              .filter(field => !field.editOnly || editor.row)
              .map(field => {
                const options = field.optionsKey
                  ? data?.options?.[field.optionsKey] ?? []
                  : field.options ?? [];

                const props = {
                  id: `field-${field.name}`,
                  value: editor.values[field.name],
                  required: !!field.required,
                  disabled: busy,
                  onChange: event =>
                    changeField(field.name, event.target.value),
                  className: inputClass
                };

                return (
                  <div key={field.name}>
                    <label
                      htmlFor={props.id}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      {field.label}
                      {field.required && " *"}
                    </label>

                    {field.type === "textarea" ? (
                      <textarea
                        {...props}
                        rows={4}
                        maxLength={field.maxLength}
                      />
                    ) : field.type === "select" ? (
                      <select {...props}>
                        <option value="">-- Chọn --</option>
                        {options.map(option => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        {...props}
                        type={field.type ?? "text"}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        minLength={field.minLength}
                        maxLength={field.maxLength}
                      />
                    )}
                  </div>
                );
              })}

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditor(null)}
                className="cursor-pointer rounded-lg border-0 bg-slate-200 px-4 py-2.5"
              >
                Hủy
              </button>

              <button
                type="submit"
                disabled={busy}
                className={primaryClass}
              >
                {busy ? "Đang lưu..." : "Lưu dữ liệu"}
              </button>
            </div>
          </form>
        )}
      </FormModal>

      <ConfirmDialog
        open={!!target}
        title={`${removeLabel} ${entityName}`}
        message={`Bạn có chắc chắn muốn ${removeLabel.toLowerCase()} bản ghi #${target?.id ?? ""}?`}
        onConfirm={confirmRemove}
        onCancel={() => setTarget(null)}
        busy={busy}
      />
    </section>
  );
}
