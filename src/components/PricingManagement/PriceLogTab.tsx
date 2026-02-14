import React from 'react';
import { History } from 'lucide-react';
import type { PriceLogEntry } from '../../types/pricing';

interface PriceLogTabProps {
  language: 'ar' | 'en';
  entries: PriceLogEntry[];
  loading: boolean;
}

export function PriceLogTab({ language, entries, loading }: PriceLogTabProps) {
  const isRTL = language === 'ar';

  const headers = isRTL
    ? ['الصنف', 'القائمة', 'السعر القديم', 'السعر الجديد', 'التاريخ', 'المستخدم']
    : ['Item', 'List', 'Old Price', 'New Price', 'Date', 'User'];

  return (
    <div className={`space-y-6 ${isRTL ? 'text-right' : 'text-left'}`}>
      <h3 className="text-lg font-bold text-gray-800 dark:text-slate-200">
        {isRTL ? 'السجل' : 'Log'}
      </h3>

      <div className={`overflow-x-auto rounded-2xl border border-gray-200 dark:border-slate-700 ${isRTL ? 'text-right' : ''}`}>
        <table className="w-full" dir={isRTL ? 'rtl' : 'ltr'}>
          <thead>
            <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
              {headers.map((h) => (
                <th key={h} className={`px-6 py-4 text-sm font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <span className="animate-pulse">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  <History className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>{isRTL ? 'لا توجد سجلات' : 'No log entries'}</p>
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50">
                  <td className={`px-6 py-4 font-medium text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>{entry.itemName}</td>
                  <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{entry.listName}</td>
                  <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{entry.oldPrice.toFixed(2)}</td>
                  <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{entry.newPrice.toFixed(2)}</td>
                  <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{entry.date}</td>
                  <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{entry.user}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
