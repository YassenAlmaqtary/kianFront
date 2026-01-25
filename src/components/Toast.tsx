import React, { useEffect, useState, createContext, useContext, useCallback } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X, Sparkles } from 'lucide-react';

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
    bgLight: 'bg-gradient-to-r from-green-500/10 to-emerald-500/10',
    icon: 'text-green-500',
    iconBg: 'bg-green-500/20',
    border: 'border-green-500/30',
    progress: 'from-green-400 to-emerald-500',
  },
  error: {
    bg: 'from-red-500 to-rose-600',
    bgLight: 'bg-gradient-to-r from-red-500/10 to-rose-500/10',
    icon: 'text-red-500',
    iconBg: 'bg-red-500/20',
    border: 'border-red-500/30',
    progress: 'from-red-400 to-rose-500',
  },
  warning: {
    bg: 'from-amber-500 to-orange-600',
    bgLight: 'bg-gradient-to-r from-amber-500/10 to-orange-500/10',
    icon: 'text-amber-500',
    iconBg: 'bg-amber-500/20',
    border: 'border-amber-500/30',
    progress: 'from-amber-400 to-orange-500',
  },
  info: {
    bg: 'from-blue-500 to-cyan-600',
    bgLight: 'bg-gradient-to-r from-blue-500/10 to-cyan-500/10',
    icon: 'text-blue-500',
    iconBg: 'bg-blue-500/20',
    border: 'border-blue-500/30',
    progress: 'from-blue-400 to-cyan-500',
  },
};

