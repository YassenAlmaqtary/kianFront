import { useState, useCallback, useMemo } from 'react';
import type { Bank } from '../types/banks';
import { getBanksService } from '../services/banksService';
import { useCrudManagement } from './useCrudManagement';

interface UseBanksOptions {
  language: 'ar' | 'en';
}

export function useBanks({ language }: UseBanksOptions) {
  const getService = useMemo(() => getBanksService, []);
  const service = useMemo(() => getBanksService(language), [language]);
  const crud = useCrudManagement<Bank, Partial<Bank>>({
    getService,
    getId: (item) => item.bankID,
    language,
    searchFields: ['bankName', 'bankCode', 'swiftCode'],
    deleteErrorAr: 'فشل في حذف البنك',
    deleteErrorEn: 'Failed to delete bank',
  });

  const [togglingStatus, setTogglingStatus] = useState<number | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const handleToggleStatus = useCallback(
    async (id: number) => {
      setTogglingStatus(id);
      setToggleError(null);
      try {
        await service.toggleStatus(id);
        await crud.refetch();
      } catch (err: any) {
        setToggleError(
          err?.message || (language === 'ar' ? 'فشل في تغيير الحالة' : 'Failed to toggle status')
        );
      } finally {
        setTogglingStatus(null);
      }
    },
    [service, crud.refetch, language]
  );

  return {
    banks: crud.items,
    loading: crud.loading,
    saving: crud.saving,
    deleting: crud.deleting,
    togglingStatus,
    error: crud.error || toggleError,
    isFormOpen: crud.isFormOpen,
    editingBank: crud.editingItem,
    searchTerm: crud.searchTerm,
    setSearchTerm: crud.setSearchTerm,
    openCreateForm: crud.openCreateForm,
    openEditForm: crud.openEditForm,
    closeForm: crud.closeForm,
    handleSubmit: crud.handleSubmit,
    handleDelete: crud.handleDelete,
    handleToggleStatus,
    refetch: crud.refetch,
  };
}
