import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useEffect } from 'react';
import { useToastStore } from '../../store/toastStore.js';
import { Button } from './Button.jsx';

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info
};

export function ToastHost() {
  const { toasts, remove } = useToastStore();

  return (
    <div className="fixed right-4 top-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => remove(toast.id)} />
      ))}
    </div>
  );
}

function Toast({ toast, onClose }) {
  const Icon = icons[toast.type] || Info;
  useEffect(() => {
    const timer = window.setTimeout(onClose, 4000);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="glass-panel flex items-start gap-3 rounded-xl p-4 shadow-glow">
      <Icon className={toast.type === 'error' ? 'mt-0.5 h-5 w-5 text-red-300' : 'mt-0.5 h-5 w-5 text-ember'} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-white">{toast.title}</p>
        {toast.message && <p className="mt-1 text-sm text-zinc-400">{toast.message}</p>}
      </div>
      <Button variant="ghost" size="sm" onClick={onClose} aria-label="Dismiss notification">
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
