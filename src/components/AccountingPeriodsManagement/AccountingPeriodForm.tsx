import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { AccountingPeriod, CreateAccountingPeriodData } from '../../types/accountingPeriods';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert, accent } from '../ui/theme';

interface AccountingPeriodFormProps {
  isOpen: boolean;
  editingPeriod: AccountingPeriod | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateAccountingPeriodData) => void;
}

function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toISOString().split('T')[0];
  } catch {
    return dateString;
  }
}

export function AccountingPeriodForm({
  isOpen,
  editingPeriod,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: AccountingPeriodFormProps) {
  const isRTL = language === 'ar';
  const currentYear = new Date().getFullYear();
  const [formData, setFormData] = useState<CreateAccountingPeriodData>({
    periodName: '',
    startDate: '',
    endDate: '',
    isClosed: false,
    fiscalYear: currentYear,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingPeriod) {
      setFormData({
        periodName: editingPeriod.periodName,
        startDate: formatDate(editingPeriod.startDate),
        endDate: formatDate(editingPeriod.endDate),
        isClosed: editingPeriod.isClosed ?? false,
        fiscalYear: editingPeriod.fiscalYear,
      });
    } else {
      setFormData({
        periodName: '',
        startDate: '',
        endDate: '',
        isClosed: false,
        fiscalYear: currentYear,
      });
    }
  }, [editingPeriod, isOpen, currentYear]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const startDateObj = new Date(formData.startDate);
    const payload: CreateAccountingPeriodData = {
      ...formData,
      fiscalYear: startDateObj.getFullYear(),
    };
    onSubmit(payload);
  };

  const displayFiscalYear = formData.startDate ? new Date(formData.startDate).getFullYear() : formData.fiscalYear;
  const minEndDate = formData.startDate
    ? (() => {
        const minDate = new Date(formData.startDate);
        minDate.setDate(minDate.getDate() + 1);
        return minDate.toISOString().split('T')[0];
      })()
    : undefined;

  if (!isOpen) return null;

  const title = editingPeriod
    ? (isRTL ? 'تعديل - إدارة الفترات المالية' : 'Edit - Accounting Periods Management')
    : (isRTL ? 'إضافة جديد - إدارة الفترات المالية' : 'Add New - Accounting Periods Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="sm" dir={isRTL ? 'rtl' : 'ltr'} section="accounting">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم الفترة المالية' : 'Period Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.periodName}
              onChange={(e) => setFormData({ ...formData, periodName: e.target.value })}
              placeholder={isRTL ? 'مثال: 2025 الفترة السنوية' : 'Example: 2025 Annual Period'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'السنة المالية (محسوبة تلقائياً)' : 'Fiscal Year (Auto-calculated)'} isRTL={isRTL}>
            <input
              type="number"
              readOnly
              value={displayFiscalYear}
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
              {isRTL ? 'السنة المالية تُحسب تلقائياً من تاريخ البداية' : 'Fiscal year is automatically calculated from start date'}
            </p>
          </FormField>
          <FormField label={isRTL ? 'تاريخ البداية' : 'Start Date'} required isRTL={isRTL}>
            <input
              type="date"
              required
              value={formData.startDate}
              onChange={(e) => {
                const newStartDate = e.target.value;
                if (formData.endDate && newStartDate && formData.endDate <= newStartDate) {
                  const minEndDateVal = new Date(newStartDate);
                  minEndDateVal.setDate(minEndDateVal.getDate() + 1);
                  setFormData({ ...formData, startDate: newStartDate, endDate: minEndDateVal.toISOString().split('T')[0] });
                } else {
                  setFormData({ ...formData, startDate: newStartDate });
                }
              }}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'تاريخ النهاية' : 'End Date'} required isRTL={isRTL}>
            <input
              type="date"
              required
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              min={minEndDate}
              className={form.input}
            />
          </FormField>
          <FormField label="" isRTL={isRTL}>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isClosed ?? false}
                onChange={(e) => setFormData({ ...formData, isClosed: e.target.checked })}
                className={`w-4 h-4 rounded ${accent.checkbox}`}
              />
              <span className="text-sm text-gray-700 dark:text-slate-200">{isRTL ? 'مغلقة' : 'Closed'}</span>
            </label>
          </FormField>
        </div>
        {error && <div className={errorAlert}>{error}</div>}
        <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button type="button" onClick={onClose} className={button.secondary} disabled={saving}>
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button type="submit" disabled={saving} className={button.primary}>
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {editingPeriod ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}
          </button>
        </div>
      </form>
    </FormModal>
  );
}
