import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastProps {
  toast: Toast;
  onClose: (id: string) => void;
  language?: 'ar' | 'en';
}

const toastIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Info,
};

const toastColors = {
  success: {
    bg: 'from-green-500 to-emerald-600',
    icon: 'text-green-400',
    border: 'border-green-500/50',
  },
  error: {
    bg: 'from-red-500 to-rose-600',
    icon: 'text-red-400',
    border: 'border-red-500/50',
  },
  warning: {
    bg: 'from-amber-500 to-orange-600',
    icon: 'text-orange-400',
    border: 'border-orange-500/50',
  },
  info: {
    bg: 'from-cyan-500 to-blue-600',
    icon: 'text-cyan-400',
    border: 'border-cyan-500/50',
  },
};

export function ToastItem({ toast, onClose, language = 'ar' }: ToastProps) {
  const [isExiting, setIsExiting] = useState(false);
  const Icon = toastIcons[toast.type];
  const colors = toastColors[toast.type];
  const isRTL = language === 'ar';

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, toast.duration || 5000);

    return () => clearTimeout(timer);
  }, [toast.duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose(toast.id);
    }, 300);
  };

  return (
    <div
      className={`flex items-start gap-3 min-w-[300px] max-w-md p-4 rounded-xl shadow-2xl border backdrop-blur-xl transition-all duration-300 ${
        isExiting
          ? 'opacity-0 translate-x-full'
          : 'opacity-100 translate-x-0'
      } bg-slate-800/95 ${colors.border}`}
      style={{
        animation: isExiting ? 'slideOut 0.3s ease-in' : 'slideIn 0.3s ease-out',
      }}
    >
      <div className={`flex-shrink-0 ${colors.icon}`}>
        <Icon className="w-6 h-6" />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-white font-bold mb-1">{toast.title}</h4>
        {toast.message && (
          <p className="text-slate-300 text-sm">{toast.message}</p>
        )}
      </div>

      <button
        onClick={handleClose}
        className="flex-shrink-0 text-slate-400 hover:text-white transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        className={`absolute bottom-0 ${isRTL ? 'right-0' : 'left-0'} h-1 bg-gradient-to-r ${colors.bg} rounded-b-xl`}
        style={{
          width: '100%',
          animation: `progress ${(toast.duration || 5000) / 1000}s linear`,
        }}
      />
    </div>
  );
}

interface ToastContainerProps {
  language?: 'ar' | 'en';
}

export function ToastContainer({ language = 'ar' }: ToastContainerProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const handleToast = (event: CustomEvent<Toast>) => {
      const newToast = { ...event.detail, id: Date.now().toString() };
      setToasts((prev) => [...prev, newToast]);
    };

    window.addEventListener('showToast' as any, handleToast);
    return () => window.removeEventListener('showToast' as any, handleToast);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const isRTL = language === 'ar';

  return (
    <div
      className={`fixed top-4 ${isRTL ? 'left-4' : 'right-4'} z-[9999] flex flex-col gap-3 pointer-events-none`}
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onClose={removeToast} language={language} />
        </div>
      ))}
    </div>
  );
}

export const showToast = (toast: Omit<Toast, 'id'>) => {
  const event = new CustomEvent('showToast', { detail: toast });
  window.dispatchEvent(event);
};
