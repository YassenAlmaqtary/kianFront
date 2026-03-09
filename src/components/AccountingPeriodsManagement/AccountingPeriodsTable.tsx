import React from 'react';
import { Edit, Trash2, Calendar, Loader2 } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { AccountingPeriod } from '../../types/accountingPeriods';

interface AccountingPeriodsTableProps {
  periods: AccountingPeriod[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  onEdit: (period: AccountingPeriod) => void;
  onDelete: (period: AccountingPeriod) => void;
}

function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toISOString().split('T')[0];
  } catch {
    return dateString;
  }
}

export function AccountingPeriodsTable({
  periods,
  language,
  loading,
  deleting,
  onEdit,
  onDelete,
}: AccountingPeriodsTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">{isRTL ? 'جاري تحميل الفترات المالية...' : 'Loading accounting periods...'}</span>
      </div>
    );
  }

  if (periods.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
          <Calendar className="w-8 h-8 text-gray-400 dark:text-slate-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
          {isRTL ? 'لا توجد بيانات' : 'No data found'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          {isRTL ? 'ابدأ بإضافة البيانات باستخدام زر "إضافة جديد"' : 'Start by adding data using the "Add New" button'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
          <tr>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">#</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'اسم الفترة' : 'Period Name'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'السنة المالية' : 'Fiscal Year'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'تاريخ البداية' : 'Start Date'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'تاريخ النهاية' : 'End Date'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'الإجراءات' : 'Actions'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
          {periods.map((period, idx) => (
            <tr key={period.periodId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
              <td className="px-6 py-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="font-semibold text-gray-900 dark:text-white">{period.periodName}</div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{period.fiscalYear}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{formatDate(period.startDate)}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{formatDate(period.endDate)}</td>
              <td className="px-6 py-4 text-sm">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    period.isClosed
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                  }`}
                >
                  {period.isClosed ? (isRTL ? 'مغلقة' : 'Closed') : (isRTL ? 'مفتوحة' : 'Open')}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <PermissionGate moduleKey="accounting-periods" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      onClick={() => onEdit(period)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                      title={isRTL ? 'تعديل' : 'Edit'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="accounting-periods" permissionKey={PERMISSIONS.DELETE}>
                    <button
                      onClick={() => onDelete(period)}
                      disabled={deleting === period.periodId}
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
