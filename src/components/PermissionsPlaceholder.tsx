import React from 'react';
import { X, Zap } from 'lucide-react';

interface PermissionsPlaceholderProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  titleAr: string;
  titleEn: string;
  onClose: () => void;
}

export function PermissionsPlaceholder({
  language,
  isDarkMode,
  titleAr,
  titleEn,
  onClose,
}: PermissionsPlaceholderProps) {
  const isRTL = language === 'ar';
  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div
        className={`w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${
          isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
        } border-2`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            {isRTL ? titleAr : titleEn}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-12 text-center">
          <div className="inline-flex p-4 rounded-2xl bg-amber-100 dark:bg-amber-900/30 mb-6">
            <Zap className="w-16 h-16 text-amber-500" />
          </div>
          <p className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
            {isRTL ? 'جاري التجهيز' : 'Coming Soon'}
          </p>
          <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {isRTL ? 'سيتم تفعيل هذا القسم عند ربط API' : 'This section will be enabled when API is connected'}
          </p>
        </div>
      </div>
    </div>
  );
}
