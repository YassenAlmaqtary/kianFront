import React from 'react';
import { Edit, Trash2, DollarSign, Loader2, CheckCircle, Globe } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { Currency } from '../../types/currencies';

interface CurrenciesTableProps {
  currencies: Currency[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  onEdit: (currency: Currency) => void;
  onDelete: (currency: Currency) => void;
}

export function CurrenciesTable({
  currencies,
  language,
  loading,
  deleting,
  onEdit,
  onDelete,
}: CurrenciesTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">{isRTL ? 'جاري تحميل العملات...' : 'Loading currencies...'}</span>
      </div>
    );
  }

  if (currencies.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
          <DollarSign className="w-8 h-8 text-gray-400 dark:text-slate-500" />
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
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'اسم العملة' : 'Currency Name'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'الاختصار' : 'Shortcut'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'فاخ' : 'Fakh'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'القيمة' : 'Value'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'نشط' : 'Active'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'أساسي' : 'Base'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'الإجراءات' : 'Actions'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
          {currencies.map((c, idx) => (
            <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
              <td className="px-6 py-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div className="font-semibold text-gray-900 dark:text-white">{c.currencyName}</div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm font-medium text-gray-700 dark:text-slate-200">{c.currencyShorcut}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{c.fakhName || '-'}</td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{c.valuesCurr}</td>
              <td className="px-6 py-4 text-sm">
                {c.isActive ? (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                    <CheckCircle className="w-3.5 h-3.5" />
                    {isRTL ? 'نشط' : 'Active'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300">
                    {isRTL ? 'غير نشط' : 'Inactive'}
                  </span>
                )}
              </td>
              <td className="px-6 py-4 text-sm">
                {c.isBaseCurrency ? (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                    <Globe className="w-3.5 h-3.5" />
                    {isRTL ? 'أساسي' : 'Base'}
                  </span>
                ) : (
                  <span className="text-gray-400 dark:text-slate-500">-</span>
                )}
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <PermissionGate moduleKey="currencies" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      onClick={() => onEdit(c)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                      title={isRTL ? 'تعديل' : 'Edit'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="currencies" permissionKey={PERMISSIONS.DELETE}>
                    <button
                      onClick={() => onDelete(c)}
                      disabled={deleting === c.id}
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
