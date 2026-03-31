import { Save, X } from 'lucide-react';
import { modalCard, overlay, button, form, getHeaderGradient, getSectionTheme } from '../ui/theme';
import type { CustomerGroupRow } from './CustomerGroupsTable';

export type CustomerGroupFormValues = {
  nameAr: string;
  nameEn: string;
  isActive: boolean;
  accountCode: string;
};

type AccountOption = { code: string; nameAr: string; nameEn: string };

interface CustomerGroupFormProps {
  isOpen: boolean;
  language: 'ar' | 'en';
  editingRow: CustomerGroupRow | null;
  accounts: AccountOption[];
  values: CustomerGroupFormValues;
  onChange: (next: CustomerGroupFormValues) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function CustomerGroupForm({
  isOpen,
  language,
  editingRow,
  accounts,
  values,
  onChange,
  onClose,
  onSubmit,
}: CustomerGroupFormProps) {
  const isRTL = language === 'ar';
  if (!isOpen) return null;
  const theme = getSectionTheme('sales');

  const accountLabel = (code: string) => {
    const acc = accounts.find((a) => a.code === code);
    if (!acc) return code;
    return isRTL ? `${acc.code} - ${acc.nameAr}` : `${acc.code} - ${acc.nameEn}`;
  };

  return (
    <div className={overlay} dir={isRTL ? 'rtl' : 'ltr'} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`${modalCard} max-w-3xl w-full mx-auto`} onClick={(e) => e.stopPropagation()}>
        <div className={`${getHeaderGradient('sales')} p-5 sm:p-6 text-white flex items-center justify-between gap-3`}>
          <div className="min-w-0">
            <h3 className="text-xl font-bold truncate">
              {editingRow
                ? isRTL ? 'تعديل تصنيف العملاء' : 'Edit Customer Category'
                : isRTL ? 'إضافة تصنيف العملاء' : 'Add Customer Category'}
            </h3>
            <p className="text-sm opacity-90 truncate mt-1">
              {isRTL ? 'أدخل بيانات التصنيف ثم اضغط حفظ' : 'Fill the category details then click Save'}
            </p>
          </div>
          <button type="button" onClick={onClose} className={`${button.icon} text-white`} aria-label={isRTL ? 'إغلاق' : 'Close'}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6">
              <label className={form.label(isRTL)}>{isRTL ? 'اسم المجموعة (عربي)' : 'Arabic Name'}</label>
              <input
                value={values.nameAr}
                onChange={(e) => onChange({ ...values, nameAr: e.target.value })}
                className={form.input}
                dir="rtl"
                placeholder={isRTL ? 'مثال: عملاء VIP' : 'e.g. عملاء VIP'}
              />
            </div>
            <div className="lg:col-span-6">
              <label className={form.label(isRTL)}>{isRTL ? 'اسم المجموعة (إنجليزي)' : 'English Name'}</label>
              <input
                value={values.nameEn}
                onChange={(e) => onChange({ ...values, nameEn: e.target.value })}
                className={form.input}
                dir="ltr"
                placeholder={isRTL ? 'VIP customers' : 'e.g. VIP customers'}
              />
            </div>
            <div className="lg:col-span-12">
              <label className={form.label(isRTL)}>{isRTL ? 'الحساب المحاسبي' : 'Accounting account'}</label>
              <select
                value={values.accountCode}
                onChange={(e) => onChange({ ...values, accountCode: e.target.value })}
                className={form.select}
              >
                {accounts.map((a) => (
                  <option key={a.code} value={a.code}>
                    {accountLabel(a.code)}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-12">
              <label className="inline-flex items-center gap-2 select-none text-sm font-medium text-gray-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={values.isActive}
                  onChange={(e) => onChange({ ...values, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 dark:border-slate-700 text-rose-600 focus:ring-rose-500"
                />
                <span>{isRTL ? 'مجموعة فعالة/نشطة' : 'Active group'}</span>
              </label>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 border-t border-gray-200 dark:border-slate-700 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className={button.secondary}>
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={onSubmit}
            className={`${button.primary} ${theme.buttonPrimary} ${theme.buttonPrimaryHover}`}
          >
            <Save className="w-4 h-4" />
            <span>{isRTL ? 'حفظ' : 'Save'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

