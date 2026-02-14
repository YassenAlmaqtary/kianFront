import React from 'react';
import { ClipboardCheck, X, FileText } from 'lucide-react';
import { button, getHeaderGradient } from '../ui/theme';

interface InventoryMatchHeaderProps {
  language: 'ar' | 'en';
  onPreviousMatchesClick: () => void;
  onClose?: () => void;
}

export function InventoryMatchHeader({
  language,
  onPreviousMatchesClick,
  onClose,
}: InventoryMatchHeaderProps) {
  const isRTL = language === 'ar';
  const gradient = getHeaderGradient('inventory');

  return (
    <div className={`${gradient} p-6 text-white ${isRTL ? 'text-right' : 'text-left'}`}>
      <div className={`flex items-center justify-between gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className="flex items-center gap-4 min-w-0">
          <div className="p-3 bg-white/20 rounded-xl flex-shrink-0">
            <ClipboardCheck className="w-8 h-8" />
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-bold truncate">
              {isRTL ? 'مطابقة الأصناف المجرودة' : 'Matching Inventoried Items'}
            </h2>
            <p className="text-sm opacity-90 mt-1 truncate">
              {isRTL ? 'إدخال الكميات المجرودة وحفظ المطابقة' : 'Enter inventoried quantities and save match'}
            </p>
          </div>
        </div>
        <div className={`flex items-center gap-2 flex-shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button
            type="button"
            onClick={onPreviousMatchesClick}
            className={`${button.headerAction} whitespace-nowrap gap-2`}
          >
            <FileText className="w-5 h-5" />
            <span>{isRTL ? 'تفاصيل المطابقات السابقة' : 'Details of Previous Matches'}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className={`${button.icon} text-white`}
              aria-label={isRTL ? 'إغلاق' : 'Close'}
            >
              <X className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
