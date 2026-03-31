// import React, { useMemo } from 'react';
// import { ClipboardList, Loader2 } from 'lucide-react';
// import type { InventoryCountItem } from '../../types/inventoryCount';

// /** عدد الأيام التي نعتبر بعدها الصنف قريباً من الانتهاء (تلوين الصف) */
// const NEAR_EXPIRY_DAYS = 60;

// function parseExpiryDate(dateStr: string): Date | null {
//   if (!dateStr) return null;
//   const parts = dateStr.split(/[-/]/);
//   if (parts.length !== 3) return null;
//   const day = parseInt(parts[0], 10);
//   const month = parseInt(parts[1], 10) - 1;
//   const year = parseInt(parts[2], 10);
//   if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
//   const d = new Date(year, month, day);
//   return isNaN(d.getTime()) ? null : d;
// }

// function isNearExpiry(expiryDate: string): boolean {
//   const exp = parseExpiryDate(expiryDate);
//   if (!exp) return false;
//   const now = new Date();
//   now.setHours(0, 0, 0, 0);
//   exp.setHours(0, 0, 0, 0);
//   const diffMs = exp.getTime() - now.getTime();
//   const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
//   return diffDays >= 0 && diffDays <= NEAR_EXPIRY_DAYS;
// }

// interface InventoryCountTableProps {
//   items: InventoryCountItem[];
//   language: 'ar' | 'en';
//   loading: boolean;
// }

// export function InventoryCountTable({ items, language, loading }: InventoryCountTableProps) {
//   const isRTL = language === 'ar';

//   const headers = isRTL
//     ? ['رقم الصنف', 'اسم الصنف', 'اسم المخزن', 'الكمية الحالية', 'تاريخ الانتهاء']
//     : ['Item No.', 'Item Name', 'Store Name', 'Current Qty', 'Expiry Date'];

//   const rowsWithHighlight = useMemo(
//     () => items.map((row) => ({ ...row, nearExpiry: isNearExpiry(row.expiryDate) })),
//     [items]
//   );

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center py-20">
//         <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
//         <span className={`${isRTL ? 'mr-3' : 'ml-3'} text-gray-600 dark:text-gray-400`}>
//           {isRTL ? 'جاري التحميل...' : 'Loading...'}
//         </span>
//       </div>
//     );
//   }

//   return (
//     <div className="overflow-x-auto">
//       <table className="w-full">
//         <thead>
//           <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
//             {headers.map((h) => (
//               <th
//                 key={h}
//                 className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap"
//               >
//                 {h}
//               </th>
//             ))}
//           </tr>
//         </thead>
//         <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
//           {rowsWithHighlight.length === 0 ? (
//             <tr>
//               <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
//                 <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
//                 <p>{isRTL ? 'لا توجد أصناف للعرض' : 'No items to display'}</p>
//               </td>
//             </tr>
//           ) : (
//             rowsWithHighlight.map((row, idx) => {
//               const highlight = row.nearExpiry;
//               const rowClass = highlight
//                 ? 'bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30'
//                 : 'hover:bg-rose-50/50 dark:hover:bg-slate-700/50';
//               return (
//                 <tr key={idx} className={`${rowClass} transition-colors`}>
//                   <td className="px-6 py-4 text-gray-600 dark:text-gray-400 font-mono">{row.itemNumber}</td>
//                   <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{row.itemName}</td>
//                   <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.storeName}</td>
//                   <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.currentQuantity}</td>
//                   <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.expiryDate}</td>
//                 </tr>
//               );
//             })
//           )}
//         </tbody>
//       </table>
//     </div>
//   );
// }
