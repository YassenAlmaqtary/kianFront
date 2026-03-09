import React from 'react';
import { Edit, Trash2, Receipt, Loader2 } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { TaxSetup } from '../../types/taxSetups';

interface TaxSetupsTableProps {
  taxSetups: TaxSetup[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  getAccountName: (accountId: number) => string;
  onEdit: (taxSetup: TaxSetup) => void;
  onDelete: (taxSetup: TaxSetup) => void;
}

function formatDate(dateString: string): string {
  if (!dateString) return '';
  try {
    return new Date(dateString).toLocaleDateString();
  } catch {
    return dateString;
  }
}

export function TaxSetupsTable({
  taxSetups,
  language,
  loading,
  deleting,
  getAccountName,
  onEdit,
  onDelete,
}: TaxSetupsTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (taxSetups.length === 0) {
    return (
      <div className="px-6 py-8 text-center text-gray-500 dark:text-slate-400">
        {isRTL ? 'لا توجد إعدادات ضرائب' : 'No tax setups found'}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 dark:border-slate-700">
            <th className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 text-right">{isRTL ? 'رمز الضريبة' : 'Tax Code'}</th>
            <th className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 text-right">{isRTL ? 'نوع الضريبة' : 'Tax Type'}</th>
            <th className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 text-right">{isRTL ? 'الحساب' : 'Account'}</th>
            <th className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 text-right">{isRTL ? 'معدل الضريبة (%)' : 'Tax Rate (%)'}</th>
            <th className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 text-right">{isRTL ? 'تاريخ البداية' : 'Start Date'}</th>
            <th className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 text-right">{isRTL ? 'تاريخ النهاية' : 'End Date'}</th>
            <th className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 text-right">{isRTL ? 'الحالة' : 'Status'}</th>
            <th className="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 text-right">{isRTL ? 'الإجراءات' : 'Actions'}</th>
          </tr>
        </thead>
        <tbody>
          {taxSetups.map((t) => (
            <tr
              key={t.taxSetupId}
              className="border-b border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200 font-medium">{t.taxCode}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                {t.taxType === 'Sales' ? (isRTL ? 'مبيعات' : 'Sales') : (isRTL ? 'مشتريات' : 'Purchases')}
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{getAccountName(t.accountId)}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{t.taxRate}%</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{formatDate(t.startDate)}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{formatDate(t.endDate)}</td>
              <td className="px-6 py-4 text-sm">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    t.isActive
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                  }`}
                >
                  {t.isActive ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'غير نشط' : 'Inactive')}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <PermissionGate moduleKey="tax-setups" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      onClick={() => onEdit(t)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                      title={isRTL ? 'تعديل' : 'Edit'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="tax-setups" permissionKey={PERMISSIONS.DELETE}>
                    <button
                      onClick={() => onDelete(t)}
                      disabled={deleting === t.taxSetupId}
                      className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50"
                      title={isRTL ? 'حذف' : 'Delete'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </PermissionGate>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
