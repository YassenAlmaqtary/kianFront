import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { ApiUser, CreateUserData } from '../../types/users';
import type { Branch } from '../../types/branches';
import type { EmployeeLookupItem } from '../../lib/api/endpoints/employees';
import type { ApiRole } from '../../lib/api/endpoints/roles';
import { userBranchesApi } from '../../lib/api';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface UserFormProps {
  isOpen: boolean;
  editingUser: ApiUser | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  branches: Branch[];
  employees: EmployeeLookupItem[];
  roles: ApiRole[];
  onClose: () => void;
  onSubmit: (data: CreateUserData) => void;
}

const defaultFormData: CreateUserData = {
  userName: '',
  userPassword: '',
  fullName: '',
  email: '',
  phone: '',
  employeeId: null,
  isActive: true,
  branchId: 0,
  roleId: null,
};

export function UserForm({
  isOpen,
  editingUser,
  language,
  saving,
  error,
  branches,
  employees,
  roles,
  onClose,
  onSubmit,
}: UserFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateUserData>(defaultFormData);

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingUser) {
      const branchId = Number(editingUser.branchId);
      setFormData({
        userName: editingUser.userName,
        userPassword: '',
        fullName: editingUser.fullName ?? '',
        email: editingUser.email ?? '',
        phone: editingUser.phone ?? '',
        employeeId: editingUser.employeeId ?? null,
        isActive: editingUser.isActive !== false,
        branchId: branchId || 0,
        roleId: editingUser.roleId ?? null,
      });

      // إذا كان الفرع غير معروض من الـ API، جلب الربط من UserBranches (الفرع الافتراضي أو الأول)
      if ((!branchId || branchId === 0) && editingUser.userId) {
        userBranchesApi
          .getByUserId(editingUser.userId)
          .then((links) => {
            const defaultBranch = links.find((l) => l.isDefault) ?? links[0];
            if (defaultBranch?.branchId) {
              setFormData((prev) => ({ ...prev, branchId: defaultBranch.branchId }));
            }
          })
          .catch(() => {});
      }
    } else {
      setFormData(defaultFormData);
    }
  }, [editingUser, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title =
    (editingUser ? (isRTL ? 'تعديل' : 'Edit') : (isRTL ? 'إضافة جديد' : 'Add New')) +
    ' - ' +
    (isRTL ? 'إدارة المستخدمين' : 'Users Management');

  const branchIdKey = (b: Branch) => b.branchId ?? (b as { id?: number }).id ?? 0;

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="settings">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم المستخدم' : 'User Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.userName}
              onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
              placeholder={isRTL ? 'مثال: admin, user1' : 'Example: admin, user1'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'الاسم الكامل' : 'Full name'} isRTL={isRTL}>
            <input
              type="text"
              value={formData.fullName ?? ''}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder={isRTL ? 'مثال: أحمد محمد' : 'Example: John Doe'}
              className={form.input}
            />
          </FormField>
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'البريد الإلكتروني' : 'Email'} isRTL={isRTL}>
              <input
                type="email"
                value={formData.email ?? ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="user@example.com"
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الهاتف' : 'Phone'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.phone ?? ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder={isRTL ? 'مثال: 05xxxxxxxx' : 'Phone number'}
                className={form.input}
              />
            </FormField>
          </div>
          <FormField label={isRTL ? 'كلمة المرور' : 'Password'} required={!editingUser} isRTL={isRTL}>
            <input
              type="password"
              required={!editingUser}
              value={formData.userPassword}
              onChange={(e) => setFormData({ ...formData, userPassword: e.target.value })}
              placeholder={isRTL ? 'أدخل كلمة المرور' : 'Enter password'}
              className={form.input}
            />
            {editingUser && (
              <p className={`text-xs text-gray-500 dark:text-slate-400 mt-1 ${isRTL ? 'text-right' : ''}`}>
                {isRTL ? 'اتركه فارغاً إذا لم ترد تغيير كلمة المرور' : "Leave empty if you don't want to change the password"}
              </p>
            )}
          </FormField>
          <FormField label={isRTL ? 'الحساب نشط' : 'Account active'} isRTL={isRTL}>
            <select
              value={formData.isActive !== false ? '1' : '0'}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.value === '1' })}
              className={form.select}
            >
              <option value="1">{isRTL ? 'نعم' : 'Yes'}</option>
              <option value="0">{isRTL ? 'لا' : 'No'}</option>
            </select>
          </FormField>
          <FormField label={isRTL ? 'الفرع' : 'Branch'} required isRTL={isRTL}>
            {branches.length === 0 ? (
              <div className="px-4 py-2 border border-amber-300 dark:border-amber-700 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm">
                {isRTL ? 'لا توجد فروع متاحة. يرجى إضافة فروع أولاً من إدارة الفروع.' : 'No branches available. Please add branches first from Branch Management.'}
              </div>
            ) : (
              <select
                required
                value={String(formData.branchId)}
                onChange={(e) => setFormData({ ...formData, branchId: Number(e.target.value) || 0 })}
                className={form.select}
              >
                <option value="0">{isRTL ? 'اختر الفرع' : 'Select Branch'}</option>
                {branches.map((branch) => {
                  const key = branchIdKey(branch);
                  return (
                    <option key={key} value={String(key)}>
                      {branch.branchName}
                    </option>
                  );
                })}
              </select>
            )}
          </FormField>
          {/* <FormField label={isRTL ? 'الدور (للفرع المختار)' : 'Role (for selected branch)'} required={!editingUser} isRTL={isRTL}>
            {roles.length === 0 ? (
              <div className="px-4 py-2 border border-amber-300 dark:border-amber-700 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm">
                {isRTL ? 'لا توجد أدوار متاحة. أضف أدواراً من إدارة الأدوار.' : 'No roles available. Add roles from role management.'}
              </div>
            ) : (
              <select
                required={!editingUser}
                value={formData.roleId ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setFormData({ ...formData, roleId: v === '' ? null : Number(v) });
                }}
                className={form.select}
              >
                <option value="">{isRTL ? 'اختر الدور' : 'Select role'}</option>
                {roles.map((r) => (
                  <option key={r.roleId} value={r.roleId}>
                    {r.roleName}
                  </option>
                ))}
              </select>
            )}
          </FormField> */}
          <FormField label={isRTL ? 'الموظف (ربط مع الموظفين)' : 'Employee (link with employee)'} isRTL={isRTL}>
            {employees.length === 0 ? (
              <div className="px-4 py-2 border border-amber-300 dark:border-amber-700 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm">
                {isRTL ? 'جاري تحميل الموظفين... أو لا يوجد موظفين في النظام.' : 'Loading employees... or no employees in the system.'}
              </div>
            ) : (
              <select
                value={formData.employeeId ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setFormData({ ...formData, employeeId: v === '' ? null : Number(v) });
                }}
                className={form.select}
              >
                <option value="">{isRTL ? 'لا يوجد / غير محدد' : 'None / Not specified'}</option>
                {employees.map((emp) => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.fullName}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          {error && <div className={errorAlert}>{error}</div>}
          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingUser ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
            </button>
            <button type="button" onClick={onClose} disabled={saving} className={`flex-1 ${button.secondary}`}>
              {isRTL ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </div>
      </form>
    </FormModal>
  );
}
