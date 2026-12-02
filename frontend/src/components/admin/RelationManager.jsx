import { useState } from "react";
import { toast } from "sonner";
import FormModal from "@/components/admin/FormModal";
import { getErrorMessage } from "@/utils/formatters";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white p-2";

const buttonClass =
  "rounded-lg bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-50";

export default function RelationManager({
  title,
  load,
  loadOptions,
  add,
  remove,
  update,
  itemKey,
  optionLabel,
  ordered = false,
  allowAdd = true,
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState("");
  const [order, setOrder] = useState(1);
  const [draftOrders, setDraftOrders] = useState({});

  async function refresh() {
    const [relations, available] = await Promise.all([
      load(),
      loadOptions(),
    ]);

    setItems(relations.data);
    setOptions(available.data);
    setDraftOrders({});
    setSelected("");

    if (ordered) {
      setOrder(
        Math.max(0, ...relations.data.map(row => row.visit_order)) + 1
      );
    }
  }

  async function execute(task) {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await task();
    } catch (error) {
      setError(getErrorMessage(error));
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function show() {
    setOpen(true);
    setItems([]);
    setOptions([]);
    execute(refresh);
  }

  function mutate(task) {
    execute(async () => {
      await task();
      toast.success("Thao tác thành công");
      await refresh();
    });
  }


  function validateVisitOrder(value, excludeId = null) {
    if (!ordered) return true;

    const number = Number(value);

    let message = "";

    if (
      !Number.isInteger(number) ||
      number < 1 ||
      number > 2147483647
    ) {
      message = "Th\u1ee9 t\u1ef1 tham quan ph\u1ea3i l\u00e0 s\u1ed1 nguy\u00ean d\u01b0\u01a1ng h\u1ee3p l\u1ec7.";
    } else if (
      items.some(
        row =>
          row[itemKey] !== excludeId &&
          Number(row.visit_order) === number
      )
    ) {
      message = `Th\u1ee9 t\u1ef1 tham quan ${number} \u0111\u00e3 \u0111\u01b0\u1ee3c s\u1eed d\u1ee5ng trong tour n\u00e0y.`;
    }

    if (message) {
      setError(message);
      toast.error(message);
      return false;
    }

    return true;
  }

  const availableOptions = options.filter(
    option =>
      !items.some(row => row[itemKey] === option.id) &&
      (!option.status || option.status === "active")
  );

  return (
    <>
      <button
        type="button"
        className={buttonClass}
        onClick={show}
      >
        {title}
      </button>

      <FormModal
        open={open}
        title={title}
        busy={busy}
        onClose={() => setOpen(false)}
      >
        <div className="space-y-4">
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => execute(refresh)}
            className={buttonClass}
          >
            Làm mới
          </button>

          {allowAdd && (
            <form
              className="space-y-3 rounded-lg bg-slate-50 p-3"
              onSubmit={event => {
                event.preventDefault();

                if (!selected) return;
                if (!validateVisitOrder(order)) return;

                mutate(() =>
                  add(Number(selected), Number(order))
                );
              }}
            >
              <label className="block">
                Chọn đối tượng
                <select
                  required
                  value={selected} name="relation_id"
                  disabled={busy}
                  onChange={event => setSelected(event.target.value)}
                  className={inputClass}
                >
                  <option value="">-- Chọn --</option>

                  {availableOptions.map(option => (
                    <option key={option.id} value={option.id}>
                      {optionLabel(option)}
                    </option>
                  ))}
                </select>
              </label>

              {ordered && (
                <label className="block">
                  Thứ tự tham quan
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={order} name="visit_order"
                    disabled={busy}
                    onChange={event => setOrder(event.target.value)}
                    className={inputClass}
                  />
                </label>
              )}

              <button
                type="submit"
                disabled={busy || !selected}
                className={buttonClass}
              >
                Thêm liên kết
              </button>
            </form>
          )}

          <h3 className="font-semibold">
            Danh sách liên kết ({items.length})
          </h3>

          {busy && <p>Đang xử lý dữ liệu...</p>}

          {!busy && !error && items.length === 0 && (
            <p className="text-slate-500">
              Chưa có liên kết.
            </p>
          )}

          {[...items]
            .sort((a, b) =>
              ordered ? a.visit_order - b.visit_order : 0
            )
            .map(row => {
              const id = row[itemKey];
              const option = options.find(item => item.id === id);
              const currentOrder = draftOrders[id] ?? row.visit_order;

              return (
                <div
                  key={id}
                  className="space-y-2 rounded-lg border border-slate-200 p-3"
                >
                  <p className="font-medium">
                    {option ? optionLabel(option) : `#${id}`}
                  </p>

                  {ordered && (
                    <form
                      className="flex flex-wrap items-center gap-2"
                      onSubmit={event => {
                        event.preventDefault();
                        if (!validateVisitOrder(currentOrder, id)) return;

                        mutate(() => update(row, Number(currentOrder)));
                      }}
                    >
                      <label className="flex items-center gap-2">
                        Thứ tự
                        <input
                          type="number"
                          min={1}
                          step={1}
                          required
                          disabled={busy}
                          value={currentOrder} name={`visit_order_${id}`}
                          className="w-20 rounded border p-2"
                          onChange={event =>
                            setDraftOrders(previous => ({
                              ...previous,
                              [id]: event.target.value,
                            }))
                          }
                        />
                      </label>

                      <button
                        type="submit"
                        disabled={busy}
                        className={buttonClass}
                      >
                        Lưu thứ tự
                      </button>
                    </form>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    className="rounded-lg bg-red-100 px-3 py-2 text-red-700"
                    onClick={() => {
                      if (window.confirm("Xác nhận gỡ liên kết này?")) {
                        mutate(() => remove(row));
                      }
                    }}
                  >
                    Gỡ liên kết
                  </button>
                </div>
              );
            })}
        </div>
      </FormModal>
    </>
  );
}
