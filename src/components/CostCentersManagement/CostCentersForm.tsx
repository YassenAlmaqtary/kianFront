import React from 'react';
import { FileText, Save, Loader2 } from 'lucide-react';
import type { CostCenter, CreateCostCenterData } from '../../types/costCenters';
import type { Branch } from '../../types/branches';
import { FormField } from '../ui';
import { form, button, errorAlert, accent } from '../ui/theme';

interface CostCentersFormProps {
  language: 'ar' | 'en';
  formData: CreateCostCenterData;
  setFormData: React.Dispatch<React.SetStateAction<CreateCostCenterData>>;
  branches: Branch[];
  costCenters: CostCenter[];
  selectedCostCenter: CostCenter | null;
  loadingBranches: boolean;
  saving: boolean;
  error: string | null;
  getLevelText: (level: number) => string;
  onReset: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose?: () => void;
}

export function CostCentersForm({
  language,
  formData,
  setFormData,
  branches,
  costCenters,
  selectedCostCenter,
  loadingBranches,
  saving,
  error,
  getLevelText,
  onReset,
  onSubmit,
  onClose,
}: CostCentersFormProps) {
  const isRTL = language === 'ar';
  const levelValue = selectedCostCenter?.level ?? (formData.parentId ? 2 : 1);

  return (
    <div className="w-1/2 border-r border-gray-200 dark:border-slate-700 flex flex-col bg-gray-50 dark:bg-slate-800">
      <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="text-sm font-semibold text-gray-700 dark:text-slate-300">
          {isRTL ? 'بيانات مركز التكلفة' : 'Cost Center Data'}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        {error && <div className={`mb-4 ${errorAlert}`}>{error}</div>}
        <form onSubmit={onSubmit} className={`space-y-4 ${isRTL ? 'text-right' : ''}`}>
          <FormField label={isRTL ? 'كود المركز' : 'Center Code'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.costCenterCode}
              onChange={(e) => setFormData((prev) => ({ ...prev, costCenterCode: e.target.value }))}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'اسم المركز' : 'Center Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.costCenterName}
              onChange={(e) => setFormData((prev) => ({ ...prev, costCenterName: e.target.value }))}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'الفرع' : 'Branch'} required isRTL={isRTL}>
            <select
              required
              value={formData.branchId}
              onChange={(e) => setFormData((prev) => ({ ...prev, branchId: Number(e.target.value) }))}
              className={form.select}
              disabled={loadingBranches}
            >
              <option value={0}>{isRTL ? 'اختر الفرع' : 'Select Branch'}</option>
              {branches.map((branch) => (
                <option key={branch.branchId ?? (branch as any).id} value={branch.branchId ?? (branch as any).id}>
                  {branch.branchName ?? (branch as any).branchCode}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label={isRTL ? 'المركز الرئيسي' : 'Main Center'} isRTL={isRTL}>
            <select
              value={formData.parentId ?? ''}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, parentId: e.target.value ? Number(e.target.value) : null }))
              }
              className={form.select}
            >
              <option value="">{isRTL ? 'بدون رئيسي (مستوى أول)' : 'No Parent (Level One)'}</option>
              {costCenters
                .filter((cc) => !selectedCostCenter || cc.costCenterId !== selectedCostCenter.costCenterId)
                .map((cc) => (
                  <option key={cc.costCenterId} value={cc.costCenterId}>
                    {cc.costCenterCode} - {cc.costCenterName}
                  </option>
                ))}
            </select>
          </FormField>
          <FormField label={isRTL ? 'المستوى' : 'Level'} isRTL={isRTL}>
            <input
              type="text"
              value={getLevelText(levelValue)}
              readOnly
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed"
            />
          </FormField>
          <FormField label="" isRTL={isRTL}>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
                className={`w-4 h-4 rounded ${accent.checkbox}`}
              />
              <span className="text-sm font-medium text-gray-700 dark:text-slate-200">{isRTL ? 'مفعل' : 'Active'}</span>
            </label>
          </FormField>
          <FormField label={isRTL ? 'ملاحظات' : 'Notes'} isRTL={isRTL}>
            <textarea
              value={formData.notes ?? ''}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              rows={4}
              className={form.input}
            />
          </FormField>
          <div className={`flex gap-3 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="button" onClick={onReset} className={button.secondary}>
              <FileText className="w-4 h-4" />
              <span>{isRTL ? 'جديد' : 'New'}</span>
            </button>
            <button type="submit" disabled={saving} className={button.primary}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isRTL ? 'حفظ' : 'Save'}</span>
            </button>
            {onClose && (
              <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl font-medium bg-red-500 hover:bg-red-600 text-white transition-colors">
                {isRTL ? 'إغلاق' : 'Close'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
