import { CheckCircle2, X } from 'lucide-react';

export default function SuccessToast({ open, title, message, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed right-4 top-20 z-50 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-md border border-emerald-200 bg-white shadow-soft">
      <div className="flex items-start gap-3 p-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-black text-slate-950">{title}</p>
          {message && <p className="mt-1 text-sm leading-5 text-slate-600">{message}</p>}
        </div>
        <button className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" onClick={onClose} title="Close">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="h-1 bg-emerald-600" />
    </div>
  );
}

