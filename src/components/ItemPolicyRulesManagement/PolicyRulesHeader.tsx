import React from 'react';
import { Settings, X } from 'lucide-react';
import { button, getHeaderGradient } from '../ui/theme';

interface PolicyRulesHeaderProps {
  language: 'ar' | 'en';
  onClose: () => void;
}

export function PolicyRulesHeader({ language, onClose }: PolicyRulesHeaderProps) {
  const isRTL = language === 'ar';
  const gradient = getHeaderGradient('inventory');
  return (
    <div className={`${gradient} p-6 text-white ${isRTL ? 'text-right' : 'text-left'}`}>
      <div className={`flex items-center justify-between gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className="flex items-center gap-4 min-w-0">
          <div className="p-3 bg-white/20 rounded-xl flex-shrink-0">
            <Settings className="w-8 h-8" />
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-bold truncate">
              {isRTL ? 'قواعد سياسات محاسبة الأصناف' : 'Rules of Item Accounting Policies'}
            </h2>
            <p className="text-sm opacity-90 mt-1 truncate">
              {isRTL ? 'تعريف قواعد المحاسبة لكل سياسة' : 'Define accounting rules per policy'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`${button.icon} text-white flex-shrink-0`}
          aria-label={isRTL ? 'إغلاق' : 'Close'}
        >
          <X className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
