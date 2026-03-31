import React from 'react';
import { Edit, Trash2, Users, Loader2, Store, UserCircle } from 'lucide-react';
import type { ApiUser } from '../../types/users';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';

interface UsersTableProps {
  users: ApiUser[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  getBranchName: (branchId: number) => string;
  getEmployeeName: (employeeId: number | null | undefined) => string;
  onEdit: (user: ApiUser) => void;
  onDelete: (user: ApiUser) => void;
}

export function UsersTable({
  users,
  language,
  loading,
  deleting,
  getBranchName,
  getEmployeeName,
  onEdit,
  onDelete,
}: UsersTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">{isRTL ? 'جاري تحميل المستخدمين...' : 'Loading users...'}</span>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
          <Users className="w-8 h-8 text-gray-400 dark:text-slate-500" />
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
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'اسم المستخدم' : 'User Name'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'الفرع' : 'Branch'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'الموظف' : 'Employee'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'نوع المستخدم' : 'User Type'}</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">{isRTL ? 'الإجراءات' : 'Actions'}</th>
          </tr>
        </thead>
        <PermissionGate moduleKey="Settings_UserPermissions" permissionKey={PERMISSIONS.VIEW}>
          <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
            {users.map((u, idx) => (
              <tr key={u.userId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-cyan-100 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-300">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="font-semibold text-gray-900 dark:text-white">{u.userName}</div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700 dark:text-slate-200">{getBranchName(u.branchId)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <UserCircle className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-700 dark:text-slate-200">{getEmployeeName(u.employeeId)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200 font-semibold">{u.typeId}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <PermissionGate moduleKey="Settings_UserPermissions" permissionKey={PERMISSIONS.EDIT}>
                      <button
                        onClick={() => onEdit(u)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                        title={isRTL ? 'تعديل' : 'Edit'}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </PermissionGate>
                    <PermissionGate moduleKey="Settings_UserPermissions" permissionKey={PERMISSIONS.DELETE}>
                      <button
                        onClick={() => onDelete(u)}
                        disabled={deleting === u.userId}
                        className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50"
                        title={isRTL ? 'حذف' : 'Delete'}
                      >
                        <Trash2 className="w-4 h-4" />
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
