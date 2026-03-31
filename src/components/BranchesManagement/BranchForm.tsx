import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { companiesApi, type Branch, type Company, type CreateBranchData } from '../../lib/api';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface BranchFormProps {
  isOpen: boolean;
  editingBranch: Branch | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateBranchData) => void;
}

export function BranchForm({ isOpen, editingBranch, language, saving, error, onClose, onSubmit }: BranchFormProps) {
  const isRTL = language === 'ar';
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [companiesLoadError, setCompaniesLoadError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateBranchData>({
    branchName: '',
    brandId: 1,
    location: '',
    phone: '',
    numberDF: '',
    numberOFF: '',
    branchCode: '',
    status: true,
    series: 0,
    companyId: undefined,
    managerId: undefined,
    openingDate: undefined,
    closingDate: undefined,
    separateInventory: undefined,
    allowNegativeStock: undefined,
    useBranchPricing: undefined,
    useBranchVat: undefined,
    defaultWarehouseId: undefined,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    let cancelled = false;
    const loadCompanies = async () => {
      if (!isOpen) return;
      setCompaniesLoading(true);
      setCompaniesLoadError(null);
      try {
        const list = await companiesApi.getAll();
        if (!cancelled) setCompanies(list ?? []);
      } catch (e) {
        const msg = e instanceof Error ? e.message : (isRTL ? 'فشل تحميل الشركات' : 'Failed to load companies');
        if (!cancelled) setCompaniesLoadError(msg);
      } finally {
        if (!cancelled) setCompaniesLoading(false);
      }
    };
    loadCompanies();
    return () => {
      cancelled = true;
    };
  }, [isOpen, isRTL]);

  useEffect(() => {
    if (editingBranch) {
      setFormData({
        branchName: editingBranch.branchName,
        brandId: editingBranch.brandId ?? 1,
        location: editingBranch.location ?? '',
        phone: editingBranch.phone ?? '',
        numberDF: editingBranch.numberDF ?? editingBranch.numberof ?? '',
        numberOFF: editingBranch.numberOFF ?? '',
        branchCode: editingBranch.branchCode ?? '',
        status: editingBranch.status ?? true,
        series: editingBranch.series ?? 0,
        companyId: editingBranch.companyId ?? undefined,
        managerId: editingBranch.managerId ?? undefined,
        openingDate: editingBranch.openingDate ?? undefined,
        closingDate: editingBranch.closingDate ?? undefined,
        separateInventory: editingBranch.separateInventory ?? undefined,
        allowNegativeStock: editingBranch.allowNegativeStock ?? undefined,
        useBranchPricing: editingBranch.useBranchPricing ?? undefined,
        useBranchVat: editingBranch.useBranchVat ?? undefined,
        defaultWarehouseId: editingBranch.defaultWarehouseId ?? undefined,
      });
    } else {
      setFormData({
        branchName: '',
        brandId: 1,
        location: '',
        phone: '',
        numberDF: '',
        numberOFF: '',
        branchCode: '',
        status: true,
        series: 0,
        companyId: undefined,
        managerId: undefined,
        openingDate: undefined,
        closingDate: undefined,
        separateInventory: undefined,
        allowNegativeStock: undefined,
        useBranchPricing: undefined,
        useBranchVat: undefined,
        defaultWarehouseId: undefined,
      });
    }
  }, [editingBranch, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title =
    (editingBranch ? (isRTL ? 'تعديل' : 'Edit') : (isRTL ? 'إضافة جديد' : 'Add New')) +
    ' - ' +
    (isRTL ? 'إدارة الفروع' : 'Branches Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="lg" dir={isRTL ? 'rtl' : 'ltr'} section="settings">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-slate-300 border-b border-gray-200 dark:border-slate-600 pb-2">
            {isRTL ? 'بيانات أساسية' : 'Basic Info'}
          </h4>
          <FormField label={isRTL ? 'اسم الفرع' : 'Branch Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.branchName}
              onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
              placeholder={isRTL ? 'اسم الفرع' : 'Branch name'}
              className={form.input}
            />
          </FormField>

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'الموقع' : 'Location'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.location ?? ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الهاتف' : 'Phone'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.phone ?? ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={form.input}
              />
            </FormField>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'كود الفرع' : 'Branch Code'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.branchCode ?? ''}
                onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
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
                <option value="0">{isRTL ? 'موقوف' : 'Inactive'}</option>
              </select>
            </FormField>
          </div>

          <h4 className="text-sm font-semibold text-gray-700 dark:text-slate-300 border-b border-gray-200 dark:border-slate-600 pb-2 pt-2">
            {isRTL ? 'إعدادات إضافية' : 'Additional Settings'}
          </h4>
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'معرّف الشركة' : 'Company ID'} required isRTL={isRTL}>
              <select
                required
                disabled={companiesLoading}
                value={formData.companyId ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setFormData({ ...formData, companyId: v === '' ? undefined : Number(v) });
                }}
                className={form.select}
              >
                <option value="">
                  {companiesLoading ? (isRTL ? 'جاري التحميل...' : 'Loading...') : (isRTL ? 'اختر الشركة' : 'Select company')}
                </option>
                {companies.map((c) => (
                  <option key={c.companyId} value={c.companyId}>
                    {c.companyArName}{c.companyEnName ? ` - ${c.companyEnName}` : ''} (#{c.companyId})
                  </option>
                ))}
              </select>
              {companiesLoadError && (
                <div className="mt-2 text-xs text-rose-600 dark:text-rose-300">
                  {companiesLoadError}
                </div>
              )}
            </FormField>
            <FormField label={isRTL ? 'معرّف مدير الفرع' : 'Manager ID'} required isRTL={isRTL}>
              <input
                type="number"
                min={1}
                required
                value={formData.managerId ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setFormData({ ...formData, managerId: v === '' ? undefined : Number(v) });
                }}
                placeholder="-"
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'تاريخ الافتتاح' : 'Opening Date'} isRTL={isRTL}>
              <input
                type="date"
                value={formData.openingDate ? formData.openingDate.slice(0, 10) : ''}
                onChange={(e) => setFormData({ ...formData, openingDate: e.target.value || undefined })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'تاريخ الإقفال' : 'Closing Date'} isRTL={isRTL}>
              <input
                type="date"
                value={formData.closingDate ? formData.closingDate.slice(0, 10) : ''}
                onChange={(e) => setFormData({ ...formData, closingDate: e.target.value || undefined })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'المستودع الافتراضي' : 'Default Warehouse ID'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.defaultWarehouseId ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setFormData({ ...formData, defaultWarehouseId: v === '' ? undefined : Number(v) });
                }}
                placeholder="-"
                className={form.input}
              />
            </FormField>
          </div>
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'مخزون منفصل' : 'Separate Inventory'} isRTL={isRTL}>
              <select
                value={formData.separateInventory === undefined ? '' : formData.separateInventory ? '1' : '0'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    separateInventory: e.target.value === '' ? undefined : e.target.value === '1',
                  })
                }
                className={form.select}
              >
                <option value="">-</option>
                <option value="1">{isRTL ? 'نعم' : 'Yes'}</option>
                <option value="0">{isRTL ? 'لا' : 'No'}</option>
              </select>
            </FormField>
            <FormField label={isRTL ? 'السماح بمخزون سالب' : 'Allow Negative Stock'} isRTL={isRTL}>
              <select
                value={formData.allowNegativeStock === undefined ? '' : formData.allowNegativeStock ? '1' : '0'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    allowNegativeStock: e.target.value === '' ? undefined : e.target.value === '1',
                  })
                }
                className={form.select}
              >
                <option value="">-</option>
                <option value="1">{isRTL ? 'نعم' : 'Yes'}</option>
                <option value="0">{isRTL ? 'لا' : 'No'}</option>
              </select>
            </FormField>
            <FormField label={isRTL ? 'تسعير الفرع' : 'Use Branch Pricing'} isRTL={isRTL}>
              <select
                value={formData.useBranchPricing === undefined ? '' : formData.useBranchPricing ? '1' : '0'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    useBranchPricing: e.target.value === '' ? undefined : e.target.value === '1',
                  })
                }
                className={form.select}
              >
                <option value="">-</option>
                <option value="1">{isRTL ? 'نعم' : 'Yes'}</option>
                <option value="0">{isRTL ? 'لا' : 'No'}</option>
              </select>
            </FormField>
            <FormField label={isRTL ? 'ض.ق.م الفرع' : 'Use Branch VAT'} isRTL={isRTL}>
              <select
                value={formData.useBranchVat === undefined ? '' : formData.useBranchVat ? '1' : '0'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    useBranchVat: e.target.value === '' ? undefined : e.target.value === '1',
                  })
                }
                className={form.select}
              >
                <option value="">-</option>
                <option value="1">{isRTL ? 'نعم' : 'Yes'}</option>
                <option value="0">{isRTL ? 'لا' : 'No'}</option>
              </select>
            </FormField>
          </div>

          {error && <div className={errorAlert}>{error}</div>}

          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingBranch ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
