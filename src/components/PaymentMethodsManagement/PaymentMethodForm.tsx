import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { PaymentType, Account, CreatePaymentTypeData } from '../../types/paymentMethods';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface PaymentMethodFormProps {
  isOpen: boolean;
  editingPaymentType: PaymentType | null;
  accounts: Account[];
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreatePaymentTypeData) => void;
}

export function PaymentMethodForm({
  isOpen,
  editingPaymentType,
  accounts,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: PaymentMethodFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreatePaymentTypeData>({
    paymentTypeName: '',
    defaultAccountId: undefined,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingPaymentType) {
      setFormData({
        paymentTypeName: editingPaymentType.paymentTypeName,
        defaultAccountId: editingPaymentType.defaultAccountId,
      });
    } else {
      setFormData({ paymentTypeName: '', defaultAccountId: undefined });
    }
  }, [editingPaymentType, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const getPaymentCategory = (): string => {
    const name = formData.paymentTypeName.toLowerCase();
    if (name.includes('نقد') || name.includes('cash')) return 'cash';
    if (name.includes('بنك') || name.includes('bank')) return 'bank';
    if (name.includes('بطاقة') || name.includes('card')) return 'card';
    if (name.includes('شيك') || name.includes('check')) return 'check';
    if (name.includes('تحويل') || name.includes('transfer')) return 'transfer';
    return 'other';
  };

  const handleCategoryChange = (category: string) => {
    if (!formData.paymentTypeName.trim()) {
      const categoryNames: Record<string, string> = {
        cash: isRTL ? 'نقدي' : 'Cash',
        bank: isRTL ? 'بنكي' : 'Bank',
        card: isRTL ? 'بطاقة' : 'Card',
        check: isRTL ? 'شيك' : 'Check',
        transfer: isRTL ? 'تحويل' : 'Transfer',
        other: '',
      };
      setFormData({ ...formData, paymentTypeName: categoryNames[category] || '' });
    }
  };

  if (!isOpen) return null;

  const title = editingPaymentType
    ? (isRTL ? 'تعديل طريقة الدفع' : 'Edit Payment Method')
    : (isRTL ? 'إضافة طريقة دفع جديدة' : 'Add New Payment Method');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="sm" dir={isRTL ? 'rtl' : 'ltr'} section="accounting">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم طريقة الدفع' : 'Payment Type Name'} required isRTL={isRTL}>
            <input
              type="text"
              value={formData.paymentTypeName}
              onChange={(e) => setFormData({ ...formData, paymentTypeName: e.target.value })}
              required
              className={form.input}
              placeholder={isRTL ? 'أدخل اسم طريقة الدفع' : 'Enter payment type name'}
            />
          </FormField>
          <FormField label={isRTL ? 'نوع الدفع' : 'Payment Category'} isRTL={isRTL}>
            <select
              value={getPaymentCategory()}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className={form.select}
            >
              <option value="cash">{isRTL ? 'نقدي' : 'Cash'}</option>
              <option value="bank">{isRTL ? 'بنكي' : 'Bank'}</option>
              <option value="card">{isRTL ? 'بطاقة' : 'Card'}</option>
              <option value="check">{isRTL ? 'شيك' : 'Check'}</option>
              <option value="transfer">{isRTL ? 'تحويل' : 'Transfer'}</option>
              <option value="other">{isRTL ? 'أخرى' : 'Other'}</option>
            </select>
            <p className="text-xs mt-1 text-gray-500 dark:text-slate-400">
              {isRTL ? 'اختر نوع الدفع للمساعدة في التصنيف (اختياري)' : 'Select payment category for classification (optional)'}
            </p>
          </FormField>
          <FormField label={isRTL ? 'الحساب الافتراضي' : 'Default Account'} isRTL={isRTL}>
            <select
              value={formData.defaultAccountId || ''}
              onChange={(e) => setFormData({ ...formData, defaultAccountId: e.target.value ? Number(e.target.value) : undefined })}
              className={form.select}
            >
              <option value="">{isRTL ? 'اختر الحساب' : 'Select Account'}</option>
              {accounts.map((account) => (
                <option key={account.accId} value={account.accId}>
                  {account.accName}
                </option>
              ))}
            </select>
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
