import React from 'react';
import { Edit, Trash2, Package, Loader2 } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { InventoryProduct } from '../../types/products';
import { pickPrimaryProductImagePath, resolveProductImageDisplayUrl } from '../../lib/api';
import type { Unit } from '../../types/units';
import type { ProductGroup } from '../../types/productGroups';

interface ProductsTableProps {
  products: InventoryProduct[];
  units: Unit[];
  groups: ProductGroup[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  loadingEditId?: number | null;
  onEdit: (product: InventoryProduct) => void;
  onDelete: (product: InventoryProduct) => void;
}

function getGroupName(
  groups: ProductGroup[],
  groupId: number,
  isRTL: boolean
): string {
  const group = groups.find((g) => g.groupId === groupId);
  return group ? group.groupName : isRTL ? 'غير محدد' : 'Not specified';
}

export function ProductsTable({
  products,
  units,
  groups,
  language,
  loading,
  deleting,
  loadingEditId = null,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">
          {isRTL ? 'جاري تحميل الأصناف...' : 'Loading products...'}
        </span>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
          <Package className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
          {isRTL ? 'لا توجد بيانات' : 'No data found'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          {isRTL
            ? 'ابدأ بإضافة البيانات باستخدام زر "إضافة جديد"'
            : 'Start by adding data using the "Add New" button'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
          <tr>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              #
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'اسم المنتج' : 'Product Name'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الباركود' : 'Barcode'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'المجموعة' : 'Group'}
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
          {products.map((p, idx) => {
            const thumbPath = pickPrimaryProductImagePath(p);
            const unitBarcode = p.units?.find((u) => (u.barcode ?? '').trim())?.barcode?.trim();
            const barcodeCell =
              (p.proCode ?? p.barcode ?? unitBarcode ?? '').toString().trim() || '-';
            return (
            <tr
              key={p.productId}
              className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">
                {idx + 1}
              </td>
              <td className="px-6 py-4 text-sm">
                <div className="flex items-center gap-2">
                  {thumbPath ? (
                    <img
                      src={resolveProductImageDisplayUrl(thumbPath)}
                      alt={p.productName}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                      <Package className="w-4 h-4" />
                    </div>
                  )}
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {p.productName}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200 font-mono whitespace-nowrap max-w-[140px] truncate" title={barcodeCell}>
                {barcodeCell}
              </td>
              <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                {p.groupName ?? getGroupName(groups, p.groupId, isRTL)}
              </td>
              <td className="px-6 py-4 text-sm">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    p.status
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                  }`}
                >
                  {p.status
                    ? isRTL
                      ? 'نشط'
                      : 'Active'
                    : isRTL
                      ? 'موقوف'
                      : 'Inactive'}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <PermissionGate moduleKey="products" permissionKey={PERMISSIONS.EDIT}>
                    <button
                      type="button"
                      onClick={() => onEdit(p)}
                      disabled={loadingEditId !== null}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors disabled:opacity-50"
                      title={isRTL ? 'تعديل' : 'Edit'}
                    >
                      {loadingEditId === p.productId ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Edit className="w-4 h-4" />
                      )}
                    </button>
                  </PermissionGate>
                  <PermissionGate moduleKey="products" permissionKey={PERMISSIONS.DELETE}>
                    <button
                      onClick={() => onDelete(p)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50"
                      title={isRTL ? 'حذف' : 'Delete'}
                      disabled={deleting === p.productId}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </PermissionGate>
                </div>
              </td>
            </tr>
          );
          })}
        </tbody>
      </table>
    </div>
  );
}
