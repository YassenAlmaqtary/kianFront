import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import type { Salesman, CreateSalesmanData } from '../../types/salesmen';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';
import { button, form, getSectionTheme } from '../ui/theme';
import { FormModal } from '../ui/FormModal';

interface SalesRepFormProps {
  isOpen: boolean;
  language: 'ar' | 'en';
  editingSalesman: Salesman | null;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateSalesmanData) => void;
}

export function SalesRepForm({
  isOpen,
  language,
  editingSalesman,
  saving,
  error,
  onClose,
  onSubmit,
}: SalesRepFormProps) {
  const isRTL = language === 'ar';
  const theme = getSectionTheme('sales');
  const { allowed: canAdd } = usePermission('sales-reps', PERMISSIONS.ADD);
  const { allowed: canEdit } = usePermission('sales-reps', PERMISSIONS.EDIT);
  const canSave = editingSalesman ? canEdit : canAdd;

  const [formData, setFormData] = useState<CreateSalesmanData>({
    salesmanNameAr: '',
    salesmanNameEn: '',
    phone: '',
    commissionRate: 0,
    isActive: true,
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingSalesman) {
      setFormData({
        salesmanNameAr: editingSalesman.salesmanNameAr ?? '',
        salesmanNameEn: editingSalesman.salesmanNameEn ?? '',
        phone: editingSalesman.phone ?? '',
        commissionRate: Number(editingSalesman.commissionRate) || 0,
        isActive: editingSalesman.isActive,
      });
    } else {
      setFormData({
        salesmanNameAr: '',
        salesmanNameEn: '',
        phone: '',
        commissionRate: 0,
        isActive: true,
      });
    }
  }, [editingSalesman, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={() => {
        if (!saving) onClose();
      }}
      title={
        editingSalesman
          ? isRTL
            ? 'تعديل مندوب المبيعات'
            : 'Edit Sales Rep'
          : isRTL
            ? 'إضافة مندوب مبيعات'
            : 'Add Sales Rep'
      }
      size="md"
      dir={isRTL ? 'rtl' : 'ltr'}
      section="sales"
      overlayClassName="!z-[60]"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={saving} className={button.secondary}>
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="submit"
            form="sales-rep-form"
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
      <form id="sales-rep-form" onSubmit={handleSubmit} className="flex flex-col flex-1">
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6">
              <label className={form.label(isRTL)}>{isRTL ? 'اسم المندوب (عربي)' : 'Arabic Name'}</label>
              <input
                value={formData.salesmanNameAr}
                onChange={(e) => setFormData({ ...formData, salesmanNameAr: e.target.value })}
                className={form.input}
                dir="rtl"
                placeholder={isRTL ? 'مثال: عمر عبدالعزيز' : 'e.g. عمر عبدالعزيز'}
              />
            </div>
            <div className="lg:col-span-6">
              <label className={form.label(isRTL)}>{isRTL ? 'اسم المندوب (إنجليزي)' : 'English Name'}</label>
              <input
                value={formData.salesmanNameEn}
                onChange={(e) => setFormData({ ...formData, salesmanNameEn: e.target.value })}
                className={form.input}
                dir="ltr"
                placeholder={isRTL ? 'Omar abdulaziz' : 'e.g. Omar abdulaziz'}
              />
            </div>
            <div className="lg:col-span-6">
              <label className={form.label(isRTL)}>{isRTL ? 'رقم الجوال' : 'Mobile'}</label>
              <input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={form.input}
                dir="ltr"
                placeholder={isRTL ? 'مثال: 774260842' : 'e.g. 774260842'}
                inputMode="tel"
              />
            </div>
            <div className="lg:col-span-4">
              <label className={form.label(isRTL)}>{isRTL ? 'نسبة العمولة %' : 'Commission %'}</label>
              <input
                type="number"
                value={Number.isFinite(formData.commissionRate) ? formData.commissionRate : 0}
                onChange={(e) => setFormData({ ...formData, commissionRate: Number(e.target.value) || 0 })}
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
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                />
                <span>{isRTL ? 'مندوب نشط' : 'Active'}</span>
              </label>
            </div>
            {error ? (
              <div className="lg:col-span-12 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 rounded-xl px-4 py-3">
                {error}
              </div>
            ) : null}
            {!canSave ? (
              <div className="lg:col-span-12 text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 rounded-xl px-4 py-3">
                {isRTL ? 'لا تملك صلاحية الحفظ لهذه العملية.' : 'You do not have permission to save for this action.'}
              </div>
            ) : null}
          </div>
        </div>
      </form>
    </FormModal>
  );
}
