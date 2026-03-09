import React, { useState, useCallback, useEffect } from 'react';
import { Link2, Trash2, Plus, User, Building2, Shield } from 'lucide-react';
import { userBranchesApi, rolesApi, branchesApi } from '../../lib/api';
import type { UserBranchDto, CreateUserBranchData } from '../../lib/api';
import type { ApiUser } from '../../lib/api';
import type { Branch } from '../../lib/api';
import { ConfirmDialog } from '../ConfirmDialog';
import { toast } from '../Toast';
import { getSectionTheme } from '../../styles/sectionTheme';

interface UserBranchRoleLinkingProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  users: ApiUser[];
  /** تُستخدم إن وُجدت؛ وإلا يتم جلب الفروع من API الفروع مباشرة في هذا المكوّن */
  branches?: Branch[];
}

export function UserBranchRoleLinking({ language, isDarkMode, users, branches: branchesProp }: UserBranchRoleLinkingProps) {
  const isRTL = language === 'ar';
  const theme = getSectionTheme('settings');
  const [branches, setBranches] = useState<Branch[]>(branchesProp ?? []);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [roles, setRoles] = useState<Array<{ roleId: number; roleName: string }>>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<number | ''>('');
  const [assignments, setAssignments] = useState<UserBranchDto[]>([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
  const [formBranchId, setFormBranchId] = useState<number | ''>('');
  const [formRoleId, setFormRoleId] = useState<number | ''>('');
  const [formIsDefault, setFormIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<UserBranchDto | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  /** جلب الفروع من API الفروع إن لم تكن مُمرَّرة أو كانت فارغة */
  const loadBranches = useCallback(async () => {
    if (branchesProp != null && branchesProp.length > 0) {
      setBranches(branchesProp);
      return;
    }
    setBranchesLoading(true);
    try {
      const list = await branchesApi.getAll();
      setBranches(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.loadError(err instanceof Error ? err.message : (isRTL ? 'فشل تحميل الفروع' : 'Failed to load branches'));
      setBranches([]);
    } finally {
      setBranchesLoading(false);
    }
  }, [branchesProp, isRTL]);

  useEffect(() => {
    if (branchesProp != null && branchesProp.length > 0) {
      setBranches(branchesProp);
      return;
    }
    loadBranches();
  }, [loadBranches, branchesProp]);

  const loadRoles = useCallback(async () => {
    setRolesLoading(true);
    try {
      const list = await rolesApi.getAll();
      setRoles(list.map((r) => ({ roleId: r.roleId, roleName: r.roleName })));
    } catch (err) {
      toast.loadError(err instanceof Error ? err.message : (isRTL ? 'فشل تحميل الأدوار' : 'Failed to load roles'));
    } finally {
      setRolesLoading(false);
    }
  }, [isRTL]);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const loadAssignments = useCallback(async (userId: number) => {
    setAssignmentsLoading(true);
    try {
      const data = await userBranchesApi.getByUserId(userId);
      setAssignments(data);
    } catch (err) {
      toast.loadError(err instanceof Error ? err.message : (isRTL ? 'فشل تحميل الربط' : 'Failed to load assignments'));
      setAssignments([]);
    } finally {
      setAssignmentsLoading(false);
    }
  }, [isRTL]);

  useEffect(() => {
    if (selectedUserId !== '' && Number.isInteger(Number(selectedUserId))) {
      loadAssignments(Number(selectedUserId));
    } else {
      setAssignments([]);
    }
  }, [selectedUserId, loadAssignments]);

  const selectedUser = users.find((u) => u.userId === Number(selectedUserId));
  const canAdd = selectedUserId !== '' && formBranchId !== '' && formRoleId !== '';

  const handleAdd = useCallback(async () => {
    if (!canAdd) return;
    const userId = Number(selectedUserId);
    const branchId = Number(formBranchId);
    const roleId = Number(formRoleId);
    if (!Number.isInteger(userId) || !Number.isInteger(branchId) || !Number.isInteger(roleId)) return;
    setSaving(true);
    try {
      const payload: CreateUserBranchData = { userId, branchId, roleId, isDefault: formIsDefault };
      await userBranchesApi.create(payload);
      await loadAssignments(userId);
      setFormBranchId('');
      setFormRoleId('');
      setFormIsDefault(false);
      toast.addSuccess(isRTL ? 'تم ربط المستخدم بالفرع والدور' : 'User linked to branch and role');
    } catch (err) {
      toast.saveError(err instanceof Error ? err.message : (isRTL ? 'فشل إنشاء الربط' : 'Failed to create link'));
    } finally {
      setSaving(false);
    }
  }, [canAdd, selectedUserId, formBranchId, formRoleId, formIsDefault, loadAssignments, isRTL]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!toDelete) return;
    setDeletingId(toDelete.userBranchId);
    try {
      await userBranchesApi.delete(toDelete.userBranchId);
      if (selectedUserId !== '') await loadAssignments(Number(selectedUserId));
      toast.deleteSuccess(isRTL ? 'الربط' : 'Assignment');
      setToDelete(null);
    } catch (err) {
      toast.deleteError(err instanceof Error ? err.message : (isRTL ? 'فشل حذف الربط' : 'Failed to delete'));
    } finally {
      setDeletingId(null);
    }
  }, [toDelete, selectedUserId, loadAssignments, isRTL]);

  const cardClass = isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200';
  const inputClass = `w-full px-4 py-2.5 border rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white ${theme.inputFocus} ${
    isDarkMode ? 'border-slate-600' : 'border-slate-300'
  }`;

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* اختيار المستخدم */}
      <div className={`rounded-2xl border-2 ${cardClass} p-6`}>
        <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
          <User className={`w-5 h-5 ${theme.iconAccent}`} />
          {isRTL ? 'اختر المستخدم' : 'Select User'}
        </h3>
        <select
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value === '' ? '' : Number(e.target.value))}
          className={`${inputClass} max-w-md`}
          aria-label={isRTL ? 'المستخدم' : 'User'}
        >
          <option value="">{isRTL ? '-- اختر مستخدمًا --' : '-- Select user --'}</option>
          {users.map((u) => (
            <option key={u.userId} value={u.userId}>
              {u.userName}
            </option>
          ))}
        </select>
      </div>

      {selectedUserId !== '' && selectedUser && (
        <>
          {/* إضافة ربط جديد */}
          <div className={`rounded-2xl border-2 ${cardClass} p-6`}>
            <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              <Plus className={`w-5 h-5 ${theme.iconAccent}`} />
              {isRTL ? 'ربط جديد (فرع + دور)' : 'New link (branch + role)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div>
                <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  {isRTL ? 'الفرع' : 'Branch'}
                </label>
                <select
                  value={formBranchId}
                  onChange={(e) => setFormBranchId(e.target.value === '' ? '' : Number(e.target.value))}
                  className={inputClass}
                  disabled={branchesLoading}
                >
                  <option value="">
                    {branchesLoading
                      ? isRTL ? 'جاري التحميل...' : 'Loading...'
                      : branches.length === 0
                        ? isRTL ? 'لا توجد فروع' : 'No branches'
                        : isRTL ? '-- الفرع --' : '-- Branch --'}
                  </option>
                  {branches.map((b) => {
                    const bid = b.branchId ?? (b as { id?: number }).id ?? 0;
                    const name = b.branchName ?? (b as { branchName?: string }).branchName ?? '';
                    return (
                      <option key={bid} value={bid}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  {isRTL ? 'الدور' : 'Role'}
                </label>
                <select
                  value={formRoleId}
                  onChange={(e) => setFormRoleId(e.target.value === '' ? '' : Number(e.target.value))}
                  className={inputClass}
                  disabled={rolesLoading}
                >
                  <option value="">{isRTL ? '-- الدور --' : '-- Role --'}</option>
                  {roles.map((r) => (
                    <option key={r.roleId} value={r.roleId}>
                      {r.roleName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formIsDefault}
                  onChange={(e) => setFormIsDefault(e.target.checked)}
                  className={`w-4 h-4 rounded border-slate-300 focus:ring-gray-500 ${theme.iconAccent}`}
                />
                <label htmlFor="isDefault" className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  {isRTL ? 'افتراضي' : 'Default'}
                </label>
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!canAdd || saving}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-medium shadow-lg hover:opacity-90 disabled:opacity-50 transition-opacity ${theme.buttonPrimary} ${theme.buttonPrimaryHover}`}
                >
                  <Link2 className="w-5 h-5" />
                  {saving ? (isRTL ? 'جاري...' : 'Saving...') : isRTL ? 'ربط' : 'Link'}
                </button>
              </div>
            </div>
          </div>

          {/* قائمة الربط الحالية */}
          <div className={`rounded-2xl border-2 overflow-hidden ${cardClass}`}>
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
              <Shield className={`w-5 h-5 ${theme.iconAccent}`} />
              <h3 className={`font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                {isRTL ? 'الربط الحالي للمستخدم' : 'Current assignments'}
              </h3>
            </div>
            <div className="overflow-x-auto">
              {assignmentsLoading ? (
                <p className={`p-8 text-center ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {isRTL ? 'جاري التحميل...' : 'Loading...'}
                </p>
              ) : assignments.length === 0 ? (
                <p className={`p-8 text-center ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {isRTL ? 'لا يوجد ربط. أضف فرعًا ودورًا أعلاه.' : 'No assignments. Add a branch and role above.'}
                </p>
              ) : (
                <table className="w-full border-collapse table-fixed" style={{ minWidth: 520 }}>
                  <colgroup>
                    <col style={{ width: '42%' }} />
                    <col style={{ width: '28%' }} />
                    <col style={{ width: '22%' }} />
                    <col style={{ width: '8%' }} />
                  </colgroup>
                  <thead>
                    <tr className={isDarkMode ? 'bg-slate-700/50' : 'bg-slate-100'}>
                      <th scope="col" className={`py-3 px-4 text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'} ${isRTL ? 'text-right' : 'text-left'}`}>
                        {isRTL ? 'الفرع' : 'Branch'}
                      </th>
                      <th scope="col" className={`py-3 px-4 text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'} ${isRTL ? 'text-right' : 'text-left'}`}>
                        {isRTL ? 'الدور' : 'Role'}
                      </th>
                      <th scope="col" className={`py-3 px-4 text-sm font-bold text-center ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                        {isRTL ? 'افتراضي' : 'Default'}
                      </th>
                      <th scope="col" className={`py-3 px-4 text-sm font-bold text-center ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`} />
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map((a) => (
                      <tr
                        key={a.userBranchId}
                        className={`border-b border-slate-200 dark:border-slate-700 last:border-0 ${isDarkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}`}
                      >
                        <td className={`py-3 px-4 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'} ${isRTL ? 'text-right' : 'text-left'}`}>
                          <span className={`inline-flex items-center gap-2 min-w-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Building2 className="w-4 h-4 shrink-0 text-slate-400" />
                            <span className="truncate">{a.branchName}</span>
                          </span>
                        </td>
                        <td className={`py-3 px-4 truncate ${isDarkMode ? 'text-slate-200' : 'text-slate-800'} ${isRTL ? 'text-right' : 'text-left'}`}>{a.roleName}</td>
                        <td className="py-3 px-4 text-center">
                          {a.isDefault ? (
                            <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${theme.badge}`}>
                              {isRTL ? 'نعم' : 'Yes'}
                            </span>
                          ) : (
                            <span className={`text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => setToDelete(a)}
                            disabled={deletingId === a.userBranchId}
                            className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 inline-flex items-center justify-center mx-auto"
                            title={isRTL ? 'حذف الربط' : 'Delete assignment'}
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}

      {selectedUserId === '' && (
        <div className={`rounded-2xl border-2 ${cardClass} p-8 text-center`}>
          <Link2 className={`w-12 h-12 mx-auto mb-3 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
          <p className={`text-lg ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {isRTL ? 'اختر مستخدمًا من القائمة أعلاه لعرض الربط وإضافة ربط جديد.' : 'Select a user above to view and add branch-role assignments.'}
          </p>
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          isOpen={!!toDelete}
          onClose={() => setToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد حذف الربط' : 'Confirm delete assignment'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف ربط "${toDelete.branchName}" و "${toDelete.roleName}"؟`
              : `Are you sure you want to remove the assignment "${toDelete.branchName}" / "${toDelete.roleName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deletingId === toDelete.userBranchId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="settings"
        />
      )}
    </div>
  );
}
