import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Company, CreateCompanyData } from '../../types/companies';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface CompanyFormProps {
  isOpen: boolean;
  editingCompany: Company | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateCompanyData) => void;
}

export function CompanyForm({ isOpen, editingCompany, language, saving, error, onClose, onSubmit }: CompanyFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateCompanyData>({
    companyArName: '',
    companyEnName: '',
    websiteAddress: '',
    companyCode: undefined,
    commercialRegister: undefined,
    taxNumber: undefined,
    baseCurrencyId: undefined,
    fiscalYearStart: undefined,
    fiscalYearEnd: undefined,
    chartOfAccountsId: undefined,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingCompany) {
      setFormData({
        companyArName: editingCompany.companyArName,
        companyEnName: editingCompany.companyEnName ?? '',
        websiteAddress: editingCompany.websiteAddress ?? '',
        companyCode: editingCompany.companyCode ?? undefined,
        commercialRegister: editingCompany.commercialRegister ?? undefined,
        taxNumber: editingCompany.taxNumber ?? undefined,
        baseCurrencyId: editingCompany.baseCurrencyId ?? undefined,
        fiscalYearStart: editingCompany.fiscalYearStart ?? undefined,
        fiscalYearEnd: editingCompany.fiscalYearEnd ?? undefined,
        chartOfAccountsId: editingCompany.chartOfAccountsId ?? undefined,
      });
    } else {
      setFormData({
        companyArName: '',
        companyEnName: '',
        websiteAddress: '',
        companyCode: undefined,
        commercialRegister: undefined,
        taxNumber: undefined,
        baseCurrencyId: undefined,
        fiscalYearStart: undefined,
        fiscalYearEnd: undefined,
        chartOfAccountsId: undefined,
      });
    }
  }, [editingCompany, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title =
    (editingCompany ? (isRTL ? 'تعديل' : 'Edit') : (isRTL ? 'إضافة جديد' : 'Add New')) +
    ' - ' +
    (isRTL ? 'إدارة بيانات الشركة' : 'Company Data Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="lg" dir={isRTL ? 'rtl' : 'ltr'} section="settings">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-slate-300 border-b border-gray-200 dark:border-slate-600 pb-2">
            {isRTL ? 'بيانات أساسية' : 'Basic Info'}
          </h4>
          <FormField label={isRTL ? 'الاسم بالعربية' : 'Arabic Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.companyArName}
              onChange={(e) => setFormData({ ...formData, companyArName: e.target.value })}
              placeholder={isRTL ? 'مثال: شركة كيان للتجارة' : 'Example: Kayan Trading Company'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'الاسم بالإنجليزية' : 'English Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.companyEnName ?? ''}
              onChange={(e) => setFormData({ ...formData, companyEnName: e.target.value })}
              placeholder="Example: Kayan Trading Company"
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'الموقع الإلكتروني' : 'Website Address'} isRTL={isRTL}>
            <input
              type="text"
              inputMode="url"
              autoComplete="url"
              value={formData.websiteAddress ?? ''}
              onChange={(e) => setFormData({ ...formData, websiteAddress: e.target.value.trim() })}
              placeholder={isRTL ? 'مثال: www.kayan.com أو https://example.com' : 'Example: www.kayan.com or https://example.com'}
              className={form.input}
            />
          </FormField>

          <h4 className="text-sm font-semibold text-gray-700 dark:text-slate-300 border-b border-gray-200 dark:border-slate-600 pb-2 pt-2">
            {isRTL ? 'إعدادات إضافية' : 'Additional Settings'}
          </h4>
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'كود الشركة' : 'Company Code'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.companyCode ?? ''}
                onChange={(e) => setFormData({ ...formData, companyCode: e.target.value || undefined })}
                placeholder="-"
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'السجل التجاري' : 'Commercial Register'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.commercialRegister ?? ''}
                onChange={(e) => setFormData({ ...formData, commercialRegister: e.target.value || undefined })}
                placeholder="-"
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الرقم الضريبي' : 'Tax Number'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.taxNumber ?? ''}
                onChange={(e) => setFormData({ ...formData, taxNumber: e.target.value || undefined })}
                placeholder="-"
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'معرّف العملة الأساسية' : 'Base Currency ID'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.baseCurrencyId ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setFormData({ ...formData, baseCurrencyId: v === '' ? undefined : Number(v) });
                }}
                placeholder="-"
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'بداية السنة المالية' : 'Fiscal Year Start'} isRTL={isRTL}>
              <input
                type="date"
                value={formData.fiscalYearStart ? formData.fiscalYearStart.slice(0, 10) : ''}
                onChange={(e) => setFormData({ ...formData, fiscalYearStart: e.target.value || undefined })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'نهاية السنة المالية' : 'Fiscal Year End'} isRTL={isRTL}>
              <input
                type="date"
                value={formData.fiscalYearEnd ? formData.fiscalYearEnd.slice(0, 10) : ''}
                onChange={(e) => setFormData({ ...formData, fiscalYearEnd: e.target.value || undefined })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'معرّف دليل الحسابات' : 'Chart of Accounts ID'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.chartOfAccountsId ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setFormData({ ...formData, chartOfAccountsId: v === '' ? undefined : Number(v) });
                }}
                placeholder="-"
                className={form.input}
              />
            </FormField>
          </div>

          {error && <div className={errorAlert}>{error}</div>}
          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingCompany ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
