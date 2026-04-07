import React from 'react';
import { Edit, Trash2, Warehouse, Loader2, MapPin, Store as StoreIcon, Users } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { Store } from '../../types/stores';

interface StoresTableProps {
  stores: Store[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  getBranchName: (branchId: number) => string;
  getUserName: (userId: number) => string;
  onEdit: (store: Store) => void;
  onDelete: (store: Store) => void;
}

export function StoresTable({
  stores,
  language,
  loading,
  deleting,
  getBranchName,
  getUserName,
  onEdit,
  onDelete,
}: StoresTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">{isRTL ? 'جاري تحميل المخازن...' : 'Loading stores...'}</span>
      </div>
    );
  }

  if (stores.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
          <Warehouse className="w-8 h-8 text-gray-400 dark:text-slate-500" />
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
              {isRTL ? 'اسم المخزن' : 'Store Name'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الموقع' : 'Location'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الفرع' : 'Branch'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'المستخدم' : 'User'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'رقم الطلب' : 'Order Number'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الحالة' : 'Status'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الإجراءات' : 'Actions'}
            </th>
          </tr>
        </thead>
        <PermissionGate moduleKey="Inventory_WarehouseSetup" permissionKey={PERMISSIONS.VIEW}>
          <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
            {stores.map((s, idx) => (
              <tr key={s.storeId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-300">
                      <Warehouse className="w-4 h-4" />
                    </div>
                    <div className="font-semibold text-gray-900 dark:text-white">{s.storeName}</div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700 dark:text-slate-200">{s.locationStore}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <StoreIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700 dark:text-slate-200">{getBranchName(s.branchId)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700 dark:text-slate-200">{getUserName(s.userId)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200 font-semibold">{s.orderNumber}</td>
                <td className="px-6 py-4 text-sm">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      s.status
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                    }`}
                  >
                    {s.status ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'موقوف' : 'Inactive')}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <PermissionGate moduleKey="Inventory_WarehouseSetup" permissionKey={PERMISSIONS.EDIT}>
                      <button
                        onClick={() => onEdit(s)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                        title={isRTL ? 'تعديل' : 'Edit'}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </PermissionGate>
                    <PermissionGate moduleKey="Inventory_WarehouseSetup" permissionKey={PERMISSIONS.DELETE}>
                      <button
                        onClick={() => onDelete(s)}
                        disabled={deleting === s.storeId}
                        className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50"
                        title={isRTL ? 'حذف' : 'Delete'}
                      >
                        {deleting === s.storeId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </PermissionGate>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </PermissionGate>
      </table>
    </div>
  );
}
