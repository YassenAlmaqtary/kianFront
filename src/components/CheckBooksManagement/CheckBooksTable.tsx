import React from 'react';
import { Edit2, Trash2, Power, RefreshCw, Check, AlertCircle, AlertTriangle, Calendar } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { CheckBook } from '../../types/checkBooks';

interface CheckBooksTableProps {
  checkBooks: CheckBook[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  togglingStatus: number | null;
  getStatusLabel: (status: number) => string;
  getStatusColor: (status: number) => string;
  onEdit: (cb: CheckBook) => void;
  onDelete: (cb: CheckBook) => void;
  onToggleStatus: (cb: CheckBook) => void;
}

export function CheckBooksTable({
  checkBooks,
  language,
  loading,
  deleting,
  togglingStatus,
  getStatusLabel,
  getStatusColor,
  onEdit,
  onDelete,
  onToggleStatus,
}: CheckBooksTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (checkBooks.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500 dark:text-slate-400">
        {isRTL ? 'لا توجد دفاتر شيكات' : 'No check books found'}
      </div>
    );
  }

  return (
    <table className="w-full">
      <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
        <tr>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'رقم الدفتر' : 'Book #'}</th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'اسم الدفتر' : 'Name'}</th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'البنك' : 'Bank'}</th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'الحساب' : 'Account'}</th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'النطاق' : 'Range'}</th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'الشيكات المتبقية' : 'Remaining'}</th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'تاريخ الإصدار' : 'Issue Date'}</th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">{isRTL ? 'الإجراءات' : 'Actions'}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
        {checkBooks.map((cb) => {
          const isLowStock = cb.status === 1 && (cb.remainingChecks ?? 0) <= cb.alertBeforeEnd;
          const rowClass =
            cb.status === 2 || cb.status === 3
              ? 'bg-red-50 dark:bg-red-900/10'
              : isLowStock
                ? 'bg-yellow-50 dark:bg-yellow-900/10'
                : 'hover:bg-gray-50 dark:hover:bg-slate-800';
          return (
            <tr key={cb.checkBookID} className={rowClass}>
              <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{cb.checkBookNumber}</td>
              <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">{cb.checkBookName || '-'}</td>
              <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">{cb.bankAccount?.bank?.bankName || '-'}</td>
              <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">{cb.bankAccount?.accountName || '-'}</td>
              <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">
                {cb.startCheckNumber} - {cb.endCheckNumber}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    isLowStock ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                  }`}
                >
                  {isLowStock && <AlertTriangle className="w-3 h-3" />}
                  {cb.remainingChecks ?? 0}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(cb.issueDate).toLocaleDateString()}
                </div>
              </td>
              <td className="px-4 py-3">
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(cb.status)}`}>
                  {cb.status === 1 && <Check className="w-3 h-3" />}
                  {cb.status === 3 && <AlertCircle className="w-3 h-3" />}
                  {getStatusLabel(cb.status)}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <PermissionGate moduleKey="check-books" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      onClick={() => onEdit(cb)}
                      className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded transition-colors"
                      title={isRTL ? 'تعديل' : 'Edit'}
                    >
                      <Edit2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="check-books" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      onClick={() => onToggleStatus(cb)}
                      disabled={togglingStatus === cb.checkBookID}
                      className="p-1 hover:bg-yellow-100 dark:hover:bg-yellow-900/40 rounded transition-colors disabled:opacity-50"
                      title={isRTL ? 'تغيير الحالة' : 'Toggle Status'}
                    >
                      <Power className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="check-books" permissionKey={PERMISSIONS.DELETE}>
                    <button
                      onClick={() => onDelete(cb)}
                      disabled={deleting === cb.checkBookID}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded transition-colors disabled:opacity-50"
                      title={isRTL ? 'حذف' : 'Delete'}
                    >
                      <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </button>
                  </PermissionGate>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
