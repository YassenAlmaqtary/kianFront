import React from 'react';
import { Edit, Trash2, Shield, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { ItemPolicy } from '../../types/itemPolicies';
import { ITEM_TYPE_OPTIONS } from '../../types/itemPolicies';

interface ItemPoliciesTableProps {
  policies: ItemPolicy[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  onEdit: (policy: ItemPolicy) => void;
  onDelete: (policy: ItemPolicy) => void;
}

function getItemTypeLabel(itemType: string, isRTL: boolean): string {
  const opt = ITEM_TYPE_OPTIONS.find((o) => o.value === itemType);
  return opt ? (isRTL ? opt.labelAr : opt.labelEn) : itemType;
}

export function ItemPoliciesTable({
  policies,
  language,
  loading,
  deleting,
  onEdit,
  onDelete,
}: ItemPoliciesTableProps) {
  const isRTL = language === 'ar';

  const headers = isRTL
    ? ['كود السياسة', 'اسم السياسة', 'نوع الصنف', 'نشط', 'ملاحظات', 'الإجراءات']
    : ['Policy Code', 'Policy Name', 'Item Type', 'Active', 'Notes', 'Actions'];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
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
          {policies.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                <Shield className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>{isRTL ? 'لا توجد سياسات أصناف' : 'No item policies'}</p>
              </td>
            </tr>
          ) : (
            policies.map((policy) => (
              <tr key={policy.id} className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50 transition-colors">
                <td className={`px-6 py-4 font-medium text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>
                  {policy.policyCode}
                </td>
                <td className={`px-6 py-4 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {policy.policyName}
                </td>
                <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {getItemTypeLabel(policy.itemType, isRTL)}
                </td>
                <td className="px-6 py-4">
                  {policy.isActive ? (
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
                <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 text-sm max-w-xs truncate ${isRTL ? 'text-right' : 'text-left'}`} title={policy.notes}>
                  {policy.notes || '-'}
                </td>
                <td className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'}`}>
                  <div className="flex gap-2">
                    <PermissionGate moduleKey="item-policies" permissionKey={PERMISSIONS.EDIT}>
                      <button
                        type="button"
                        onClick={() => onEdit(policy)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg"
                        title={isRTL ? 'تعديل' : 'Edit'}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </PermissionGate>
                    <PermissionGate moduleKey="item-policies" permissionKey={PERMISSIONS.DELETE}>
                      <button
                        type="button"
                        onClick={() => onDelete(policy)}
                        disabled={deleting === policy.id}
                        className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg disabled:opacity-50"
                        title={isRTL ? 'حذف' : 'Delete'}
                      >
                        {deleting === policy.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </PermissionGate>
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
