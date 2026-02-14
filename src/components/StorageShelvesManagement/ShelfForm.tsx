import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Shelf, CreateShelfData } from '../../types/shelves';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface ShelfFormProps {
  isOpen: boolean;
  editingShelf: Shelf | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateShelfData) => void;
}

export function ShelfForm({
  isOpen,
  editingShelf,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: ShelfFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateShelfData>({
    shelfNumber: 0,
    shelfName: '',
    status: true,
    displayOrder: 0,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingShelf) {
      setFormData({
        shelfNumber: editingShelf.shelfNumber,
        shelfName: editingShelf.shelfName,
        status: editingShelf.status,
        displayOrder: editingShelf.displayOrder,
      });
    } else {
      setFormData({ shelfNumber: 0, shelfName: '', status: true, displayOrder: 0 });
    }
  }, [editingShelf, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title = editingShelf
    ? (isRTL ? 'تعديل الرف' : 'Edit Shelf')
    : (isRTL ? 'إضافة رف جديد' : 'Add New Shelf');

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      dir={isRTL ? 'rtl' : 'ltr'}
      section="inventory"
    >
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'رقم الرف' : 'Shelf Number'} isRTL={isRTL}>
            <input
              type="number"
              min={0}
              value={formData.shelfNumber || ''}
              onChange={(e) => setFormData({ ...formData, shelfNumber: Number(e.target.value) || 0 })}
              placeholder={isRTL ? 'رقم الرف' : 'Shelf number'}
              className={form.input}
            />
          </FormField>

          <FormField label={isRTL ? 'اسم الرف' : 'Shelf Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.shelfName}
              onChange={(e) => setFormData({ ...formData, shelfName: e.target.value })}
              placeholder={isRTL ? 'اسم الرف' : 'Shelf name'}
              className={form.input}
            />
          </FormField>

          <FormField label={isRTL ? 'ترتيب عرض الرف' : 'Shelf Display Order'} isRTL={isRTL}>
            <input
              type="number"
              min={0}
              value={formData.displayOrder ?? ''}
              onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) || 0 })}
              className={form.input}
            />
          </FormField>

          <FormField label={isRTL ? 'حالة الرف' : 'Shelf Status'} isRTL={isRTL}>
            <select
              value={formData.status ? '1' : '0'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value === '1' })}
              className={form.select}
            >
              <option value="1">{isRTL ? 'مفعل' : 'Active'}</option>
              <option value="0">{isRTL ? 'غير مفعل' : 'Inactive'}</option>
            </select>
          </FormField>

          {error && <div className={errorAlert}>{error}</div>}

          <div
            className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingShelf ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
