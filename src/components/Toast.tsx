import React from 'react';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastProps {
  toasts: ToastMessage[];
}

export const Toast: React.FC<ToastProps> = ({ toasts }) => {
  return (
    <div className="fixed top-4 right-4 z-[10001] flex flex-col gap-3 pointer-events-none">
      {toasts.map(toast => {
        const bg =
          toast.type === 'success'
            ? 'bg-emerald-600'
            : toast.type === 'error'
            ? 'bg-rose-600'
            : 'bg-slate-800';

        return (
          <div
            key={toast.id}
            className={`${bg} text-white px-5 py-3 rounded-lg shadow-xl font-semibold text-sm pointer-events-auto transition-all duration-300 transform translate-y-0 opacity-100 flex items-center gap-2`}
          >
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
};
