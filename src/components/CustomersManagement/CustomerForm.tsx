import { Loader2, Plus, Save } from 'lucide-react';
import { FormModal } from '../ui/FormModal';
import { button, form, getSectionTheme } from '../ui/theme';
import type { CustomerRow } from './CustomersTable';
import { toast } from '../Toast';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { AccountOption, CustomerFormValues } from './customerFormTypes';

export type { CustomerFormValues } from './customerFormTypes';

type Option = { id: number; nameAr: string; nameEn: string };

interface CustomerFormProps {
  isOpen: boolean;
  language: 'ar' | 'en';
  editingRow: CustomerRow | null;
  values: CustomerFormValues;
  onChange: (next: CustomerFormValues) => void;
  onClose: () => void;
  onSubmit: () => void;
  saving?: boolean;
  error?: string | null;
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
  saving = false,
  error = null,
  categories,
  salesReps,
  accounts,
}: CustomerFormProps) {
  const isRTL = language === 'ar';
  const theme = getSectionTheme('sales');
  const { allowed: canAdd } = usePermission('customers', PERMISSIONS.ADD);
  const { allowed: canEdit } = usePermission('customers', PERMISSIONS.EDIT);
  const canSave = editingRow ? canEdit : canAdd;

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
      onClose={() => {
        if (!saving) onClose();
      }}
      title={
        editingRow
          ? isRTL ? 'تعديل عميل' : 'Edit Customer'
          : isRTL ? 'إضافة عميل' : 'Add Customer'
      }
      size="lg"
      dir={isRTL ? 'rtl' : 'ltr'}
      section="sales"
      overlayClassName="!z-[60]"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={saving} className={button.secondary}>
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={saving || !canSave}
            className={`${button.primary} ${theme.buttonPrimary} ${theme.buttonPrimaryHover} inline-flex items-center gap-2 disabled:opacity-60`}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <Save className="w-4 h-4" />
            <span>{isRTL ? 'حفظ' : 'Save'}</span>
          </button>
        </>
      }
    >
      <div className="p-6">
        {error ? (
          <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 rounded-xl px-4 py-3">
            {error}
          </div>
        ) : null}
        {!canSave ? (
          <div className="mb-4 text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 rounded-xl px-4 py-3">
            {isRTL ? 'لا تملك صلاحية الحفظ لهذه العملية.' : 'You do not have permission to save for this action.'}
          </div>
        ) : null}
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
                value={values.accountId != null ? String(values.accountId) : ''}
                onChange={(e) => {
                  const id = e.target.value ? Number(e.target.value) : null;
                  const acc = accounts.find((a) => a.id === id);
                  onChange({
                    ...values,
                    accountId: id,
                    accountCode: acc?.code ?? '',
                  });
                }}
                className={form.select}
                disabled={accounts.length === 0}
              >
                {accounts.length === 0 ? (
                  <option value="">{isRTL ? 'لا توجد حسابات' : 'No accounts'}</option>
                ) : (
                  accounts.map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {accountLabel(a)}
                    </option>
                  ))
                )}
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

