import React from 'react';
import { ArrowRightLeft, Loader2 } from 'lucide-react';
import type { ItemMovementRecord } from '../../types/itemMovement';

interface ItemMovementTableProps {
  records: ItemMovementRecord[];
  language: 'ar' | 'en';
  loading: boolean;
}

export function ItemMovementTable({ records, language, loading }: ItemMovementTableProps) {
  const isRTL = language === 'ar';

  const headers = isRTL
    ? [
        'رقم العملية',
        'رقم الصنف',
        'اسم الصنف',
        'اسم المورد',
        'اسم العميل',
        'الكمية',
        'الوحدة',
        'نوع الحركة',
        'سعر الشراء',
        'سعر البيع',
        'تاريخ العملية',
      ]
    : [
        'Operation No.',
        'Item No.',
        'Item Name',
        'Supplier Name',
        'Customer Name',
        'Quantity',
        'Unit',
        'Movement Type',
        'Purchase Price',
        'Sale Price',
        'Operation Date',
      ];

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
                className="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
          {records.length === 0 ? (
            <tr>
              <td colSpan={11} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                <ArrowRightLeft className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>{isRTL ? 'لا توجد حركات للفترة والعناصر المحددة' : 'No movements for the selected period and items'}</p>
              </td>
            </tr>
          ) : (
            records.map((row, idx) => (
              <tr
                key={idx}
                className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400 font-mono">{row.operationNumber}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.itemNumber}</td>
                <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{row.itemName}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.supplierName}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.customerName}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.quantity}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.unit}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.movementType}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.purchasePrice}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.salePrice}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.operationDate}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
