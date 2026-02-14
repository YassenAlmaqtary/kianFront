import React from 'react';
import { Plus, Edit, Trash2, Loader2, CheckCircle, XCircle, List } from 'lucide-react';
import type { PriceList } from '../../types/pricing';
import { form, button } from '../ui/theme';

interface PriceListsTabProps {
  language: 'ar' | 'en';
  lists: PriceList[];
  loading: boolean;
  onAdd: () => void;
  onEdit: (list: PriceList) => void;
  onDelete: (list: PriceList) => void;
}

export function PriceListsTab({
  language,
  lists,
  loading,
  onAdd,
  onEdit,
  onDelete,
}: PriceListsTabProps) {
  const isRTL = language === 'ar';

  const headers = isRTL ? ['اسم القائمة', 'الوصف', 'نشط', 'الإجراءات'] : ['List Name', 'Description', 'Active', 'Actions'];

  return (
    <div className="space-y-6">
      <div className={`flex flex-wrap items-center justify-between gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <h3 className="text-lg font-bold text-gray-800 dark:text-slate-200">
          {isRTL ? 'قوائم الأسعار' : 'Price Lists'}
        </h3>
        <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button type="button" onClick={onAdd} className={`${button.primary} gap-2`}>
            <Plus className="w-5 h-5" />
            {isRTL ? 'إضافة جديد' : 'Add New'}
          </button>
        </div>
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
                <td colSpan={4} className="px-6 py-12 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-rose-500" />
                </td>
              </tr>
            ) : lists.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  <List className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>{isRTL ? 'لا توجد قوائم أسعار' : 'No price lists'}</p>
                </td>
              </tr>
            ) : (
              lists.map((list) => (
                <tr key={list.id} className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50">
                  <td className={`px-6 py-4 font-medium text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>
                    {isRTL ? list.nameAr : list.nameEn}
                  </td>
                  <td className={`px-6 py-4 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{list.description || '-'}</td>
                  <td className="px-6 py-4">
                    {list.isActive ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm">
                        <CheckCircle className="w-4 h-4" />
                        {isRTL ? 'نشط' : 'Active'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-sm">
                        <XCircle className="w-4 h-4" />
                        {isRTL ? 'غير نشط' : 'Inactive'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(list)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg"
                        title={isRTL ? 'تعديل' : 'Edit'}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(list)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg"
                        title={isRTL ? 'حذف' : 'Delete'}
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
