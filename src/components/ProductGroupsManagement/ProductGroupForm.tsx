import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { ProductGroup, CreateProductGroupData } from '../../types/productGroups';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface ProductGroupFormProps {
  isOpen: boolean;
  editingGroup: ProductGroup | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateProductGroupData) => void;
}

export function ProductGroupForm({ isOpen, editingGroup, language, saving, error, onClose, onSubmit }: ProductGroupFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateProductGroupData>({
    groupName: '',
    status: true,
    arrayShow: 0,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingGroup) {
      setFormData({
        groupName: editingGroup.groupName,
        status: editingGroup.status,
        arrayShow: editingGroup.arrayShow,
      });
    } else {
      setFormData({ groupName: '', status: true, arrayShow: 0 });
    }
  }, [editingGroup, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title = editingGroup
    ? (isRTL ? 'تعديل مجموعة المنتجات' : 'Edit Product Group')
    : (isRTL ? 'إضافة مجموعة منتجات' : 'Add Product Group');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="sm" dir={isRTL ? 'rtl' : 'ltr'} section="inventory">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم المجموعة' : 'Group Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.groupName}
              onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
              placeholder={isRTL ? 'اسم المجموعة' : 'Group name'}
              className={form.input}
            />
          </FormField>

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'ترتيب العرض' : 'Display Order'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.arrayShow ?? 0}
                onChange={(e) => setFormData({ ...formData, arrayShow: Number(e.target.value) || 0 })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الحالة' : 'Status'} isRTL={isRTL}>
              <select
                value={formData.status ? '1' : '0'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value === '1' })}
                className={form.select}
              >
                <option value="1">{isRTL ? 'نشط' : 'Active'}</option>
                <option value="0">{isRTL ? 'غير نشط' : 'Inactive'}</option>
              </select>
            </FormField>
          </div>

          {error && <div className={errorAlert}>{error}</div>}

          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingGroup ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
