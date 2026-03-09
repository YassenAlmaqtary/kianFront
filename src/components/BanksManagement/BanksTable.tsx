import React from 'react';
import { Edit2, Trash2, Power, RefreshCw, Search, Check, AlertCircle } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { Bank } from '../../types/banks';

interface BanksTableProps {
  banks: Bank[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  togglingStatus: number | null;
  onEdit: (bank: Bank) => void;
  onDelete: (bank: Bank) => void;
  onToggleStatus: (bank: Bank) => void;
}

export function BanksTable({
  banks,
  language,
  loading,
  deleting,
  togglingStatus,
  onEdit,
  onDelete,
  onToggleStatus,
}: BanksTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (banks.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500 dark:text-slate-400">
        {isRTL ? 'لا توجد بنوك' : 'No banks found'}
      </div>
    );
  }

  return (
    <table className="w-full">
      <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
        <tr>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
            {isRTL ? 'اسم البنك' : 'Bank Name'}
          </th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
            {isRTL ? 'الرمز' : 'Code'}
          </th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
            {isRTL ? 'رمز السويفت' : 'Swift Code'}
          </th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
            {isRTL ? 'جهة الاتصال' : 'Contact'}
          </th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
            {isRTL ? 'الهاتف' : 'Phone'}
          </th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
            {isRTL ? 'الحالة' : 'Status'}
          </th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
            {isRTL ? 'الإجراءات' : 'Actions'}
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
        {banks.map((bank) => (
          <tr
            key={bank.bankID}
            className={`hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors ${!bank.isActive ? 'bg-red-50 dark:bg-red-900/10' : ''}`}
          >
            <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{bank.bankName}</td>
            <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">{bank.bankCode || '-'}</td>
            <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">{bank.swiftCode || '-'}</td>
            <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">{bank.contactPerson || '-'}</td>
            <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">{bank.phone || '-'}</td>
            <td className="px-4 py-3">
              <span
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                  bank.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                }`}
              >
                {bank.isActive ? (
                  <>
                    <Check className="w-3 h-3" /> {isRTL ? 'نشط' : 'Active'}
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3 h-3" /> {isRTL ? 'غير نشط' : 'Inactive'}
                  </>
                )}
              </span>
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center gap-2">
                <PermissionGate moduleKey="banks" permissionKey={PERMISSIONS.EDIT}>
                  <button
                    onClick={() => onEdit(bank)}
                    className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded transition-colors"
                    title={isRTL ? 'تعديل' : 'Edit'}
                  >
                    <Edit2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </button>
                </PermissionGate>
                <PermissionGate moduleKey="banks" permissionKey={PERMISSIONS.EDIT}>
                  <button
                    onClick={() => onToggleStatus(bank)}
                    disabled={togglingStatus === bank.bankID}
                    className="p-1 hover:bg-yellow-100 dark:hover:bg-yellow-900/40 rounded transition-colors disabled:opacity-50"
                    title={isRTL ? 'تغيير الحالة' : 'Toggle Status'}
                  >
                    <Power className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                  </button>
                </PermissionGate>
                <PermissionGate moduleKey="banks" permissionKey={PERMISSIONS.DELETE}>
                  <button
                    onClick={() => onDelete(bank)}
                    disabled={deleting === bank.bankID}
                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded transition-colors disabled:opacity-50"
                    title={isRTL ? 'حذف' : 'Delete'}
                  >
                    <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                  </button>
                </PermissionGate>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
