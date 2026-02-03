import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { TaxSetup, CreateTaxSetupData } from '../../types/taxSetups';
import type { ApiAccount } from '../../lib/api';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert, accent } from '../ui/theme';

interface TaxSetupFormProps {
  isOpen: boolean;
  editingTaxSetup: TaxSetup | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  accounts: ApiAccount[];
  onClose: () => void;
  onSubmit: (data: CreateTaxSetupData) => void;
}

const defaultStart = () => new Date().toISOString().split('T')[0];
const defaultEnd = () => new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0];

export function TaxSetupForm({
  isOpen,
  editingTaxSetup,
  language,
  saving,
  error,
  accounts,
  onClose,
  onSubmit,
}: TaxSetupFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateTaxSetupData>({
    taxCode: '',
    taxType: 'Sales',
    accountId: 0,
    taxRate: 0,
    isActive: true,
    startDate: defaultStart(),
    endDate: defaultEnd(),
    createdBy: '',
    notes: '',
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingTaxSetup) {
      setFormData({
        taxCode: editingTaxSetup.taxCode,
        taxType: editingTaxSetup.taxType,
        accountId: editingTaxSetup.accountId,
        taxRate: editingTaxSetup.taxRate,
        isActive: editingTaxSetup.isActive,
        startDate: editingTaxSetup.startDate.split('T')[0],
        endDate: editingTaxSetup.endDate.split('T')[0],
        createdBy: editingTaxSetup.createdBy || '',
        notes: editingTaxSetup.notes || '',
      });
    } else {
      setFormData({
        taxCode: '',
        taxType: 'Sales',
        accountId: 0,
        taxRate: 0,
        isActive: true,
        startDate: defaultStart(),
        endDate: defaultEnd(),
        createdBy: '',
        notes: '',
      });
    }
  }, [editingTaxSetup, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title = editingTaxSetup
    ? (isRTL ? 'تعديل - إدارة الضرائب' : 'Edit - Tax Setups Management')
    : (isRTL ? 'إضافة جديد - إدارة الضرائب' : 'Add New - Tax Setups Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="accounting">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'رمز الضريبة' : 'Tax Code'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.taxCode}
              onChange={(e) => setFormData({ ...formData, taxCode: e.target.value })}
              placeholder={isRTL ? 'مثال: input, output' : 'Example: input, output'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'نوع الضريبة' : 'Tax Type'} required isRTL={isRTL}>
            <select
              required
              value={formData.taxType}
              onChange={(e) => setFormData({ ...formData, taxType: e.target.value as 'Sales' | 'Purchases' })}
              className={form.select}
            >
              <option value="Sales">{isRTL ? 'مبيعات' : 'Sales'}</option>
              <option value="Purchases">{isRTL ? 'مشتريات' : 'Purchases'}</option>
            </select>
          </FormField>
          <FormField label={isRTL ? 'الحساب' : 'Account'} required isRTL={isRTL}>
            <select
              required
              value={formData.accountId}
              onChange={(e) => setFormData({ ...formData, accountId: parseInt(e.target.value) || 0 })}
              className={form.select}
            >
              <option value={0}>{isRTL ? 'اختر الحساب' : 'Select Account'}</option>
              {accounts.map((account) => (
                <option key={account.accId} value={account.accId}>
                  {isRTL ? account.accName : account.accName2} ({account.accCode})
                </option>
              ))}
            </select>
          </FormField>
          <FormField label={isRTL ? 'معدل الضريبة (%)' : 'Tax Rate (%)'} required isRTL={isRTL}>
            <input
              type="number"
              required
              min={0}
              max={100}
              step={0.01}
              value={formData.taxRate}
              onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
              placeholder={isRTL ? 'مثال: 15' : 'Example: 15'}
              className={form.input}
            />
          </FormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={isRTL ? 'تاريخ البداية' : 'Start Date'} required isRTL={isRTL}>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => {
                  const newStartDate = e.target.value;
                  setFormData((prev) => {
                    if (prev.endDate && new Date(prev.endDate) <= new Date(newStartDate)) {
                      const newEndDate = new Date(newStartDate);
                      newEndDate.setDate(newEndDate.getDate() + 1);
                      return { ...prev, startDate: newStartDate, endDate: newEndDate.toISOString().split('T')[0] };
                    }
                    return { ...prev, startDate: newStartDate };
                  });
                }}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'تاريخ النهاية' : 'End Date'} required isRTL={isRTL}>
              <input
                type="date"
                required
                min={formData.startDate}
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className={form.input}
              />
            </FormField>
          </div>
          <FormField label="" isRTL={isRTL}>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive ?? true}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className={`w-5 h-5 rounded ${accent.checkbox}`}
              />
              <span className="text-sm font-medium text-gray-700 dark:text-slate-200">{isRTL ? 'نشط' : 'Active'}</span>
            </label>
          </FormField>
          <FormField label={isRTL ? 'أنشأ بواسطة' : 'Created By'} isRTL={isRTL}>
            <input
              type="text"
              value={formData.createdBy ?? ''}
              onChange={(e) => setFormData({ ...formData, createdBy: e.target.value })}
              placeholder={isRTL ? 'اسم المستخدم' : 'User name'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'ملاحظات' : 'Notes'} isRTL={isRTL}>
            <textarea
              value={formData.notes ?? ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={isRTL ? 'ملاحظات إضافية...' : 'Additional notes...'}
              rows={3}
              className={form.input}
            />
          </FormField>
        </div>
        {error && <div className={errorAlert}>{error}</div>}
        <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button type="button" onClick={onClose} className={button.secondary}>
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button type="submit" disabled={saving} className={button.primary}>
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {isRTL ? 'حفظ' : 'Save'}
          </button>
        </div>
      </form>
    </FormModal>
  );
}
