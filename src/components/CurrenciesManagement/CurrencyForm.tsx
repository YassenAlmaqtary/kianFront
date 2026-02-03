import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Currency, CreateCurrencyData } from '../../types/currencies';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert, accent } from '../ui/theme';

interface CurrencyFormProps {
  isOpen: boolean;
  editingCurrency: Currency | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateCurrencyData) => void;
}

export function CurrencyForm({
  isOpen,
  editingCurrency,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: CurrencyFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateCurrencyData>({
    currencyName: '',
    currencyShorcut: '',
    fakhName: '',
    valuesCurr: 0,
    isActive: true,
    isBaseCurrency: false,
    effectiveDate: new Date().toISOString().split('T')[0],
    lastUpdatedBy: 0,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingCurrency) {
      setFormData({
        currencyName: editingCurrency.currencyName,
        currencyShorcut: editingCurrency.currencyShorcut,
        fakhName: editingCurrency.fakhName ?? '',
        valuesCurr: editingCurrency.valuesCurr ?? 0,
        isActive: editingCurrency.isActive ?? true,
        isBaseCurrency: editingCurrency.isBaseCurrency ?? false,
        effectiveDate: editingCurrency.effectiveDate ? editingCurrency.effectiveDate.split('T')[0] : new Date().toISOString().split('T')[0],
        lastUpdatedBy: editingCurrency.lastUpdatedBy ?? 0,
      });
    } else {
      setFormData({
        currencyName: '',
        currencyShorcut: '',
        fakhName: '',
        valuesCurr: 0,
        isActive: true,
        isBaseCurrency: false,
        effectiveDate: new Date().toISOString().split('T')[0],
        lastUpdatedBy: 0,
      });
    }
  }, [editingCurrency, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title =
    (editingCurrency ? (isRTL ? 'تعديل' : 'Edit') : (isRTL ? 'إضافة جديد' : 'Add New')) +
    ' - ' +
    (isRTL ? 'إدارة العملات' : 'Currencies Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="accounting">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'اسم العملة' : 'Currency Name'} required isRTL={isRTL}>
              <input
                type="text"
                required
                value={formData.currencyName}
                onChange={(e) => setFormData({ ...formData, currencyName: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الاختصار' : 'Shortcut'} required isRTL={isRTL}>
              <input
                type="text"
                required
                value={formData.currencyShorcut}
                onChange={(e) => setFormData({ ...formData, currencyShorcut: e.target.value.toUpperCase() })}
                className={form.input}
              />
            </FormField>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'فاخ' : 'Fakh Name'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.fakhName ?? ''}
                onChange={(e) => setFormData({ ...formData, fakhName: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'القيمة' : 'Value'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.valuesCurr ?? 0}
                onChange={(e) => setFormData({ ...formData, valuesCurr: Number(e.target.value) || 0 })}
                className={form.input}
              />
            </FormField>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'تاريخ السريان' : 'Effective Date'} isRTL={isRTL}>
              <input
                type="date"
                value={formData.effectiveDate ? formData.effectiveDate.split('T')[0] : new Date().toISOString().split('T')[0]}
                onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                className={form.input}
              />
            </FormField>
            <div className={`flex flex-col justify-end gap-3 ${isRTL ? 'items-end' : ''}`}>
              <label className={`flex items-center gap-2 cursor-pointer ${isRTL ? 'flex-row-reverse' : ''}`}>
                <input
                  type="checkbox"
                  checked={formData.isActive ?? true}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className={`w-4 h-4 rounded ${accent.checkbox}`}
                />
                <span className="text-sm text-gray-700 dark:text-slate-200">{isRTL ? 'نشط' : 'Active'}</span>
              </label>
              <label className={`flex items-center gap-2 cursor-pointer ${isRTL ? 'flex-row-reverse' : ''}`}>
                <input
                  type="checkbox"
                  checked={formData.isBaseCurrency ?? false}
                  onChange={(e) => setFormData({ ...formData, isBaseCurrency: e.target.checked })}
                  className={`w-4 h-4 rounded ${accent.checkbox}`}
                />
                <span className="text-sm text-gray-700 dark:text-slate-200">{isRTL ? 'عملة أساسية' : 'Base Currency'}</span>
              </label>
            </div>
          </div>

          {error && <div className={errorAlert}>{error}</div>}

          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingCurrency ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
            </button>
            <button type="button" onClick={onClose} disabled={saving} className={`flex-1 ${button.secondary}`}>
              {isRTL ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </div>
      </form>
    </FormModal>
  );
}
