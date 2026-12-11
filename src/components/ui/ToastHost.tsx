import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useUiStore } from '../../store/useUiStore';

export function ToastHost() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);
  const openCart = useUiStore((s) => s.openCart);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 max-w-sm w-full px-4 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center justify-between gap-3 bg-[var(--ink)] text-[var(--bg)] px-6 py-3.5 text-sm font-semibold shadow-2xl rounded-full"
        >
          <span>{toast.message}</span>
          <div className="flex items-center gap-2 shrink-0">
            {toast.message.toLowerCase().includes('bag') && (
              <Link
                to="/cart"
                onClick={() => openCart()}
                className="text-[#C9A24B] font-semibold uppercase underline underline-offset-4"
              >
                View cart
              </Link>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#A3A3A3] hover:text-[#F5F2EC] min-h-[28px] min-w-[28px] inline-flex items-center justify-center"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
