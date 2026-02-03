import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Bank } from '../../types/banks';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert, accent } from '../ui/theme';

interface BankFormProps {
  isOpen: boolean;
  editingBank: Bank | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: Partial<Bank>) => void;
}

const defaultFormData: Partial<Bank> = {
  bankName: '',
  bankCode: '',
  swiftCode: '',
  contactPerson: '',
  phone: '',
  email: '',
  website: '',
  isActive: true,
};

export function BankForm({
  isOpen,
  editingBank,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: BankFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<Partial<Bank>>(defaultFormData);

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingBank) {
      setFormData({
        bankName: editingBank.bankName,
        bankCode: editingBank.bankCode || '',
        swiftCode: editingBank.swiftCode || '',
        contactPerson: editingBank.contactPerson || '',
        phone: editingBank.phone || '',
        email: editingBank.email || '',
        website: editingBank.website || '',
        isActive: editingBank.isActive,
      });
    } else {
      setFormData(defaultFormData);
    }
  }, [editingBank, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title = editingBank ? (isRTL ? 'تعديل بنك' : 'Edit Bank') : (isRTL ? 'إضافة بنك' : 'Add Bank');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="accounting">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم البنك' : 'Bank Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.bankName ?? ''}
              onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
              className={form.input}
            />
          </FormField>
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'رمز البنك' : 'Bank Code'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.bankCode ?? ''}
                onChange={(e) => setFormData({ ...formData, bankCode: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'رمز السويفت' : 'Swift Code'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.swiftCode ?? ''}
                onChange={(e) => setFormData({ ...formData, swiftCode: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'جهة الاتصال' : 'Contact Person'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.contactPerson ?? ''}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الهاتف' : 'Phone'} isRTL={isRTL}>
              <input
                type="tel"
                value={formData.phone ?? ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'البريد الإلكتروني' : 'Email'} isRTL={isRTL}>
              <input
                type="email"
                value={formData.email ?? ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={form.input}
              />
            </FormField>
          </div>
          <FormField label={isRTL ? 'الموقع الإلكتروني' : 'Website'} isRTL={isRTL}>
            <input
              type="url"
              value={formData.website ?? ''}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              className={form.input}
            />
          </FormField>
          <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
            <input
              type="checkbox"
              checked={formData.isActive ?? true}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className={`w-4 h-4 rounded ${accent.checkbox}`}
            />
            <span className="text-sm font-medium text-gray-700 dark:text-slate-200">{isRTL ? 'نشط' : 'Active'}</span>
          </div>
          {error && <div className={errorAlert}>{error}</div>}
          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingBank ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
