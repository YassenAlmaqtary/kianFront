import { useState, useCallback, useMemo } from 'react';
import type { Store, CreateStoreData } from '../types/stores';
import type { Branch } from '../types/branches';
import type { ApiUser } from '../lib/api';
import { StoresService } from '../services/storesService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

interface UseStoresOptions {
  language: 'ar' | 'en';
}

export function useStores({ language }: UseStoresOptions) {
  const service = useMemo(() => new StoresService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<Store>();

  const { data, loading, error: loadError, refetch } = useApiQuery<{
    stores: Store[];
    branches: Branch[];
    users: ApiUser[];
  }>({
    queryFn: () => service.loadData(),
    onError: (err) => setError(err.message),
  });

  const stores = data?.stores ?? [];
  const branches = data?.branches ?? [];
  const users = data?.users ?? [];

  const search = useSearch<Store>({
    data: stores,
    searchFields: ['storeName', 'locationStore', 'branchId', 'userId'],
  });

  const handleSubmit = useCallback(
    async (formData: CreateStoreData) => {
      const validation = service.validateForm(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        const cleanData: CreateStoreData = {
          storeName: formData.storeName.trim(),
          status: formData.status !== undefined ? formData.status : true,
          locationStore: formData.locationStore.trim(),
          branchId: Number(formData.branchId) || 0,
          userId: Number(formData.userId) || 0,
          orderNumber: formData.orderNumber?.trim() || '',
        };
        if (formModal.editingItem) {
          await service.update(formModal.editingItem.storeId, cleanData);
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
        setError(err?.message || (language === 'ar' ? 'فشل في حذف المخزن' : 'Failed to delete store'));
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
  const getUserName = useCallback(
    (userId: number) => service.getUserName(userId, users),
    [service, users]
  );

  return {
    stores: search.filteredData,
    branches,
    users,
    loading,
    saving,
    deleting,
    error: error || loadError,
    isFormOpen: formModal.isOpen,
    editingStore: formModal.editingItem,
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    openCreateForm: formModal.openCreate,
    openEditForm: formModal.openEdit,
    closeForm: formModal.close,
    handleSubmit,
    handleDelete,
    getBranchName,
    getUserName,
    refetch,
  };
}
