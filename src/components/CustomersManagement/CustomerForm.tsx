import { Plus, Save } from 'lucide-react';
import { FormModal } from '../ui/FormModal';
import { button, form, getSectionTheme } from '../ui/theme';
import type { CustomerRow } from './CustomersTable';
import { toast } from '../Toast';

type Option = { id: number; nameAr: string; nameEn: string };
type AccountOption = { code: string; nameAr: string; nameEn: string };

export type CustomerFormValues = {
  nameAr: string;
  nameEn: string;
  mobile: string;
  taxNumber: string;
  commercialRegister: string;
  fileNumber: string;
  address: string;
  notes: string;
  creditLimit: number;
  categoryId: number | null;
  salesRepId: number | null;
  accountCode: string;
  isActive: boolean;
};

interface CustomerFormProps {
  isOpen: boolean;
  language: 'ar' | 'en';
  editingRow: CustomerRow | null;
  values: CustomerFormValues;
  onChange: (next: CustomerFormValues) => void;
  onClose: () => void;
  onSubmit: () => void;
  categories: Option[];
  salesReps: Option[];
  accounts: AccountOption[];
}

export function CustomerForm({
  isOpen,
  language,
  editingRow,
  values,
  onChange,
  onClose,
  onSubmit,
  categories,
  salesReps,
  accounts,
}: CustomerFormProps) {
  const isRTL = language === 'ar';
  const theme = getSectionTheme('sales');

  const optLabel = (o: Option) => (isRTL ? o.nameAr : o.nameEn);
  const accountLabel = (a: AccountOption) => (isRTL ? `${a.code} - ${a.nameAr}` : `${a.code} - ${a.nameEn}`);
  const soon = () =>
    toast.info(
      isRTL ? 'تنبيه' : 'Notice',
      isRTL ? 'سيتم ربط هذه العملية لاحقاً عند تجهيز الـ API.' : 'This action will be wired once the API is ready.',
    );

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingRow
          ? isRTL ? 'تعديل عميل' : 'Edit Customer'
          : isRTL ? 'إضافة عميل' : 'Add Customer'
      }
      size="lg"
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
            <label className={form.label(isRTL)}>{isRTL ? 'اسم العميل (عربي)' : 'Arabic Name'}</label>
            <input
              value={values.nameAr}
              onChange={(e) => onChange({ ...values, nameAr: e.target.value })}
              className={form.input}
              dir="rtl"
              placeholder={isRTL ? 'مثال: ماريا' : 'e.g. ماريا'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'اسم العميل (إنجليزي)' : 'English Name'}</label>
            <input
              value={values.nameEn}
              onChange={(e) => onChange({ ...values, nameEn: e.target.value })}
              className={form.input}
              dir="ltr"
              placeholder={isRTL ? 'Maria' : 'e.g. Maria'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'الرقم الضريبي' : 'Tax Number'}</label>
            <input
              value={values.taxNumber}
              onChange={(e) => onChange({ ...values, taxNumber: e.target.value })}
              className={form.input}
              dir="ltr"
              placeholder={isRTL ? '—' : '—'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'السجل التجاري' : 'Commercial Register'}</label>
            <input
              value={values.commercialRegister}
              onChange={(e) => onChange({ ...values, commercialRegister: e.target.value })}
              className={form.input}
              dir="ltr"
              placeholder={isRTL ? '—' : '—'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'رقم الجوال' : 'Mobile'}</label>
            <input
              value={values.mobile}
              onChange={(e) => onChange({ ...values, mobile: e.target.value })}
              className={form.input}
              dir="ltr"
              inputMode="numeric"
              placeholder={isRTL ? 'مثال: 774260842' : 'e.g. 774260842'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'تصنيف العميل' : 'Customer Category'}</label>
            <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <select
                value={values.categoryId ?? ''}
                onChange={(e) => onChange({ ...values, categoryId: e.target.value ? Number(e.target.value) : null })}
                className={form.select}
              >
                <option value="">{isRTL ? '— اختر —' : '— Select —'}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {optLabel(c)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={soon}
                className="p-2 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                title={isRTL ? 'إضافة تصنيف' : 'Add category'}
              >
                <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'رقم الملف' : 'File No.'}</label>
            <input
              value={values.fileNumber}
              onChange={(e) => onChange({ ...values, fileNumber: e.target.value })}
              className={form.input}
              dir="ltr"
              placeholder={isRTL ? '—' : '—'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'العنوان' : 'Address'}</label>
            <input
              value={values.address}
              onChange={(e) => onChange({ ...values, address: e.target.value })}
              className={form.input}
              dir={isRTL ? 'rtl' : 'ltr'}
              placeholder={isRTL ? '—' : '—'}
            />
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'مندوب العميل' : 'Sales Rep'}</label>
            <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <select
                value={values.salesRepId ?? ''}
                onChange={(e) => onChange({ ...values, salesRepId: e.target.value ? Number(e.target.value) : null })}
                className={form.select}
              >
                <option value="">{isRTL ? '— اختر —' : '— Select —'}</option>
                {salesReps.map((s) => (
                  <option key={s.id} value={s.id}>
                    {optLabel(s)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={soon}
                className="p-2 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                title={isRTL ? 'إضافة مندوب' : 'Add sales rep'}
              >
                <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'الحساب المالي' : 'Accounting Account'}</label>
            <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <select
                value={values.accountCode}
                onChange={(e) => onChange({ ...values, accountCode: e.target.value })}
                className={form.select}
              >
                {accounts.map((a) => (
                  <option key={a.code} value={a.code}>
                    {accountLabel(a)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={soon}
                className="p-2 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                title={isRTL ? 'إضافة حساب' : 'Add account'}
              >
                <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <label className={form.label(isRTL)}>{isRTL ? 'الحد الائتماني' : 'Credit Limit'}</label>
            <input
              type="number"
              value={Number.isFinite(values.creditLimit) ? values.creditLimit : 0}
              onChange={(e) => onChange({ ...values, creditLimit: Number(e.target.value) || 0 })}
              className={form.input}
              dir="ltr"
              min={0}
              step={0.01}
            />
          </div>
          <div className="lg:col-span-12">
            <label className={form.label(isRTL)}>{isRTL ? 'ملاحظات' : 'Notes'}</label>
            <textarea
              value={values.notes}
              onChange={(e) => onChange({ ...values, notes: e.target.value })}
              className={form.input}
              rows={3}
              dir={isRTL ? 'rtl' : 'ltr'}
            />
          </div>
          <div className="lg:col-span-6 flex items-end">
            <label className="inline-flex items-center gap-2 select-none text-sm font-medium text-gray-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={values.isActive}
                onChange={(e) => onChange({ ...values, isActive: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{isRTL ? 'عميل نشط' : 'Active customer'}</span>
            </label>
          </div>
        </div>
      </div>
    </FormModal>
  );
}

