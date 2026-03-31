import { useState, useCallback, useMemo } from 'react';
import type { ApiUser, CreateUserData } from '../types/users';
import type { Branch } from '../types/branches';
import type { EmployeeLookupItem } from '../lib/api/endpoints/employees';
import type { ApiRole } from '../lib/api/endpoints/roles';
import { UsersService } from '../services/usersService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

interface UseUsersOptions {
  language: 'ar' | 'en';
}

export function useUsers({ language }: UseUsersOptions) {
  const service = useMemo(() => new UsersService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<ApiUser>();

  const { data, loading, error: loadError, refetch } = useApiQuery<{
    users: ApiUser[];
    branches: Branch[];
    employees: EmployeeLookupItem[];
    roles: ApiRole[];
  }>({
    queryFn: () => service.loadData(),
    onError: (err) => setError(err.message),
  });

  const users = data?.users ?? [];
  const branches = data?.branches ?? [];
  const employees = data?.employees ?? [];

  const search = useSearch<ApiUser>({
    data: users,
    searchFields: ['userName'],
  });

  const handleSubmit = useCallback(
    async (formData: CreateUserData) => {
      const validation = service.validateForm(formData, { isEdit: !!formModal.editingItem });
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        const cleanData: CreateUserData = {
          userName: formData.userName.trim(),
          userPassword: formData.userPassword,
          fullName: formData.fullName?.trim(),
          email: formData.email?.trim(),
          phone: formData.phone?.trim(),
          employeeId: formData.employeeId !== undefined ? (formData.employeeId === null ? null : Number(formData.employeeId)) : null,
          isActive: formData.isActive !== false,
          branchId: Number(formData.branchId) || 0,
          roleId: formData.roleId !== undefined ? (formData.roleId === null ? null : Number(formData.roleId)) : null,
        };
        if (formModal.editingItem) {
          await service.update(formModal.editingItem.userId, cleanData);
        } else {
          await service.create(cleanData);
        }
        await refetch();
        formModal.close();
      } catch (err: any) {
        setError(err.message);
      } finally {
        setSaving(false);
      }
    },
    [service, formModal, refetch]
  );

  const handleDelete = useCallback(
    async (id: number) => {
      setDeleting(id);
      try {
        await service.delete(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في حذف المستخدم' : 'Failed to delete user'));
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch, language]
  );

  const getBranchName = useCallback(
    (branchId: number) => service.getBranchName(branchId, branches),
    [service, branches]
  );

  const getEmployeeName = useCallback(
    (employeeId: number | null | undefined) => service.getEmployeeName(employeeId, employees),
    [service, employees]
  );

  return {
    users: search.filteredData,
    branches,
    employees,
    roles: data?.roles ?? [],
    loading,
    saving,
    deleting,
    error: error || loadError,
    isFormOpen: formModal.isOpen,
    editingUser: formModal.editingItem,
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    openCreateForm: formModal.openCreate,
    openEditForm: formModal.openEdit,
    closeForm: formModal.close,
    handleSubmit,
    handleDelete,
    getBranchName,
    getEmployeeName,
    refetch,
  };
}
