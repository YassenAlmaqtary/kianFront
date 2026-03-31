import { Save } from 'lucide-react';
import { button, form } from '../ui/theme';
import { FormModal } from '../ui/FormModal';
import { getSectionTheme } from '../ui/theme';
import type { SalesRepRow } from './SalesRepsTable';

export type SalesRepFormValues = {
  nameAr: string;
  nameEn: string;
  mobile: string;
  commissionPercent: number;
  isActive: boolean;
};

interface SalesRepFormProps {
  isOpen: boolean;
  language: 'ar' | 'en';
  editingRow: SalesRepRow | null;
  values: SalesRepFormValues;
  onChange: (next: SalesRepFormValues) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function SalesRepForm({
  isOpen,
  language,
  editingRow,
  values,
  onChange,
  onClose,
  onSubmit,
}: SalesRepFormProps) {
  const isRTL = language === 'ar';
  const theme = getSectionTheme('sales');

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingRow
          ? isRTL ? 'تعديل مندوب المبيعات' : 'Edit Sales Rep'
          : isRTL ? 'إضافة مندوب مبيعات' : 'Add Sales Rep'
      }
      size="md"
      dir={isRTL ? 'rtl' : 'ltr'}
      section="sales"
      footer={
        <>
          <button type="button" onClick={onClose} className={button.secondary}>
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button type="button" onClick={onSubmit} className={`${button.primary} ${theme.buttonPrimary} ${theme.buttonPrimaryHover}`}>
            <Save className="w-4 h-4" />
            <span>{isRTL ? 'حفظ' : 'Save'}</span>
          </button>
        </>
      }
    >
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'اسم المندوب (عربي)' : 'Arabic Name'}</label>
            <input
              value={values.nameAr}
              onChange={(e) => onChange({ ...values, nameAr: e.target.value })}
              className={form.input}
              dir="rtl"
              placeholder={isRTL ? 'مثال: عمر عبدالعزيز' : 'e.g. عمر عبدالعزيز'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'اسم المندوب (إنجليزي)' : 'English Name'}</label>
            <input
              value={values.nameEn}
              onChange={(e) => onChange({ ...values, nameEn: e.target.value })}
              className={form.input}
              dir="ltr"
              placeholder={isRTL ? 'Omar abdulaziz' : 'e.g. Omar abdulaziz'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'رقم الجوال' : 'Mobile'}</label>
            <input
              value={values.mobile}
              onChange={(e) => onChange({ ...values, mobile: e.target.value })}
              className={form.input}
              dir="ltr"
              placeholder={isRTL ? 'مثال: 774260842' : 'e.g. 774260842'}
              inputMode="numeric"
            />
          </div>
          <div className="lg:col-span-4">
            <label className={form.label(isRTL)}>{isRTL ? 'نسبة العمولة %' : 'Commission %'}</label>
            <input
              type="number"
              value={Number.isFinite(values.commissionPercent) ? values.commissionPercent : 0}
              onChange={(e) => onChange({ ...values, commissionPercent: Number(e.target.value) || 0 })}
              className={form.input}
              dir="ltr"
              min={0}
              step={0.01}
            />
          </div>
          <div className="lg:col-span-2 flex items-end">
            <label className="inline-flex items-center gap-2 select-none text-sm font-medium text-gray-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={values.isActive}
                onChange={(e) => onChange({ ...values, isActive: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{isRTL ? 'مندوب نشط' : 'Active'}</span>
            </label>
          </div>
        </div>
      </div>
    </FormModal>
  );
}

