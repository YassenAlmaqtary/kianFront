import React from 'react';
import { Edit, Trash2, Settings, Loader2, CheckCircle, XCircle } from 'lucide-react';
import type { PolicyRule } from '../../types/itemPolicyRules';

interface PolicyRulesTableProps {
  rules: PolicyRule[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  selectedRuleId: number | null;
  onSelectRule: (rule: PolicyRule) => void;
  onDelete: (rule: PolicyRule) => void;
}

export function PolicyRulesTable({
  rules,
  language,
  loading,
  deleting,
  selectedRuleId,
  onSelectRule,
  onDelete,
}: PolicyRulesTableProps) {
  const isRTL = language === 'ar';

  const headers = isRTL
    ? ['نوع العملية', 'حساب مدين', 'حساب دائن', 'نشط', 'ملاحظات', 'الإجراءات']
    : ['Operation Type', 'Debit Account', 'Credit Account', 'Active', 'Notes', 'Actions'];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
        <span className={`${isRTL ? 'mr-3' : 'ml-3'} text-gray-600 dark:text-gray-400`}>
          {isRTL ? 'جاري التحميل...' : 'Loading...'}
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto rounded-2xl border border-gray-200 dark:border-slate-700 ${isRTL ? 'text-right' : ''}`}>
      <table className="w-full" dir={isRTL ? 'rtl' : 'ltr'}>
        <thead>
          <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
            {headers.map((h) => (
              <th
                key={h}
                className={`px-6 py-4 text-sm font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
          {rules.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                <Settings className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>{isRTL ? 'لا توجد قواعد. اختر سياسة ثم أضف قاعدة.' : 'No rules. Select a policy and add a rule.'}</p>
              </td>
            </tr>
          ) : (
            rules.map((rule) => (
              <tr
                key={rule.id}
                className={`transition-colors ${
                  selectedRuleId === rule.id ? 'bg-rose-100 dark:bg-rose-900/20' : 'hover:bg-rose-50/50 dark:hover:bg-slate-700/50'
                }`}
              >
                <td className={`px-6 py-4 font-medium text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>
                  {rule.operationTypeName}
                </td>
                <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {rule.debitAccountCode} - {rule.debitAccountName}
                </td>
                <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {rule.creditAccountCode} - {rule.creditAccountName}
                </td>
                <td className="px-6 py-4">
                  {rule.isActive ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm">
                      <CheckCircle className="w-4 h-4" />
                      {isRTL ? 'نشط' : 'Active'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-sm">
                      <XCircle className="w-4 h-4" />
                      {isRTL ? 'غير نشط' : 'Inactive'}
                    </span>
                  )}
                </td>
                <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 text-sm max-w-xs truncate ${isRTL ? 'text-right' : 'text-left'}`} title={rule.notes}>
                  {rule.notes || '-'}
                </td>
                <td className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'}`}>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectRule(rule)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg"
                      title={isRTL ? 'تعديل' : 'Edit'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(rule)}
                      disabled={deleting === rule.id}
                      className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg disabled:opacity-50"
                      title={isRTL ? 'حذف' : 'Delete'}
                    >
                      {deleting === rule.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
