import React, { useState, useCallback, useMemo } from 'react';
import type { ItemPolicy } from '../../types/itemPolicies';
import type {
  PolicyRule,
  CreatePolicyRuleData,
  AccountOption,
  OperationTypeCode,
} from '../../types/itemPolicyRules';
import { OPERATION_TYPE_OPTIONS } from '../../types/itemPolicyRules';
import { PolicyRulesHeader } from './PolicyRulesHeader';
import { PolicyRuleFormSection } from './PolicyRuleFormSection';
import { PolicyRulesTable } from './PolicyRulesTable';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2, RefreshCw } from 'lucide-react';
import { overlay, modalCard, managementMaxWidth, contentPadding } from '../ui/theme';
import { button } from '../ui/theme';

/** حسابات ثابتة للعرض (ستُستبدل بجلب من accountsApi لاحقاً) */
const STATIC_ACCOUNTS: AccountOption[] = [
  { id: 1, code: '30102', nameAr: 'الأسهم المدفوعة', nameEn: 'Paid-up Shares' },
  { id: 2, code: '101030001', nameAr: 'مخزون الفرع الرئيسي', nameEn: 'Main Branch Inventory' },
  { id: 3, code: '20101', nameAr: 'الموردون', nameEn: 'Suppliers' },
  { id: 4, code: '10101', nameAr: 'الصندوق', nameEn: 'Cash' },
  { id: 5, code: '40101', nameAr: 'مبيعات', nameEn: 'Sales' },
];

/** قواعد ثابتة (سياسة أصل ثابت - policyId: 1) */
let nextRuleId = 10;
const STATIC_RULES: PolicyRule[] = [
  {
    id: 1,
    policyId: 1,
    operationType: 'sales-invoice',
    operationTypeName: 'فاتورة مبيعات',
    debitAccountId: 1,
    debitAccountCode: '30102',
    debitAccountName: 'الأسهم المدفوعة',
    creditAccountId: 2,
    creditAccountCode: '101030001',
    creditAccountName: 'مخزون الفرع الرئيسي',
    isActive: true,
    notes: '',
  },
];

function getOperationTypeName(code: OperationTypeCode, isRTL: boolean): string {
  const opt = OPERATION_TYPE_OPTIONS.find((o) => o.value === code);
  return opt ? (isRTL ? opt.labelAr : opt.labelEn) : String(code);
}

function buildRuleFromForm(
  data: CreatePolicyRuleData,
  id: number,
  isRTL: boolean,
  accounts: AccountOption[]
): PolicyRule {
  const debit = accounts.find((a) => a.id === data.debitAccountId);
  const credit = accounts.find((a) => a.id === data.creditAccountId);
  return {
    id,
    policyId: data.policyId,
    operationType: data.operationType,
    operationTypeName: getOperationTypeName(data.operationType, isRTL),
    debitAccountId: data.debitAccountId,
    debitAccountCode: debit?.code ?? '',
    debitAccountName: isRTL ? (debit?.nameAr ?? '') : (debit?.nameEn ?? ''),
    creditAccountId: data.creditAccountId,
    creditAccountCode: credit?.code ?? '',
    creditAccountName: isRTL ? (credit?.nameAr ?? '') : (credit?.nameEn ?? ''),
    isActive: data.isActive,
    notes: data.notes,
  };
}

const emptyFormData: CreatePolicyRuleData = {
  policyId: 0,
  operationType: 'sales-invoice',
  debitAccountId: 0,
  creditAccountId: 0,
  isActive: true,
  notes: '',
};

interface ItemPolicyRulesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  policies: ItemPolicy[];
  onClose: () => void;
}

