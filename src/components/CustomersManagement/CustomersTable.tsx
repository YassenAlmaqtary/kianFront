import { CheckCircle, Circle, Edit, FileText, Loader2, Phone, Tag, Trash2, User } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';

export interface CustomerRow {
  id: number;
  nameAr: string;
  nameEn: string;
  mobile: string;
  taxNumber: string;
  commercialRegister: string;
  fileNumber: string;
  creditLimit: number;
  categoryName: string;
  salesRepName: string;
  accountCode: string;
  isActive: boolean;
  /** من الـ API — للنماذج */
  groupId: number | null;
  salesmanId: number | null;
  accountId: number | null;
  address: string;
  notes: string;
}

interface CustomersTableProps {
  rows: CustomerRow[];
  language: 'ar' | 'en';
  loading?: boolean;
  deleting?: number | null;
  onEdit: (row: CustomerRow) => void;
  onDelete: (row: CustomerRow) => void;
}

export function CustomersTable({
  rows,
  language,
  loading = false,
  deleting = null,
  onEdit,
  onDelete,
}: CustomersTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        <span className={`${isRTL ? 'mr-3' : 'ml-3'} text-gray-600 dark:text-slate-400`}>
          {isRTL ? 'جاري التحميل...' : 'Loading...'}
        </span>
      </div>
    );
  }

  const th = 'px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase whitespace-nowrap';
  const td = 'px-6 py-4 text-sm text-gray-700 dark:text-slate-200 whitespace-nowrap';

  const noViewFallback = (
    <div className="text-center py-14 px-4">
      <p className="text-gray-600 dark:text-slate-400 font-medium">
        {isRTL ? 'لا تملك صلاحية عرض قائمة العملاء.' : 'You do not have permission to view customers.'}
      </p>
    </div>
  );

  return (
    <PermissionGate moduleKey="customers" permissionKey={PERMISSIONS.VIEW} fallback={noViewFallback}>
      {rows.length === 0 ? (
        <div className="text-center py-14">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
            <User className="w-8 h-8 text-gray-400 dark:text-slate-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
            {isRTL ? 'لا توجد بيانات' : 'No data'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            {isRTL ? 'ابدأ بإضافة عميل جديد من الأعلى' : 'Start by adding a new customer'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto" dir={isRTL ? 'rtl' : 'ltr'}>
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
              <tr>
                <th className={th}>#</th>
                <th className={th}>{isRTL ? 'اسم العميل (عربي)' : 'Arabic Name'}</th>
                <th className={th}>{isRTL ? 'اسم العميل (إنجليزي)' : 'English Name'}</th>
                <th className={th}>{isRTL ? 'رقم الجوال' : 'Mobile'}</th>
                <th className={th}>{isRTL ? 'الرقم الضريبي' : 'Tax No.'}</th>
                <th className={th}>{isRTL ? 'السجل التجاري' : 'CR'}</th>
                <th className={th}>{isRTL ? 'رقم الملف' : 'File No.'}</th>
                <th className={th}>{isRTL ? 'الحد الائتماني' : 'Credit Limit'}</th>
                <th className={th}>{isRTL ? 'تصنيف العميل' : 'Category'}</th>
                <th className={th}>{isRTL ? 'مندوب العميل' : 'Sales Rep'}</th>
                <th className={th}>{isRTL ? 'الحساب المالي' : 'Account'}</th>
                <th className={th}>{isRTL ? 'نشط' : 'Active'}</th>
                <th className={th}>{isRTL ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {rows.map((r, idx) => {
                const busy = deleting === r.id;
                return (
                  <tr key={r.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-slate-800">
                    <td className={`${td} text-gray-500 dark:text-slate-400`}>{idx + 1}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
                          <User className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-gray-900 dark:text-white">{r.nameAr || '-'}</span>
                      </div>
                    </td>
                    <td className={td}>{r.nameEn || '-'}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400 dark:text-slate-500" />
                        <span className="font-mono">{r.mobile || '-'}</span>
                      </div>
                    </td>
                    <td className={`${td} font-mono text-gray-600 dark:text-slate-300`}>{r.taxNumber || '-'}</td>
                    <td className={`${td} font-mono text-gray-600 dark:text-slate-300`}>{r.commercialRegister || '-'}</td>
                    <td className={`${td} font-mono text-gray-600 dark:text-slate-300`}>{r.fileNumber || '-'}</td>
                    <td className={td}>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {Number.isFinite(r.creditLimit) ? r.creditLimit.toLocaleString() : '0'}
                      </span>
                    </td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-gray-400 dark:text-slate-500" />
                        <span>{r.categoryName || '-'}</span>
                      </div>
                    </td>
                    <td className={td}>{r.salesRepName || '-'}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400 dark:text-slate-500" />
                        <span className="font-mono">{r.accountCode || '-'}</span>
                      </div>
                    </td>
                    <td className={td}>
                      <span
                        className={[
                          'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold',
                          r.isActive
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                            : 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-200',
                        ].join(' ')}
                      >
                        {r.isActive ? <CheckCircle className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                        {r.isActive ? (isRTL ? 'نشط' : 'Active') : isRTL ? 'غير نشط' : 'Inactive'}
                      </span>
                    </td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <PermissionGate moduleKey="customers" permissionKey={PERMISSIONS.EDIT}>
                          <button
                            type="button"
                            onClick={() => onEdit(r)}
                            disabled={busy}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors disabled:opacity-50"
                            title={isRTL ? 'تعديل' : 'Edit'}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </PermissionGate>
                        <PermissionGate moduleKey="customers" permissionKey={PERMISSIONS.DELETE}>
                          <button
                            type="button"
                            onClick={() => onDelete(r)}
                            disabled={busy}
                            className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50"
                            title={isRTL ? 'حذف' : 'Delete'}
                          >
                            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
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
      )}
    </PermissionGate>
  );
}
