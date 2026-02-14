import React from 'react';
import { Check, FileSpreadsheet, FileText } from 'lucide-react';
import { form, button } from '../ui/theme';

interface InventoryMatchFooterProps {
  language: 'ar' | 'en';
  responsible: string;
  onResponsibleChange: (v: string) => void;
  note: string;
  onNoteChange: (v: string) => void;
  saving: boolean;
  onSave: () => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

export function InventoryMatchFooter({
  language,
  responsible,
  onResponsibleChange,
  note,
  onNoteChange,
  saving,
  onSave,
  onExportExcel,
  onExportPdf,
}: InventoryMatchFooterProps) {
  const isRTL = language === 'ar';

  return (
    <div className="space-y-6">
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {isRTL ? 'المسؤول عن المطابقة:' : 'Responsible for Matching:'}
          </label>
          <input
            type="text"
            value={responsible}
            onChange={(e) => onResponsibleChange(e.target.value)}
            placeholder={isRTL ? 'اسم المسؤول' : 'Responsible name'}
            className={form.input}
          />
        </div>
        <div className="space-y-2 md:col-span-1">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {isRTL ? 'ملاحظة:' : 'Note:'}
          </label>
          <textarea
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder={isRTL ? 'ملاحظات إضافية...' : 'Additional notes...'}
            rows={2}
            className={`${form.input} min-h-[80px] resize-y`}
          />
        </div>
      </div>

      <div className={`flex flex-wrap items-center gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-60 disabled:pointer-events-none"
        >
          {saving ? (
            <span className="animate-pulse">{isRTL ? 'جاري الحفظ...' : 'Saving...'}</span>
          ) : (
            <>
              <Check className="w-5 h-5" />
              <span>{isRTL ? 'حفظ المطابقة المخزنية' : 'Save Inventory Match'}</span>
            </>
          )}
        </button>
        <button type="button" onClick={onExportExcel} className={`${button.secondary} gap-2`}>
          <FileSpreadsheet className="w-5 h-5" />
          {isRTL ? 'التصدير إلى أكسل' : 'Export to Excel'}
        </button>
        <button type="button" onClick={onExportPdf} className={`${button.secondary} gap-2`}>
          <FileText className="w-5 h-5" />
          {isRTL ? 'التصدير إلى PDF' : 'Export to PDF'}
        </button>
      </div>
    </div>
  );
}
