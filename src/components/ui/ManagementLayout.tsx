import React from 'react';
import { Search } from 'lucide-react';
import { overlay, modalCard, managementMaxWidth, contentPadding, searchInput, tableCard, errorAlert } from './theme';

interface ManagementLayoutProps {
  /** محتوى الهيدر (عنوان + زر إضافة + إغلاق) */
  header: React.ReactNode;
  /** قيمة حقل البحث */
  searchValue: string;
  /** تغيير البحث */
  onSearchChange: (value: string) => void;
  /** placeholder البحث */
  searchPlaceholder: string;
  /** اتجاه الصفحة */
  isRTL: boolean;
  /** رسالة الخطأ إن وجدت (نص أو محتوى مخصص كزر إعادة تسجيل الدخول) */
  error?: string | React.ReactNode | null;
  /** المحتوى الرئيسي (عادة الجدول داخل بطاقة) */
  children: React.ReactNode;
  /** تذييل اختياري (مثل عدد السجلات) */
  footer?: React.ReactNode;
  /** النقر خارج المحتوى يغلق (مثلاً يعيد للقائمة) */
  onClose?: () => void;
  /** محتوى اختياري يظهر تحت الهيدر (مثل شريط التبويبات) */
  topContent?: React.ReactNode;
  /** إخفاء شريط البحث (مثلاً عند تبويب آخر) */
  hideSearch?: boolean;
}

export function ManagementLayout({
  header,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  isRTL,
  error,
  children,
  footer,
  onClose,
  topContent,
  hideSearch = false,
}: ManagementLayoutProps) {
  return (
    <div
      className={overlay}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div
        className={`${modalCard} ${managementMaxWidth} mx-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        {header}
        {topContent}
        <div className={`flex-1 overflow-y-auto ${contentPadding}`}>
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            {!hideSearch && (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex-1 min-w-0 max-w-md">
                  <div className="relative">
                    <Search
                      className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-slate-500`}
                    />
                    <input
                      type="text"
                      placeholder={searchPlaceholder}
                      value={searchValue}
                      onChange={(e) => onSearchChange(e.target.value)}
                      className={searchInput(isRTL)}
                      dir={isRTL ? 'rtl' : 'ltr'}
                    />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className={typeof error === 'string' ? errorAlert : undefined}>
                {typeof error === 'string' ? <span>{error}</span> : error}
              </div>
            )}

            <div className={tableCard}>
              {children}
            </div>

            {footer && (
              <div className="text-sm text-gray-600 dark:text-slate-400 flex items-center justify-between gap-4 flex-wrap">
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
