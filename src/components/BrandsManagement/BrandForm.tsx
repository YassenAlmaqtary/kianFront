import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Brand, Company, CreateBrandData } from '../../types/brands';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface BrandFormProps {
  isOpen: boolean;
  editingBrand: Brand | null;
  companies: Company[];
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateBrandData) => void;
}

export function BrandForm({ isOpen, editingBrand, companies, language, saving, error, onClose, onSubmit }: BrandFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateBrandData>({
    brandArName: '',
    brandEnName: '',
    details: '',
    companyId: 0,
    status: true,
    userId: 0,
    factoryInsertId: 0,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingBrand) {
      setFormData({
        brandArName: editingBrand.brandArName,
        brandEnName: editingBrand.brandEnName,
        details: editingBrand.details || '',
        companyId: editingBrand.companyId,
        status: editingBrand.status,
        userId: editingBrand.userId,
        factoryInsertId: editingBrand.factoryInsertId,
      });
    } else {
      setFormData({
        brandArName: '',
        brandEnName: '',
        details: '',
        companyId: 0,
        status: true,
        userId: 0,
        factoryInsertId: 0,
      });
    }
  }, [editingBrand, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title =
    (editingBrand ? (isRTL ? 'تعديل' : 'Edit') : (isRTL ? 'إضافة جديد' : 'Add New')) +
    ' - ' +
    (isRTL ? 'إدارة البراندات' : 'Brands Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="settings">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم البراند (عربي)' : 'Brand Name (Arabic)'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.brandArName}
              onChange={(e) => setFormData({ ...formData, brandArName: e.target.value })}
              placeholder={isRTL ? 'مثال: شركة كيان للبرمجيات' : 'Example: Kian Software Company'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'اسم البراند (إنجليزي)' : 'Brand Name (English)'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.brandEnName}
              onChange={(e) => setFormData({ ...formData, brandEnName: e.target.value })}
              placeholder={isRTL ? 'مثال: Kian Soft' : 'Example: Kian Soft'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'التفاصيل' : 'Details'} isRTL={isRTL}>
            <textarea
              value={formData.details || ''}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              placeholder={isRTL ? 'معلومات إضافية عن البراند...' : 'Additional information about the brand...'}
              rows={3}
              className={form.input}
            />
          </FormField>
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'الشركة' : 'Company'} required isRTL={isRTL}>
              <select
                required
                value={formData.companyId}
                onChange={(e) => setFormData({ ...formData, companyId: Number(e.target.value) })}
                className={form.select}
              >
                <option value={0}>{isRTL ? 'اختر الشركة' : 'Select Company'}</option>
                {companies.map((company) => (
                  <option key={company.companyId} value={company.companyId}>
                    {company.companyArName}
                  </option>
                ))}
              </select>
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
          {error && <div className={errorAlert}>{error}</div>}
          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingBrand ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
