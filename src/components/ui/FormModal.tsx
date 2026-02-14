import React from 'react';
import { X } from 'lucide-react';
import { Modal } from './Modal';
import { button, getHeaderGradient } from './theme';
import type { SectionColor } from './theme';

interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /** عرض أقصى: sm (max-w-2xl), md (max-w-3xl), lg (max-w-5xl) */
  size?: 'sm' | 'md' | 'lg';
  dir?: 'rtl' | 'ltr';
  /** محتوى النموذج (بدون الهيدر والأزرار) */
  footer?: React.ReactNode;
  /** قسم القائمة: محاسبة (أخضر)، مخزون (أحمر)، إعدادات (أسود) */
  section?: SectionColor | null;
  /** طبقة overlay إضافية (مثل z-[60] عند فتح النموذج داخل نافذة أخرى) */
  overlayClassName?: string;
}

const sizeClasses = {
  sm: 'max-w-2xl',
  md: 'max-w-3xl',
  lg: 'max-w-5xl',
};

export function FormModal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  dir = 'ltr',
  footer,
  section,
  overlayClassName,
}: FormModalProps) {
  const gradient = getHeaderGradient(section);
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth={sizeClasses[size]} dir={dir} overlayClassName={overlayClassName}>
      <div className={`${gradient} p-6 text-white ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl sm:text-2xl font-bold truncate">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className={`${button.icon} flex-shrink-0 text-white`}
            aria-label={dir === 'rtl' ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className={`flex flex-col flex-1 overflow-y-auto ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
        {children}
        {footer && (
          <div className={`flex gap-3 p-6 pt-4 border-t border-gray-200 dark:border-slate-700 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            {footer}
          </div>
        )}
      </div>
    </Modal>
  );
}
