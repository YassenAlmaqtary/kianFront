import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { PriceList, CreatePriceListData } from '../../types/pricing';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface PriceListFormProps {
  isOpen: boolean;
  editingList: PriceList | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreatePriceListData) => void;
}

export function PriceListForm({
  isOpen,
  editingList,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: PriceListFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreatePriceListData>({
    nameAr: '',
    nameEn: '',
    description: '',
    isActive: true,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingList) {
      setFormData({
        nameAr: editingList.nameAr,
        nameEn: editingList.nameEn,
        description: editingList.description ?? '',
        isActive: editingList.isActive,
      });
    } else {
      setFormData({ nameAr: '', nameEn: '', description: '', isActive: true });
    }
  }, [editingList, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title = editingList
    ? (isRTL ? 'تعديل قائمة الأسعار' : 'Edit Price List')
    : (isRTL ? 'إضافة قائمة سعرية جديدة' : 'Add New Price List');

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      dir={isRTL ? 'rtl' : 'ltr'}
      section="inventory"
      overlayClassName="z-[60]"
    >
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم القائمة' : 'List Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.nameAr}
              onChange={(e) => {
                const v = e.target.value;
                setFormData({ ...formData, nameAr: v, nameEn: v });
              }}
              placeholder={isRTL ? 'اسم القائمة' : 'List name'}
              className={form.input}
            />
          </FormField>

          <FormField label={isRTL ? 'الوصف' : 'Description'} isRTL={isRTL}>
            <textarea
              value={formData.description ?? ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={isRTL ? 'الوصف (اختياري)' : 'Description (optional)'}
              rows={4}
              className={`${form.input} min-h-[100px] resize-y`}
            />
          </FormField>

          <FormField label={isRTL ? 'نشط' : 'Active'} isRTL={isRTL}>
            <label className={`flex items-center gap-2 cursor-pointer w-fit ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500 bg-white dark:bg-slate-800"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isRTL ? 'نشط' : 'Active'}
              </span>
            </label>
          </FormField>

          {error && <div className={errorAlert}>{error}</div>}

          <div
            className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isRTL ? 'حفظ' : 'Save'}</span>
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
