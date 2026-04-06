import { useEffect, useState } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import type { CustomerGroup, CreateCustomerGroupData } from '../../types/customerGroups';
import { useScrollLock } from '../../hooks/useScrollLock';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';
import { modalCard, overlayStack, button, form, getHeaderGradient, getSectionTheme } from '../ui/theme';

export type AccountSelectOption = { id: number; code: string; nameAr: string; nameEn: string };

interface CustomerGroupFormProps {
  isOpen: boolean;
  language: 'ar' | 'en';
  editingGroup: CustomerGroup | null;
  accounts: AccountSelectOption[];
  accountsLoading: boolean;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateCustomerGroupData) => void;
}

export function CustomerGroupForm({
  isOpen,
  language,
  editingGroup,
  accounts,
  accountsLoading,
  saving,
  error,
  onClose,
  onSubmit,
}: CustomerGroupFormProps) {
  const isRTL = language === 'ar';
  const theme = getSectionTheme('sales');
  const { allowed: canAdd } = usePermission('customer-groups', PERMISSIONS.ADD);
  const { allowed: canEdit } = usePermission('customer-groups', PERMISSIONS.EDIT);
  const canSave = editingGroup ? canEdit : canAdd;

  const [formData, setFormData] = useState<CreateCustomerGroupData>({
    groupNameAr: '',
    groupNameEn: '',
    isActive: true,
    accountId: 0,
    accountCode: 0,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    if (editingGroup) {
      setFormData({
        groupNameAr: editingGroup.groupNameAr ?? '',
        groupNameEn: editingGroup.groupNameEn ?? '',
        isActive: editingGroup.isActive,
        accountId: editingGroup.accountId ?? 0,
        accountCode: Number(editingGroup.accountCode) || 0,
      });
      return;
    }
    const first = accounts[0];
    setFormData({
      groupNameAr: '',
      groupNameEn: '',
      isActive: true,
      accountId: first?.id ?? 0,
      accountCode: first ? Number(first.code) || 0 : 0,
    });
  }, [editingGroup, isOpen]);

  useEffect(() => {
    if (!isOpen || editingGroup || accounts.length === 0) return;
    setFormData((prev) => {
      const hasDraft = prev.groupNameAr.trim() || prev.groupNameEn.trim();
      if (hasDraft || prev.accountId !== 0) return prev;
      const first = accounts[0];
      return {
        ...prev,
        accountId: first.id,
        accountCode: Number(first.code) || 0,
      };
    });
  }, [accounts, isOpen, editingGroup]);

  const accountLabel = (opt: AccountSelectOption) =>
    isRTL ? `${opt.code} — ${opt.nameAr}` : `${opt.code} — ${opt.nameEn}`;

  const onAccountChange = (accountId: number) => {
    const acc = accounts.find((a) => a.id === accountId);
    setFormData((prev) => ({
      ...prev,
      accountId,
      accountCode: acc ? Number(acc.code) || 0 : 0,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div
      className={overlayStack}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <div className={`${modalCard} max-w-3xl w-full mx-auto`} onClick={(e) => e.stopPropagation()}>
        <div className={`${getHeaderGradient('sales')} p-5 sm:p-6 text-white flex items-center justify-between gap-3`}>
          <div className="min-w-0">
            <h3 className="text-xl font-bold truncate">
              {editingGroup
                ? isRTL
                  ? 'تعديل تصنيف العملاء'
                  : 'Edit Customer Category'
                : isRTL
                  ? 'إضافة تصنيف العملاء'
                  : 'Add Customer Category'}
            </h3>
            <p className="text-sm opacity-90 truncate mt-1">
              {isRTL ? 'أدخل بيانات التصنيف ثم اضغط حفظ' : 'Fill the category details then click Save'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className={`${button.icon} text-white disabled:opacity-50`}
            aria-label={isRTL ? 'إغلاق' : 'Close'}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 sm:p-6 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6">
                <label className={form.label(isRTL)}>{isRTL ? 'اسم المجموعة (عربي)' : 'Arabic Name'}</label>
                <input
                  value={formData.groupNameAr}
                  onChange={(e) => setFormData({ ...formData, groupNameAr: e.target.value })}
                  className={form.input}
                  dir="rtl"
                  placeholder={isRTL ? 'مثال: عملاء VIP' : 'e.g. عملاء VIP'}
                />
              </div>
              <div className="lg:col-span-6">
                <label className={form.label(isRTL)}>{isRTL ? 'اسم المجموعة (إنجليزي)' : 'English Name'}</label>
                <input
                  value={formData.groupNameEn}
                  onChange={(e) => setFormData({ ...formData, groupNameEn: e.target.value })}
                  className={form.input}
                  dir="ltr"
                  placeholder={isRTL ? 'VIP customers' : 'e.g. VIP customers'}
                />
              </div>
              <div className="lg:col-span-12">
                <label className={form.label(isRTL)}>{isRTL ? 'الحساب المحاسبي' : 'Accounting account'}</label>
                <select
                  value={String(formData.accountId)}
                  onChange={(e) => onAccountChange(Number(e.target.value))}
                  className={form.select}
                  disabled={accountsLoading || accounts.length === 0}
                >
                  {accounts.length === 0 && (
                    <option value="0">{isRTL ? 'لا توجد حسابات (تحميل أو فارغ)' : 'No accounts (loading or empty)'}</option>
                  )}
                  {accounts.map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {accountLabel(a)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-12">
                <label className="inline-flex items-center gap-2 select-none text-sm font-medium text-gray-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 dark:border-slate-700 text-rose-600 focus:ring-rose-500"
                  />
                  <span>{isRTL ? 'مجموعة فعالة/نشطة' : 'Active group'}</span>
                </label>
              </div>
              {error ? (
                <div className="lg:col-span-12 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 rounded-xl px-4 py-3">
                  {error}
                </div>
              ) : null}
              {!canSave ? (
                <div className="lg:col-span-12 text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 rounded-xl px-4 py-3">
                  {isRTL
                    ? 'لا تملك صلاحية الحفظ لهذه العملية.'
                    : 'You do not have permission to save for this action.'}
                </div>
              ) : null}
            </div>
          </div>

          <div className="p-5 sm:p-6 border-t border-gray-200 dark:border-slate-700 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} disabled={saving} className={button.secondary}>
              {isRTL ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={saving || accountsLoading || !canSave}
              className={`${button.primary} ${theme.buttonPrimary} ${theme.buttonPrimaryHover} inline-flex items-center gap-2 disabled:opacity-60`}
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <Save className="w-4 h-4" />
              <span>{isRTL ? 'حفظ' : 'Save'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
