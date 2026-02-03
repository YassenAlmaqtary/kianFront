import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { ApiUser, CreateUserData } from '../../types/users';
import type { Branch } from '../../types/branches';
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
  onClose: () => void;
  onSubmit: (data: CreateUserData) => void;
}

const defaultFormData: CreateUserData = {
  userName: '',
  userPassword: '',
  typeId: 0,
  stockId: 0,
  rb7h: 0,
  branchId: 0,
  roleId: null,
  employeeId: null,
};

export function UserForm({
  isOpen,
  editingUser,
  language,
  saving,
  error,
  branches,
  onClose,
  onSubmit,
}: UserFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateUserData>(defaultFormData);

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingUser) {
      setFormData({
        userName: editingUser.userName,
        userPassword: '',
        typeId: editingUser.typeId ?? 0,
        stockId: editingUser.stockId ?? 0,
        rb7h: editingUser.rb7h ?? 0,
        branchId: editingUser.branchId ?? 0,
        roleId: editingUser.roleId ?? null,
        employeeId: editingUser.employeeId ?? null,
      });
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
          <FormField label={isRTL ? 'الفرع' : 'Branch'} required isRTL={isRTL}>
            {branches.length === 0 ? (
              <div className="px-4 py-2 border border-amber-300 dark:border-amber-700 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm">
                {isRTL ? 'لا توجد فروع متاحة. يرجى إضافة فروع أولاً من إدارة الفروع.' : 'No branches available. Please add branches first from Branch Management.'}
              </div>
            ) : (
              <select
                required
                value={formData.branchId}
                onChange={(e) => setFormData({ ...formData, branchId: Number(e.target.value) })}
                className={form.select}
              >
                <option value={0}>{isRTL ? 'اختر الفرع' : 'Select Branch'}</option>
                {branches.map((branch) => (
                  <option key={branchIdKey(branch)} value={branchIdKey(branch)}>
                    {branch.branchName}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'نوع المستخدم' : 'User Type'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.typeId}
                onChange={(e) => setFormData({ ...formData, typeId: Number(e.target.value) || 0 })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'معرف المخزون' : 'Stock ID'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.stockId}
                onChange={(e) => setFormData({ ...formData, stockId: Number(e.target.value) || 0 })}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'ربح' : 'Profit'} isRTL={isRTL}>
              <input
                type="number"
                min={0}
                value={formData.rb7h}
                onChange={(e) => setFormData({ ...formData, rb7h: Number(e.target.value) || 0 })}
                className={form.input}
              />
            </FormField>
          </div>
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
