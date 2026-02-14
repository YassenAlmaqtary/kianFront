import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Branch, CreateBranchData } from '../../lib/api';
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
  });

  useScrollLock(isOpen);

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
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="settings">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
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
