import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function FormModal({ open, title, children, onClose, busy = false }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_1rem)] sm:w-[calc(100%_-_2rem)] max-w-2xl overflow-y-auto rounded-xl border-0 bg-white p-0 shadow-xl backdrop:bg-black/50"
    >
      <div className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6 sm:py-4">
        <h2 className="m-0 min-w-0 text-lg font-bold text-slate-800 sm:text-xl">{title}</h2>
        <button type="button" disabled={busy} onClick={onClose}
          aria-label="Đóng biểu mẫu"
          className="shrink-0 cursor-pointer rounded-lg border-0 bg-slate-100 p-2">
          <X size={20} />
        </button>
      </div>
      <div className="min-w-0 p-4 sm:p-6">{children}</div>
    </dialog>
  );
}
