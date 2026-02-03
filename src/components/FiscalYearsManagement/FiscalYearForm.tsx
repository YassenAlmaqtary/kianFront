import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { FiscalYear, CreateFiscalYearData } from '../../types/fiscalYears';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert, accent } from '../ui/theme';

interface FiscalYearFormProps {
  isOpen: boolean;
  editingYear: FiscalYear | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateFiscalYearData) => void;
}

function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toISOString().split('T')[0];
  } catch {
    return dateString;
  }
}

export function FiscalYearForm({
  isOpen,
  editingYear,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: FiscalYearFormProps) {
  const isRTL = language === 'ar';
  const currentYear = new Date().getFullYear();
  const [formData, setFormData] = useState<CreateFiscalYearData>({
    year: currentYear,
    startDate: `${currentYear}-01-01`,
    endDate: `${currentYear}-12-31`,
    isClosed: false,
    description: '',
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingYear) {
      setFormData({
        year: editingYear.year,
        startDate: formatDate(editingYear.startDate),
        endDate: formatDate(editingYear.endDate),
        isClosed: editingYear.isClosed ?? false,
        description: editingYear.description ?? '',
      });
    } else {
      setFormData({
        year: currentYear,
        startDate: `${currentYear}-01-01`,
        endDate: `${currentYear}-12-31`,
        isClosed: false,
        description: '',
      });
    }
  }, [editingYear, isOpen, currentYear]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title = editingYear
    ? (isRTL ? 'تعديل سنة مالية' : 'Edit Fiscal Year')
    : (isRTL ? 'إضافة سنة مالية جديد' : 'Add New Fiscal Year');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="sm" dir={isRTL ? 'rtl' : 'ltr'} section="accounting">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={isRTL ? 'رقم السنة' : 'Year Number'} required isRTL={isRTL}>
              <input
                type="number"
                required
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الحالة' : 'Status'} isRTL={isRTL}>
              <label className="flex items-center gap-2 cursor-pointer mt-2">
                <input
                  type="checkbox"
                  id="isClosed"
                  checked={formData.isClosed ?? false}
                  onChange={(e) => setFormData({ ...formData, isClosed: e.target.checked })}
                  className={`w-4 h-4 rounded ${accent.checkbox}`}
                />
                <span className="text-sm text-gray-700 dark:text-slate-300">{isRTL ? 'سنة مغلقة' : 'Closed Year'}</span>
              </label>
            </FormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={isRTL ? 'تاريخ البداية' : 'Start Date'} required isRTL={isRTL}>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'تاريخ النهاية' : 'End Date'} required isRTL={isRTL}>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className={form.input}
              />
            </FormField>
          </div>
          <FormField label={isRTL ? 'الوصف' : 'Description'} isRTL={isRTL}>
            <textarea
              value={formData.description ?? ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className={form.input}
            />
          </FormField>
        </div>
        {error && <div className={errorAlert}>{error}</div>}
        <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button type="button" onClick={onClose} className={button.secondary} disabled={saving}>
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button type="submit" disabled={saving} className={button.primary}>
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {editingYear ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}
          </button>
        </div>
      </form>
    </FormModal>
  );
}
