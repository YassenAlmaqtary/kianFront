import React from 'react';
import { Plus, Edit, Trash2, Loader2, Building2 } from 'lucide-react';
import type { BranchPriceList } from '../../types/pricing';
import { button } from '../ui/theme';

interface BranchLinkTabProps {
  language: 'ar' | 'en';
  rows: BranchPriceList[];
  loading: boolean;
  onAdd: () => void;
  onEdit: (row: BranchPriceList) => void;
  onDelete: (row: BranchPriceList) => void;
}

export function BranchLinkTab({
  language,
  rows,
  loading,
  onAdd,
  onEdit,
  onDelete,
}: BranchLinkTabProps) {
  const isRTL = language === 'ar';

  const headers = isRTL ? ['الفرع', 'القائمة', 'افتراضي', 'الأولوية', 'الإجراءات'] : ['Branch', 'List', 'Default', 'Priority', 'Actions'];

  return (
    <div className="space-y-6">
      <div className={`flex flex-wrap items-center justify-between gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <h3 className="text-lg font-bold text-gray-800 dark:text-slate-200">
          {isRTL ? 'ربط الفروع' : 'Link Branches'}
        </h3>
        <button type="button" onClick={onAdd} className={`${button.primary} gap-2`}>
          <Plus className="w-5 h-5" />
          {isRTL ? 'إضافة جديد' : 'Add New'}
        </button>
      </div>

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
                <td colSpan={5} className="px-6 py-12 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-rose-500" />
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>{isRTL ? 'لا توجد ربط فروع' : 'No branch links'}</p>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50">
                  <td className={`px-6 py-4 font-medium text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>{row.branchName}</td>
                  <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{row.priceListName}</td>
                  <td className="px-6 py-4">
                    <input type="checkbox" checked={row.isDefault} readOnly className="rounded text-rose-600" />
                  </td>
                  <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{row.priority}</td>
                  <td className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'}`}>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(row)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg"
                        title={isRTL ? 'تعديل' : 'Edit'}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(row)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
