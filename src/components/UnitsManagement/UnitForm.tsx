import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Unit, CreateUnitData } from '../../types/units';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface UnitFormProps {
  isOpen: boolean;
  editingUnit: Unit | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateUnitData) => void;
}

export function UnitForm({ isOpen, editingUnit, language, saving, error, onClose, onSubmit }: UnitFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateUnitData>({
    unitName: '',
    statusUnit: true,
    arrayShow: 0,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingUnit) {
      setFormData({
        unitName: editingUnit.unitName,
        statusUnit: editingUnit.statusUnit,
        arrayShow: editingUnit.arrayShow,
      });
    } else {
      setFormData({ unitName: '', statusUnit: true, arrayShow: 0 });
    }
  }, [editingUnit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title =
    (editingUnit ? (isRTL ? 'تعديل' : 'Edit') : (isRTL ? 'إضافة جديد' : 'Add New')) +
    ' - ' +
    (isRTL ? 'إدارة الوحدات' : 'Units Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="settings">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم الوحدة' : 'Unit Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.unitName}
              onChange={(e) => setFormData({ ...formData, unitName: e.target.value })}
              placeholder={isRTL ? 'مثال: حبة، كرتونة، قطعة' : 'Example: Piece, Carton, Unit'}
              className={form.input}
            />
          </FormField>
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'ترتيب العرض' : 'Display Order'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.arrayShow}
                onChange={(e) => setFormData({ ...formData, arrayShow: Number(e.target.value) || 0 })}
                placeholder={isRTL ? 'مثال: 1, 2, 3' : 'Example: 1, 2, 3'}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الحالة' : 'Status'} isRTL={isRTL}>
              <select
                value={formData.statusUnit ? '1' : '0'}
                onChange={(e) => setFormData({ ...formData, statusUnit: e.target.value === '1' })}
                className={form.select}
              >
                <option value="1">{isRTL ? 'نشط' : 'Active'}</option>
                <option value="0">{isRTL ? 'موقوف' : 'Inactive'}</option>
              </select>
            </FormField>
          </div>
          {error && <div className={errorAlert}>{error}</div>}
          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingUnit ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
