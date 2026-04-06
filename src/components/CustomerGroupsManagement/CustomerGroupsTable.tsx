import { CheckCircle, Circle, Edit, Folder, Loader2, Trash2 } from 'lucide-react';
import type { CustomerGroup } from '../../types/customerGroups';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';

interface CustomerGroupsTableProps {
  groups: CustomerGroup[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  onEdit: (group: CustomerGroup) => void;
  onDelete: (group: CustomerGroup) => void;
}

export function CustomerGroupsTable({
  groups,
  language,
  loading,
  deleting,
  onEdit,
  onDelete,
}: CustomerGroupsTableProps) {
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
        {isRTL ? 'لا تملك صلاحية عرض تصنيفات العملاء.' : 'You do not have permission to view customer categories.'}
      </p>
    </div>
  );

  return (
    <PermissionGate moduleKey="customer-groups" permissionKey={PERMISSIONS.VIEW} fallback={noViewFallback}>
      {groups.length === 0 ? (
        <div className="text-center py-14">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
            <Folder className="w-8 h-8 text-gray-400 dark:text-slate-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
            {isRTL ? 'لا توجد تصنيفات' : 'No categories'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            {isRTL ? 'ابدأ بإضافة تصنيف جديد من الأعلى' : 'Start by adding a new category'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto" dir={isRTL ? 'rtl' : 'ltr'}>
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
              <tr>
                <th className={th}>#</th>
                <th className={th}>{isRTL ? 'اسم المجموعة (عربي)' : 'Arabic Name'}</th>
                <th className={th}>{isRTL ? 'اسم المجموعة (إنجليزي)' : 'English Name'}</th>
                <th className={th}>{isRTL ? 'مجموعة نشطة' : 'Active'}</th>
                <th className={th}>{isRTL ? 'كود الحساب' : 'Account Code'}</th>
                <th className={th}>{isRTL ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {groups.map((g, idx) => {
                const busy = deleting === g.groupId;
                return (
                  <tr key={g.groupId} className="transition-colors hover:bg-gray-50 dark:hover:bg-slate-800">
                    <td className={`${td} text-gray-500 dark:text-slate-400`}>{idx + 1}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">
                          <Folder className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-gray-900 dark:text-white">{g.groupNameAr || '-'}</span>
                      </div>
                    </td>
                    <td className={td}>{g.groupNameEn || '-'}</td>
                    <td className={td}>
                      <span
                        className={[
                          'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold',
                          g.isActive
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                            : 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-200',
                        ].join(' ')}
                      >
                        {g.isActive ? <CheckCircle className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                        {g.isActive ? (isRTL ? 'نشطة' : 'Active') : isRTL ? 'غير نشطة' : 'Inactive'}
                      </span>
                    </td>
                    <td className={`${td} font-mono text-gray-600 dark:text-slate-300`}>
                      {g.accountCode != null ? String(g.accountCode) : '-'}
                    </td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <PermissionGate moduleKey="customer-groups" permissionKey={PERMISSIONS.EDIT}>
                          <button
                            type="button"
                            onClick={() => onEdit(g)}
                            disabled={busy}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors disabled:opacity-50"
                            title={isRTL ? 'تعديل' : 'Edit'}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </PermissionGate>
                        <PermissionGate moduleKey="customer-groups" permissionKey={PERMISSIONS.DELETE}>
                          <button
                            type="button"
                            onClick={() => onDelete(g)}
                            disabled={busy}
                            className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50"
                            title={isRTL ? 'حذف' : 'Delete'}
                          >
                            {busy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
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
