import { X } from 'lucide-react';

export default function ConfirmModal({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onCancel
}) {
  if (!open) return null;

  const confirmClass = tone === 'danger'
    ? 'bg-rose-600 text-white hover:bg-rose-700'
    : 'bg-emerald-700 text-white hover:bg-emerald-800';

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-md border border-slate-200 bg-white shadow-soft">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-xl font-black text-slate-950">{title}</h2>
            {message && <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>}
          </div>
          <button className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" onClick={onCancel} title="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex flex-col-reverse gap-2 p-5 sm:flex-row sm:justify-end">
          <button className="btn-secondary" onClick={onCancel}>{cancelLabel}</button>
          <button className={`inline-flex items-center justify-center rounded-md px-4 py-2.5 text-sm font-black transition ${confirmClass}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

