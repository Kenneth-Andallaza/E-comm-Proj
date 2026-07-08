import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info
};

const styles = {
  success: 'border-emerald-200 bg-white text-emerald-700',
  error: 'border-rose-200 bg-white text-rose-700',
  info: 'border-sky-200 bg-white text-sky-700'
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((items) => items.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(({ type = 'success', title, message, duration = 3200 }) => {
    const id = crypto.randomUUID();
    setToasts((items) => [...items, { id, type, title, message }]);
    window.setTimeout(() => removeToast(id), duration);
    return id;
  }, [removeToast]);

  const value = useMemo(() => ({ showToast, removeToast }), [showToast, removeToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-20 z-50 grid w-[calc(100vw-2rem)] max-w-sm gap-3">
        {toasts.map((toast) => {
          const Icon = icons[toast.type] || icons.info;
          return (
            <div key={toast.id} className={`overflow-hidden rounded-md border shadow-soft ${styles[toast.type] || styles.info}`}>
              <div className="flex items-start gap-3 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-current/10">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-black text-slate-950">{toast.title}</p>
                  {toast.message && <p className="mt-1 text-sm leading-5 text-slate-600">{toast.message}</p>}
                </div>
                <button className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" onClick={() => removeToast(toast.id)} title="Close">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className={`h-1 ${toast.type === 'error' ? 'bg-rose-600' : toast.type === 'info' ? 'bg-sky-600' : 'bg-emerald-600'}`} />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

