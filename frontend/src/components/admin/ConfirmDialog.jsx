import FormModal from "@/components/admin/FormModal";

export default function ConfirmDialog({
  open, title = "Xác nhận thao tác", message,
  onConfirm, onCancel, busy = false
}) {
  return (
    <FormModal open={open} title={title} onClose={onCancel} busy={busy}>
      <p className="mt-0 text-slate-600">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-2 sm:gap-3">
        <button type="button" disabled={busy} onClick={onCancel}
          className="cursor-pointer rounded-lg border-0 bg-slate-200 px-4 py-2">
          Hủy
        </button>
        <button type="button" disabled={busy} onClick={onConfirm}
          className="cursor-pointer rounded-lg border-0 bg-red-600 px-4 py-2 text-white disabled:opacity-50">
          {busy ? "Đang xử lý..." : "Xác nhận"}
        </button>
      </div>
    </FormModal>
  );
}
