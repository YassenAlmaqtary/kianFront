import React from 'react';
import { Edit, Trash2, Tag, Loader2, Building2 } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { Brand } from '../../types/brands';

interface BrandsTableProps {
  brands: Brand[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  getCompanyName: (companyId: number) => string;
  onEdit: (brand: Brand) => void;
  onDelete: (brand: Brand) => void;
}

export function BrandsTable({ brands, language, loading, deleting, getCompanyName, onEdit, onDelete }: BrandsTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">{isRTL ? 'جاري تحميل البراندات...' : 'Loading brands...'}</span>
      </div>
    );
  }

  if (brands.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
          <Tag className="w-8 h-8 text-gray-400 dark:text-slate-500" />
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
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'اسم البراند (عربي)' : 'Brand Name (Arabic)'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'اسم البراند (إنجليزي)' : 'Brand Name (English)'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'التفاصيل' : 'Details'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الشركة' : 'Company'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الحالة' : 'Status'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الإجراءات' : 'Actions'}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
          {brands.map((b, idx) => (
            <tr key={b.brandId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
              <td className="px-6 py-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300">
                    <Tag className="w-4 h-4" />
                  </div>
                  <div className="font-semibold text-gray-900 dark:text-white">{b.brandArName}</div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span className="font-semibold text-gray-700 dark:text-slate-200">{b.brandEnName}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{b.details || '-'}</td>
              <td className="px-6 py-4 text-sm">
                <span className="text-gray-700 dark:text-slate-200">{getCompanyName(b.companyId)}</span>
              </td>
              <td className="px-6 py-4 text-sm">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    b.status
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                  }`}
                >
                  {b.status ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'موقوف' : 'Inactive')}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <PermissionGate moduleKey="brands" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      onClick={() => onEdit(b)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                      title={isRTL ? 'تعديل' : 'Edit'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="brands" permissionKey={PERMISSIONS.DELETE}>
                    <button
                      onClick={() => onDelete(b)}
                      disabled={deleting === b.brandId}
                      className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50"
                      title={isRTL ? 'حذف' : 'Delete'}
                    >
                      {deleting === b.brandId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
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
