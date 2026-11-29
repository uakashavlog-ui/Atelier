import { useStore } from '../../store/StoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const toneClass =
          toast.type === 'success'
            ? 'bg-on-surface text-white border-l-4 border-status-success'
            : toast.type === 'error'
              ? 'bg-error text-white border-l-4 border-white'
              : 'bg-inverse-surface text-white border-l-4 border-primary-container';
        const iconName =
          toast.type === 'success'
            ? 'check_circle'
            : toast.type === 'error'
              ? 'error'
              : 'info';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl text-body-sm font-medium ${toneClass}`}
          >
            <span className="material-symbols-outlined text-[20px] shrink-0">{iconName}</span>
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-75 hover:opacity-100 p-1 rounded"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
