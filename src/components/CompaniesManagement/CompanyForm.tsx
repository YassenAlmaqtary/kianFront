import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Company, CreateCompanyData } from '../../types/companies';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface CompanyFormProps {
  isOpen: boolean;
  editingCompany: Company | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateCompanyData) => void;
}

export function CompanyForm({ isOpen, editingCompany, language, saving, error, onClose, onSubmit }: CompanyFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateCompanyData>({
    companyArName: '',
    companyEnName: '',
    websiteAddress: '',
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingCompany) {
      setFormData({
        companyArName: editingCompany.companyArName,
        companyEnName: editingCompany.companyEnName ?? '',
        websiteAddress: editingCompany.websiteAddress ?? '',
      });
    } else {
      setFormData({ companyArName: '', companyEnName: '', websiteAddress: '' });
    }
  }, [editingCompany, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title =
    (editingCompany ? (isRTL ? 'تعديل' : 'Edit') : (isRTL ? 'إضافة جديد' : 'Add New')) +
    ' - ' +
    (isRTL ? 'إدارة بيانات الشركة' : 'Company Data Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="settings">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'الاسم بالعربية' : 'Arabic Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.companyArName}
              onChange={(e) => setFormData({ ...formData, companyArName: e.target.value })}
              placeholder={isRTL ? 'مثال: شركة كيان للتجارة' : 'Example: Kayan Trading Company'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'الاسم بالإنجليزية' : 'English Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.companyEnName ?? ''}
              onChange={(e) => setFormData({ ...formData, companyEnName: e.target.value })}
              placeholder="Example: Kayan Trading Company"
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'الموقع الإلكتروني' : 'Website Address'} isRTL={isRTL}>
            <input
              type="url"
              value={formData.websiteAddress ?? ''}
              onChange={(e) => setFormData({ ...formData, websiteAddress: e.target.value })}
              placeholder={isRTL ? 'مثال: www.kayan.com' : 'Example: www.kayan.com'}
              className={form.input}
            />
          </FormField>
          {error && <div className={errorAlert}>{error}</div>}
          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingCompany ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
