import React from 'react';
import { Edit, Trash2, Package, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { ProductGroup } from '../../types/productGroups';

interface ProductGroupsTableProps {
  groups: ProductGroup[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  onEdit: (group: ProductGroup) => void;
  onDelete: (group: ProductGroup) => void;
}

export function ProductGroupsTable({ groups, language, loading, deleting, onEdit, onDelete }: ProductGroupsTableProps) {
  const isRTL = language === 'ar';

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
            <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
              {isRTL ? 'المعرف' : 'ID'}
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
              {isRTL ? 'اسم المجموعة' : 'Group Name'}
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
              {isRTL ? 'ترتيب العرض' : 'Display Order'}
            </th>
            <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
              {isRTL ? 'الحالة' : 'Status'}
            </th>
            <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
              {isRTL ? 'الإجراءات' : 'Actions'}
            </th>
          </tr>
        </thead>
        <PermissionGate moduleKey="Settings_InventoryGroups" permissionKey={PERMISSIONS.VIEW}>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
            {groups.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  <Package className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                  <p>{isRTL ? 'لا توجد مجموعات منتجات' : 'No product groups found'}</p>
                </td>
              </tr>
            ) : (
              groups.map((group) => (
                <tr
                  key={group.groupId}
                  className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400 font-mono">#{group.groupId}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-lg">
                        <Package className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{group.groupName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{group.arrayShow}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      {group.status ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-medium">
                          <CheckCircle className="w-4 h-4" />
                          {isRTL ? 'نشط' : 'Active'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-sm font-medium">
                          <XCircle className="w-4 h-4" />
                          {isRTL ? 'غير نشط' : 'Inactive'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <PermissionGate moduleKey="Settings_InventoryGroups" permissionKey={PERMISSIONS.EDIT}>
                        <button
                          onClick={() => onEdit(group)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title={isRTL ? 'تعديل' : 'Edit'}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </PermissionGate>
                      <PermissionGate moduleKey="Settings_InventoryGroups" permissionKey={PERMISSIONS.DELETE}>
                        <button
                          onClick={() => onDelete(group)}
                          disabled={deleting === group.groupId}
                          className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                          title={isRTL ? 'حذف' : 'Delete'}
                        >
                          {deleting === group.groupId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      </PermissionGate>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </PermissionGate>
      </table>
    </div>
  );
}