export function ToastItem({ toast, onClose, language = 'ar' }: ToastProps) {
  const [isExiting, setIsExiting] = useState(false);
  const [isEntering, setIsEntering] = useState(true);
  const Icon = toastIcons[toast.type];
  const colors = toastColors[toast.type];
  const isRTL = language === 'ar';

  useEffect(() => {
    // إزالة حالة الدخول بعد الأنيميشن
    const enterTimer = setTimeout(() => setIsEntering(false), 400);
    
    const timer = setTimeout(() => {
      handleClose();
    }, toast.duration || 4000);

    return () => {
      clearTimeout(timer);
      clearTimeout(enterTimer);
    };
  }, [toast.duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose(toast.id);
    }, 300);
  };

  return (
    <div
      className={`relative flex items-start gap-4 min-w-[320px] max-w-md p-4 rounded-2xl shadow-2xl border-2 backdrop-blur-xl transition-all duration-300 overflow-hidden ${
        isExiting
          ? `opacity-0 ${isRTL ? '-translate-x-full' : 'translate-x-full'} scale-95`
          : isEntering
          ? `opacity-0 ${isRTL ? '-translate-x-8' : 'translate-x-8'} scale-95`
          : 'opacity-100 translate-x-0 scale-100'
      } bg-white dark:bg-slate-900 ${colors.border}`}
    >
      {/* خلفية متدرجة خفيفة */}
      <div className={`absolute inset-0 ${colors.bgLight} opacity-50`} />
      
      {/* أيقونة مع خلفية */}
      <div className={`relative flex-shrink-0 p-2.5 rounded-xl ${colors.iconBg}`}>
        <Icon className={`w-6 h-6 ${colors.icon}`} />
        {toast.type === 'success' && (
          <Sparkles className={`absolute -top-1 -right-1 w-3 h-3 ${colors.icon} animate-pulse`} />
        )}
      </div>

      {/* المحتوى */}
      <div className="relative flex-1 min-w-0 pt-0.5">
        <h4 className="text-gray-900 dark:text-white font-bold text-base mb-0.5">{toast.title}</h4>
        {toast.message && (
          <p className="text-gray-600 dark:text-slate-400 text-sm leading-relaxed">{toast.message}</p>
        )}
      </div>

      {/* زر الإغلاق */}
      <button
        onClick={handleClose}
        className="relative flex-shrink-0 p-1.5 text-gray-400 hover:text-gray-600 dark:text-slate-500 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all duration-200"
      >
        <X className="w-4 h-4" />
      </button>

      {/* شريط التقدم */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 dark:bg-slate-800 rounded-b-2xl overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${colors.progress} rounded-b-2xl`}
          style={{
            animation: `progress ${(toast.duration || 4000) / 1000}s linear forwards`,
          }}
        />
      </div>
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
      const newToast = { ...event.detail, id: Date.now().toString() + Math.random().toString(36).substr(2, 9) };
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
      className={`fixed top-6 ${isRTL ? 'left-6' : 'right-6'} z-[9999] flex flex-col gap-4 pointer-events-none`}
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onClose={removeToast} language={language} />
        </div>
      ))}
    </div>
  );
}

// ============================================
// دوال عرض التنبيهات الأساسية
// ============================================

export const showToast = (toast: Omit<Toast, 'id'>) => {
  const event = new CustomEvent('showToast', { detail: toast });
  window.dispatchEvent(event);
};

// ============================================
// دوال مساعدة موحدة للتنبيهات
// ============================================

export const toast = {
  /**
   * تنبيه نجاح
   */
  success: (title: string, message?: string, duration?: number) => {
    showToast({ type: 'success', title, message, duration: duration || 4000 });
  },

  /**
   * تنبيه خطأ
   */
  error: (title: string, message?: string, duration?: number) => {
    showToast({ type: 'error', title, message, duration: duration || 5000 });
  },

  /**
   * تنبيه تحذير
   */
  warning: (title: string, message?: string, duration?: number) => {
    showToast({ type: 'warning', title, message, duration: duration || 4500 });
  },

  /**
   * تنبيه معلومات
   */
  info: (title: string, message?: string, duration?: number) => {
    showToast({ type: 'info', title, message, duration: duration || 4000 });
  },

  // ============================================
  // رسائل موحدة جاهزة للاستخدام (عربي)
  // ============================================

  /**
   * تم الحفظ بنجاح
   */
  saveSuccess: (itemName?: string) => {
    showToast({
      type: 'success',
      title: 'تم الحفظ بنجاح',
      message: itemName ? `تم حفظ ${itemName} بنجاح` : 'تم حفظ البيانات بنجاح',
      duration: 3500,
    });
  },

  /**
   * تم التحديث بنجاح
   */
  updateSuccess: (itemName?: string) => {
    showToast({
      type: 'success',
      title: 'تم التحديث بنجاح',
      message: itemName ? `تم تحديث ${itemName} بنجاح` : 'تم تحديث البيانات بنجاح',
      duration: 3500,
    });
  },

  /**
   * تم الحذف بنجاح
   */
  deleteSuccess: (itemName?: string) => {
    showToast({
      type: 'success',
      title: 'تم الحذف بنجاح',
      message: itemName ? `تم حذف ${itemName} بنجاح` : 'تم حذف البيانات بنجاح',
      duration: 3500,
    });
  },

  /**
   * تم الإضافة بنجاح
   */
  addSuccess: (itemName?: string) => {
    showToast({
      type: 'success',
      title: 'تمت الإضافة بنجاح',
      message: itemName ? `تم إضافة ${itemName} بنجاح` : 'تمت إضافة البيانات بنجاح',
      duration: 3500,
    });
  },

  /**
   * خطأ في الحفظ
   */
  saveError: (errorMessage?: string) => {
    showToast({
      type: 'error',
      title: 'خطأ في الحفظ',
      message: errorMessage || 'حدث خطأ أثناء حفظ البيانات. يرجى المحاولة مرة أخرى.',
      duration: 5000,
    });
  },

  /**
   * خطأ في التحميل
   */
  loadError: (errorMessage?: string) => {
    showToast({
      type: 'error',
      title: 'خطأ في التحميل',
      message: errorMessage || 'حدث خطأ أثناء تحميل البيانات. يرجى المحاولة مرة أخرى.',
      duration: 5000,
    });
  },

  /**
   * خطأ في الحذف
   */
  deleteError: (errorMessage?: string) => {
    showToast({
      type: 'error',
      title: 'خطأ في الحذف',
      message: errorMessage || 'حدث خطأ أثناء حذف البيانات. يرجى المحاولة مرة أخرى.',
      duration: 5000,
    });
  },

  /**
   * خطأ في الاتصال
   */
  connectionError: () => {
    showToast({
      type: 'error',
      title: 'خطأ في الاتصال',
      message: 'فشل الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت.',
      duration: 5000,
    });
  },

  /**
   * خطأ في المصادقة
   */
  authError: () => {
    showToast({
      type: 'error',
      title: 'خطأ في المصادقة',
      message: 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.',
      duration: 5000,
    });
  },

  /**
   * تحذير - حقول مطلوبة
   */
  requiredFields: () => {
    showToast({
      type: 'warning',
      title: 'حقول مطلوبة',
      message: 'يرجى ملء جميع الحقول المطلوبة قبل المتابعة.',
      duration: 4000,
    });
  },

  /**
   * معلومات - جاري التحميل
   */
  loading: (message?: string) => {
    showToast({
      type: 'info',
      title: 'جاري التحميل',
      message: message || 'يرجى الانتظار...',
      duration: 2000,
    });
  },
};
