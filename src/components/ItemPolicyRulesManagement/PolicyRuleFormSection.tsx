import React from 'react';
import type { CreatePolicyRuleData, OperationTypeCode, AccountOption } from '../../types/itemPolicyRules';
import { OPERATION_TYPE_OPTIONS } from '../../types/itemPolicyRules';
import { FormField } from '../ui';
import { form, button } from '../ui/theme';

interface PolicyRuleFormSectionProps {
  language: 'ar' | 'en';
  formData: CreatePolicyRuleData;
  accounts: AccountOption[];
  onFormChange: (data: CreatePolicyRuleData) => void;
  onAdd: () => void;
  onSave: () => void;
  saving: boolean;
  selectedRuleId: number | null;
}

export function PolicyRuleFormSection({
  language,
  formData,
  accounts,
  onFormChange,
  onAdd,
  onSave,
  saving,
  selectedRuleId,
}: PolicyRuleFormSectionProps) {
  const isRTL = language === 'ar';

  return (
    <div className={`rounded-2xl border border-gray-200 dark:border-slate-700 p-6 ${isRTL ? 'text-right' : 'text-left'}`}>
      <h3 className={`text-lg font-bold text-gray-800 dark:text-slate-200 mb-4 ${isRTL ? 'text-right' : 'text-left'}`}>
        {isRTL ? 'إضافة / تعديل قاعدة' : 'Add / Edit Rule'}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <FormField label={isRTL ? 'نوع العملية' : 'Operation Type'} required isRTL={isRTL}>
          <select
            value={formData.operationType || ''}
            onChange={(e) => onFormChange({ ...formData, operationType: (e.target.value || 'sales-invoice') as OperationTypeCode })}
            className={form.input}
          >
            {OPERATION_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isRTL ? opt.labelAr : opt.labelEn}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label={isRTL ? 'حساب مدين' : 'Debit Account'} required isRTL={isRTL}>
          <select
            value={formData.debitAccountId || ''}
            onChange={(e) => onFormChange({ ...formData, debitAccountId: Number(e.target.value) || 0 })}
            className={form.input}
          >
            <option value="">{isRTL ? 'اختر الحساب المدين' : 'Choose Debit Account'}</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.code} - {isRTL ? acc.nameAr : acc.nameEn}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label={isRTL ? 'حساب دائن' : 'Credit Account'} required isRTL={isRTL}>
          <select
            value={formData.creditAccountId || ''}
            onChange={(e) => onFormChange({ ...formData, creditAccountId: Number(e.target.value) || 0 })}
            className={form.input}
          >
            <option value="">{isRTL ? 'اختر الحساب الدائن' : 'Choose Credit Account'}</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.code} - {isRTL ? acc.nameAr : acc.nameEn}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label={isRTL ? 'نشط' : 'Active'} isRTL={isRTL}>
          <label className={`flex items-center gap-2 cursor-pointer w-fit ${isRTL ? 'flex-row-reverse' : ''}`}>
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => onFormChange({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500 bg-white dark:bg-slate-800"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{isRTL ? 'نشط' : 'Active'}</span>
          </label>
        </FormField>
      </div>
      <div className="mt-4">
        <FormField label={isRTL ? 'ملاحظات' : 'Notes'} isRTL={isRTL}>
          <textarea
            value={formData.notes ?? ''}
            onChange={(e) => onFormChange({ ...formData, notes: e.target.value })}
            placeholder={isRTL ? 'ملاحظات (اختياري)' : 'Notes (optional)'}
            rows={2}
            className={`${form.input} resize-y`}
          />
        </FormField>
      </div>
      <div className={`flex gap-3 mt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button type="button" onClick={onAdd} disabled={saving} className={button.secondary}>
          {isRTL ? 'إضافة قاعدة' : 'Add Rule'}
        </button>
        <button type="button" onClick={onSave} disabled={saving || !selectedRuleId} className={button.primary}>
          {isRTL ? 'حفظ' : 'Save'}
        </button>
      </div>
    </div>
  );
}
