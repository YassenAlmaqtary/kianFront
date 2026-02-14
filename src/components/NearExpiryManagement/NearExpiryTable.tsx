import React from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import type { NearExpiryItem } from '../../types/nearExpiry';

interface NearExpiryTableProps {
  records: NearExpiryItem[];
  language: 'ar' | 'en';
  loading: boolean;
}

export function NearExpiryTable({ records, language, loading }: NearExpiryTableProps) {
  const isRTL = language === 'ar';

  const headers = isRTL
    ? ['رقم الصنف', 'اسم الصنف', 'تاريخ الانتهاء', 'الفترة المتبقية باليوم', 'الكمية المتوفرة', 'اسم المخزن']
    : ['Item No.', 'Item Name', 'Expiry Date', 'Remaining Days', 'Available Qty', 'Store Name'];

  const formatRemainingDays = (days: number) => {
    if (days < 0) return `${Math.abs(days)}-`;
    return String(days);
  };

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
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
            {headers.map((h) => (
              <th
                key={h}
                className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
          {records.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>{isRTL ? 'لا توجد أصناف قريبة الانتهاء للعرض' : 'No near expiry items to display'}</p>
              </td>
            </tr>
          ) : (
            records.map((row, idx) => {
              const isExpired = row.remainingDays < 0;
              const rowClass = isExpired
                ? 'bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30'
                : 'hover:bg-rose-50/50 dark:hover:bg-slate-700/50';
              return (
                <tr key={idx} className={`${rowClass} transition-colors`}>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400 font-mono">{row.itemNumber}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{row.itemName}</td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.expiryDate}</td>
                  <td className="px-6 py-4">
                    <span
                      className={
                        isExpired
                          ? 'font-semibold text-red-600 dark:text-red-400'
                          : 'text-gray-600 dark:text-gray-400'
                      }
                    >
                      {formatRemainingDays(row.remainingDays)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.availableQuantity}</td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.storeName}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
