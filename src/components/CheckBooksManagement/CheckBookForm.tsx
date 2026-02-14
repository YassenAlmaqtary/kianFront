import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { CheckBook } from '../../types/checkBooks';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert, accent } from '../ui/theme';

interface CheckBookFormProps {
  isOpen: boolean;
  editingCheckBook: CheckBook | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: Partial<CheckBook>) => void;
}

const defaultFormData: Partial<CheckBook> = {
  checkBookNumber: '',
  checkBookName: '',
  bankAccountID: 0,
  startCheckNumber: 1,
  endCheckNumber: 100,
  alertBeforeEnd: 5,
  issueDate: new Date().toISOString().split('T')[0],
  status: 1,
};

export function CheckBookForm({
  isOpen,
  editingCheckBook,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: CheckBookFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<Partial<CheckBook>>(defaultFormData);

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingCheckBook) {
      setFormData({
        checkBookNumber: editingCheckBook.checkBookNumber,
        checkBookName: editingCheckBook.checkBookName || '',
        bankAccountID: editingCheckBook.bankAccountID,
        startCheckNumber: editingCheckBook.startCheckNumber,
        endCheckNumber: editingCheckBook.endCheckNumber,
        alertBeforeEnd: editingCheckBook.alertBeforeEnd,
        issueDate: editingCheckBook.issueDate.split('T')[0],
        status: editingCheckBook.status,
      });
    } else {
      setFormData(defaultFormData);
    }
  }, [editingCheckBook, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title = editingCheckBook
    ? (isRTL ? 'تعديل دفتر شيكات' : 'Edit CheckBook')
    : (isRTL ? 'إضافة دفتر شيكات' : 'Add CheckBook');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="sm" dir={isRTL ? 'rtl' : 'ltr'} section="accounting">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'معرف الحساب البنكي' : 'Bank Account ID'} required isRTL={isRTL}>
            <input
              type="number"
              required
              min={1}
              value={formData.bankAccountID || 0}
              onChange={(e) => setFormData({ ...formData, bankAccountID: parseInt(e.target.value) || 0 })}
              className={form.input}
            />
          </FormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={isRTL ? 'رقم الدفتر' : 'Book Number'} required isRTL={isRTL}>
              <input
                type="text"
                required
                value={formData.checkBookNumber ?? ''}
                onChange={(e) => setFormData({ ...formData, checkBookNumber: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'اسم الدفتر' : 'Book Name'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.checkBookName ?? ''}
                onChange={(e) => setFormData({ ...formData, checkBookName: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'رقم الشيك الأول' : 'Start Check #'} required isRTL={isRTL}>
              <input
                type="number"
                required
                min={1}
                value={formData.startCheckNumber ?? 1}
                onChange={(e) => setFormData({ ...formData, startCheckNumber: parseInt(e.target.value) || 1 })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'رقم الشيك الأخير' : 'End Check #'} required isRTL={isRTL}>
              <input
                type="number"
                required
                min={1}
                value={formData.endCheckNumber ?? 100}
                onChange={(e) => setFormData({ ...formData, endCheckNumber: parseInt(e.target.value) || 100 })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'تنبيه قبل' : 'Alert Before'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.alertBeforeEnd ?? 5}
                onChange={(e) => setFormData({ ...formData, alertBeforeEnd: parseInt(e.target.value) || 0 })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'تاريخ الإصدار' : 'Issue Date'} isRTL={isRTL}>
              <input
                type="date"
                value={formData.issueDate ? formData.issueDate.split('T')[0] : new Date().toISOString().split('T')[0]}
                onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                className={form.input}
              />
            </FormField>
          </div>
          <FormField label={isRTL ? 'الحالة' : 'Status'} isRTL={isRTL}>
            <div className={`flex gap-4 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
              {[
                { value: 1, label: isRTL ? 'نشط' : 'Active' },
                { value: 3, label: isRTL ? 'ملغي' : 'Cancelled' },
                { value: 4, label: isRTL ? 'محجوز' : 'Reserved' },
              ].map((status) => (
                <label key={status.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value={status.value}
                    checked={formData.status === status.value}
                    onChange={(e) => setFormData({ ...formData, status: parseInt(e.target.value) })}
                    className={`w-4 h-4 ${accent.checkbox}`}
                  />
                  <span className="text-sm text-gray-700 dark:text-slate-200">{status.label}</span>
                </label>
              ))}
            </div>
          </FormField>
        </div>
        {error && <div className={errorAlert}>{error}</div>}
        <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button type="button" onClick={onClose} className={button.secondary}>
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button type="submit" disabled={saving} className={button.primary}>
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {editingCheckBook ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}
          </button>
        </div>
      </form>
    </FormModal>
  );
}
