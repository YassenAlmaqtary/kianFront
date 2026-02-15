import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { ItemPolicy, CreateItemPolicyData, ItemTypeCode } from '../../types/itemPolicies';
import { ITEM_TYPE_OPTIONS } from '../../types/itemPolicies';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface ItemPolicyFormProps {
  isOpen: boolean;
  editingPolicy: ItemPolicy | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateItemPolicyData) => void;
}

export function ItemPolicyForm({
  isOpen,
  editingPolicy,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: ItemPolicyFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateItemPolicyData>({
    policyCode: '',
    policyName: '',
    itemType: 'inventory',
    isActive: true,
    notes: '',
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingPolicy) {
      setFormData({
        policyCode: editingPolicy.policyCode,
        policyName: editingPolicy.policyName,
        itemType: editingPolicy.itemType,
        isActive: editingPolicy.isActive,
        notes: editingPolicy.notes ?? '',
      });
    } else {
      setFormData({
        policyCode: '',
        policyName: '',
        itemType: 'inventory',
        isActive: true,
        notes: '',
      });
    }
  }, [editingPolicy, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title = editingPolicy
    ? (isRTL ? 'تعديل السياسة' : 'Edit Policy')
    : (isRTL ? 'سياسة جديدة' : 'New Policy');

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      dir={isRTL ? 'rtl' : 'ltr'}
      section="inventory"
      overlayClassName="z-[60]"
    >
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'كود السياسة' : 'Policy Code'} required isRTL={isRTL}>
            <input
              type="text"
              required
              readOnly={!!editingPolicy}
              value={formData.policyCode}
              onChange={(e) => !editingPolicy && setFormData({ ...formData, policyCode: e.target.value.trim() })}
              placeholder={isRTL ? 'مثال: AST-FIX' : 'e.g. AST-FIX'}
              className={`${form.input} ${editingPolicy ? 'bg-gray-100 dark:bg-slate-700 cursor-not-allowed' : ''}`}
            />
          </FormField>

          <FormField label={isRTL ? 'اسم السياسة' : 'Policy Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.policyName}
              onChange={(e) => setFormData({ ...formData, policyName: e.target.value })}
              placeholder={isRTL ? 'اسم السياسة' : 'Policy name'}
              className={form.input}
            />
          </FormField>

          <FormField label={isRTL ? 'نوع الصنف' : 'Item Type'} required isRTL={isRTL}>
            <select
              required
              value={formData.itemType}
              onChange={(e) => setFormData({ ...formData, itemType: e.target.value as ItemTypeCode })}
              className={form.input}
            >
              <option value="">{isRTL ? '-- اختر نوع الصنف --' : '-- Select item type --'}</option>
              {ITEM_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {isRTL ? opt.labelAr : opt.labelEn}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label={isRTL ? 'نشط' : 'Active'} isRTL={isRTL}>
            <label className={`flex items-center gap-2 cursor-pointer w-fit ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500 bg-white dark:bg-slate-800"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isRTL ? 'نشط' : 'Active'}
              </span>
            </label>
          </FormField>

          <FormField label={isRTL ? 'ملاحظات' : 'Notes'} isRTL={isRTL}>
            <textarea
              value={formData.notes ?? ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={isRTL ? 'ملاحظات (اختياري)' : 'Notes (optional)'}
              rows={3}
              className={`${form.input} min-h-[80px] resize-y`}
            />
          </FormField>

          {error && <div className={errorAlert}>{error}</div>}

          <div
            className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isRTL ? 'حفظ' : 'Save'}</span>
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
