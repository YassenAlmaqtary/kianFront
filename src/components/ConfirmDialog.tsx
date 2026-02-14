import React from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import { getHeaderGradient } from './ui/theme';
import type { SectionColor } from './ui/theme';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmButtonColor?: 'red' | 'blue' | 'green' | 'orange';
  isLoading?: boolean;
  isRTL?: boolean;
  icon?: React.ReactNode;
  /** قسم القائمة: محاسبة (أخضر)، مخزون (أحمر)، إعدادات (أسود) - يحدد لون هيدر النافذة */
  section?: SectionColor | null;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  isRTL = false,
  confirmButtonColor = 'red',
  isLoading = false,
  icon,
  section,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const headerGradient = section
    ? getHeaderGradient(section)
    : confirmButtonColor === 'red'
      ? 'bg-gradient-to-r from-red-500 to-red-600'
      : confirmButtonColor === 'blue'
        ? 'bg-gradient-to-r from-blue-500 to-blue-600'
        : confirmButtonColor === 'green'
          ? 'bg-gradient-to-r from-green-500 to-green-600'
          : 'bg-gradient-to-r from-orange-500 to-orange-600';

  const handleConfirm = async () => {
    try {
      await onConfirm();
      // بعد اكتمال العملية بنجاح، سيتم إغلاق الـ dialog من خلال تغيير isOpen
    } catch (error) {
      // في حالة الخطأ، لا نغلق الـ dialog حتى يرى المستخدم رسالة الخطأ
      console.error('Error in confirm action:', error);
    }
  };

  const buttonColors = {
    red: 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700',
    blue: 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
    green: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700',
    orange: 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700',
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          onClose();
        }
      }}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - لون حسب القسم إن وُجد، وإلا حسب confirmButtonColor */}
        <div className={`${headerGradient} p-6 text-white rounded-t-2xl`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                {icon || <AlertTriangle className="w-6 h-6" />}
              </div>
              <h3 className="text-xl font-bold">{title}</h3>
            </div>
            {!isLoading && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-700 dark:text-slate-300 text-base leading-relaxed mb-6">
            {message}
          </p>

          {/* Warning Message */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-amber-800 dark:text-amber-300">
                {isRTL 
                  ? 'هذا الإجراء لا يمكن التراجع عنه.'
                  : 'This action cannot be undone.'}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className={`flex gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button
              onClick={handleConfirm}
              disabled={isLoading}
              className={`flex-1 ${buttonColors[confirmButtonColor]} text-white px-6 py-3 rounded-lg font-medium transition-all shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isLoading 
                  ? (isRTL ? 'جاري الحذف...' : 'Deleting...')
                  : (confirmText || (isRTL ? 'تأكيد' : 'Confirm'))
                }
              </span>
            </button>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 px-6 py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {cancelText || (isRTL ? 'إلغاء' : 'Cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

