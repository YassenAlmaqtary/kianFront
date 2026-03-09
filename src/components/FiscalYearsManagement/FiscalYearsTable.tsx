import React from 'react';
import { Edit, Trash2, Calendar, Loader2, Lock, Unlock } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { FiscalYear } from '../../types/fiscalYears';

interface FiscalYearsTableProps {
  fiscalYears: FiscalYear[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  togglingStatus: number | null;
  onEdit: (fy: FiscalYear) => void;
  onDelete: (fy: FiscalYear) => void;
  onToggleStatus: (fy: FiscalYear) => void;
}

function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toISOString().split('T')[0];
  } catch {
    return dateString;
  }
}

export function FiscalYearsTable({
  fiscalYears,
  language,
  loading,
  deleting,
  togglingStatus,
  onEdit,
  onDelete,
  onToggleStatus,
}: FiscalYearsTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">{isRTL ? 'جاري تحميل البيانات...' : 'Loading data...'}</span>
      </div>
    );
  }

  if (fiscalYears.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
          <Calendar className="w-8 h-8 text-gray-400 dark:text-slate-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
          {isRTL ? 'لا توجد بيانات' : 'No data found'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          {isRTL ? 'ابدأ بإضافة سنة مالية جديدة' : 'Start by adding a new fiscal year'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-right" dir={isRTL ? 'rtl' : 'ltr'}>
        <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
          <tr>
            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">#</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'السنة' : 'Year'}</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'تاريخ البداية' : 'Start Date'}</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'تاريخ النهاية' : 'End Date'}</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase text-center">{isRTL ? 'الإجراءات' : 'Actions'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
          {fiscalYears.map((fy, idx) => (
            <tr key={fy.fiscalYearId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
              <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">{fy.year}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{formatDate(fy.startDate)}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{formatDate(fy.endDate)}</td>
              <td className="px-6 py-4 text-sm">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    fy.isClosed
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                  }`}
                >
                  {fy.isClosed ? (isRTL ? 'مغلقة' : 'Closed') : (isRTL ? 'مفتوحة' : 'Open')}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center justify-center gap-2">
                  <PermissionGate moduleKey="fiscal-years" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      onClick={() => onToggleStatus(fy)}
                      className={`p-2 rounded-lg transition-colors ${
                        fy.isClosed
                          ? 'text-orange-600 hover:bg-orange-50 dark:text-orange-300 dark:hover:bg-orange-900/40'
                          : 'text-green-600 hover:bg-green-50 dark:text-green-300 dark:hover:bg-green-900/40'
                      }`}
                      title={fy.isClosed ? (isRTL ? 'إعادة فتح' : 'Reopen') : (isRTL ? 'إغلاق' : 'Close')}
                      disabled={togglingStatus === fy.fiscalYearId}
                    >
                      {togglingStatus === fy.fiscalYearId ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : fy.isClosed ? (
                        <Unlock className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="fiscal-years" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      onClick={() => onEdit(fy)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                      title={isRTL ? 'تعديل' : 'Edit'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="fiscal-years" permissionKey={PERMISSIONS.DELETE}>
                    <button
                      onClick={() => onDelete(fy)}
                      disabled={deleting === fy.fiscalYearId || fy.isClosed}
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
