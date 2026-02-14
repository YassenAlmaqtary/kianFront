import React from 'react';
import { ClipboardCheck, Loader2 } from 'lucide-react';
import type { InventoryMatchItem } from '../../types/inventoryMatch';
import { form } from '../ui/theme';

interface InventoryMatchTableProps {
  items: InventoryMatchItem[];
  language: 'ar' | 'en';
  loading: boolean;
  onInventoriedQuantityChange: (index: number, value: number | '') => void;
}

export function InventoryMatchTable({
  items,
  language,
  loading,
  onInventoriedQuantityChange,
}: InventoryMatchTableProps) {
  const isRTL = language === 'ar';

  const headers = isRTL
    ? ['رقم الصنف', 'اسم الصنف', 'اسم المخزن', 'تاريخ انتهاء الكمية', 'الكمية المتوفرة', 'الكمية المجرودة']
    : ['Item No.', 'Item Name', 'Store Name', 'Expiry Date', 'Available Qty', 'Inventoried Qty'];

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
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                <ClipboardCheck className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>{isRTL ? 'لا توجد أصناف للعرض' : 'No items to display'}</p>
              </td>
            </tr>
          ) : (
            items.map((row, idx) => (
              <tr key={idx} className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50 transition-colors">
                <td className="px-6 py-4 text-gray-600 dark:text-gray-400 font-mono">{row.itemNumber}</td>
                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{row.itemName}</td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.storeName}</td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.expiryDate}</td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.availableQuantity}</td>
                <td className="px-6 py-4">
                  <input
                    type="number"
                    min={0}
                    value={row.inventoriedQuantity === '' ? '' : row.inventoriedQuantity}
                    onChange={(e) => {
                      const v = e.target.value;
                      onInventoriedQuantityChange(idx, v === '' ? '' : Number(v));
                    }}
                    className={`${form.input} w-24 text-center py-2`}
                    placeholder="-"
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