export function ItemPolicyRulesManagement({
  language,
  isDarkMode,
  policies,
  onClose,
}: ItemPolicyRulesManagementProps) {
  const isRTL = language === 'ar';
  const [selectedPolicyId, setSelectedPolicyId] = useState<number | null>(policies[0]?.id ?? null);
  const [rules, setRules] = useState<PolicyRule[]>(STATIC_RULES);
  const [formData, setFormData] = useState<CreatePolicyRuleData>(emptyFormData);
  const [selectedRuleId, setSelectedRuleId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [ruleToDelete, setRuleToDelete] = useState<PolicyRule | null>(null);

  const accounts = STATIC_ACCOUNTS;
  const selectedPolicy = useMemo(
    () => policies.find((p) => p.id === selectedPolicyId),
    [policies, selectedPolicyId]
  );

  const filteredRules = useMemo(
    () => (selectedPolicyId != null ? rules.filter((r) => r.policyId === selectedPolicyId) : []),
    [rules, selectedPolicyId]
  );

  const resetForm = useCallback(() => {
    setFormData({
      ...emptyFormData,
      policyId: selectedPolicyId ?? 0,
    });
    setSelectedRuleId(null);
  }, [selectedPolicyId]);

  const handlePolicyChange = useCallback(
    (policyId: number | null) => {
      setSelectedPolicyId(policyId);
      setFormData({ ...emptyFormData, policyId: policyId ?? 0 });
      setSelectedRuleId(null);
    },
    []
  );

  const handleAddRule = useCallback(() => {
    if (!selectedPolicyId || !formData.operationType || !formData.debitAccountId || !formData.creditAccountId) return;
    setSaving(true);
    const newRule = buildRuleFromForm(
      { ...formData, policyId: selectedPolicyId },
      nextRuleId++,
      isRTL,
      accounts
    );
    setTimeout(() => {
      setRules((prev) => [...prev, newRule]);
      setFormData({ ...emptyFormData, policyId: selectedPolicyId });
      setSelectedRuleId(null);
      setSaving(false);
    }, 300);
  }, [selectedPolicyId, formData, isRTL, accounts]);

  const handleSaveRule = useCallback(() => {
    if (!selectedRuleId || !selectedPolicyId) return;
    const rule = rules.find((r) => r.id === selectedRuleId);
    if (!rule) return;
    setSaving(true);
    const updated = buildRuleFromForm(
      { ...formData, policyId: selectedPolicyId },
      rule.id,
      isRTL,
      accounts
    );
    setTimeout(() => {
      setRules((prev) => prev.map((r) => (r.id === selectedRuleId ? updated : r)));
      setFormData({ ...emptyFormData, policyId: selectedPolicyId });
      setSelectedRuleId(null);
      setSaving(false);
    }, 300);
  }, [selectedRuleId, selectedPolicyId, formData, rules, isRTL, accounts]);

  const handleSelectRule = useCallback((rule: PolicyRule) => {
    setSelectedRuleId(rule.id);
    setFormData({
      policyId: rule.policyId,
      operationType: rule.operationType,
      debitAccountId: rule.debitAccountId,
      creditAccountId: rule.creditAccountId,
      isActive: rule.isActive,
      notes: rule.notes ?? '',
    });
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setTimeout(() => setLoading(false), 400);
  }, []);

  const handleDeleteRule = useCallback(async (id: number) => {
    setDeleting(id);
    setRules((prev) => prev.filter((r) => r.id !== id));
    setRuleToDelete(null);
    if (selectedRuleId === id) resetForm();
    setDeleting(null);
  }, [selectedRuleId, resetForm]);

  const onDeleteConfirm = useCallback(async () => {
    if (!ruleToDelete) return;
    await handleDeleteRule(ruleToDelete.id);
    setRuleToDelete(null);
  }, [ruleToDelete, handleDeleteRule]);

  const formDataWithPolicy = useMemo(
    () => ({ ...formData, policyId: selectedPolicyId ?? 0 }),
    [formData, selectedPolicyId]
  );

  return (
    <>
      <div
        className={`${overlay} z-[60]`}
        dir={isRTL ? 'rtl' : 'ltr'}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className={`${modalCard} ${managementMaxWidth} mx-auto`} onClick={(e) => e.stopPropagation()}>
          <PolicyRulesHeader language={language} onClose={onClose} />

          <div className={`flex-1 overflow-y-auto ${contentPadding} ${isRTL ? 'text-right' : 'text-left'}`}>
            <div className={`${managementMaxWidth} mx-auto space-y-6`}>
              {/* اختيار السياسة */}
              <div className="rounded-2xl border border-gray-200 dark:border-slate-700 p-4">
                <label className={`block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {isRTL ? 'سياسة:' : 'Policy:'}
                </label>
                <select
                  value={selectedPolicyId ?? ''}
                  onChange={(e) => handlePolicyChange(e.target.value ? Number(e.target.value) : null)}
                  className="w-full max-w-md px-4 py-2.5 border border-gray-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                >
                  <option value="">{isRTL ? '-- اختر السياسة --' : '-- Select policy --'}</option>
                  {policies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {isRTL ? p.policyName : p.policyCode}
                    </option>
                  ))}
                </select>
                {selectedPolicy && (
                  <p className="mt-2 text-sm text-gray-600 dark:text-slate-400">
                    {isRTL ? 'السياسة المحددة:' : 'Selected:'} {isRTL ? selectedPolicy.policyName : selectedPolicy.policyCode}
                  </p>
                )}
              </div>

              {/* نموذج إضافة/تعديل قاعدة */}
              {selectedPolicyId != null && (
                <PolicyRuleFormSection
                  language={language}
                  formData={formDataWithPolicy}
                  accounts={accounts}
                  onFormChange={(data) => setFormData({ ...data, policyId: selectedPolicyId })}
                  onAdd={handleAddRule}
                  onSave={handleSaveRule}
                  saving={saving}
                  selectedRuleId={selectedRuleId}
                />
              )}

              {/* جدول القواعد */}
              <div className="space-y-3">
                <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-slate-200">
                    {isRTL ? 'قواعد السياسة' : 'Policy Rules'}
                  </h3>
                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={loading}
                    className={`${button.secondary} gap-2`}
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    {isRTL ? 'تحديث' : 'Refresh'}
                  </button>
                </div>
                <PolicyRulesTable
                  rules={filteredRules}
                  language={language}
                  loading={loading}
                  deleting={deleting}
                  selectedRuleId={selectedRuleId}
                  onSelectRule={handleSelectRule}
                  onDelete={setRuleToDelete}
                />
              </div>

              <div className="text-sm text-gray-600 dark:text-slate-400">
                {isRTL ? 'إجمالي القواعد:' : 'Total Rules:'} {filteredRules.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {ruleToDelete && (
        <ConfirmDialog
          isOpen={!!ruleToDelete}
          onClose={() => setRuleToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف القاعدة؟`
              : 'Are you sure you want to delete this rule?'
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === ruleToDelete.id}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
        />
      )}
    </>
  );
}
