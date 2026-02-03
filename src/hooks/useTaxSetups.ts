import { useState, useCallback, useMemo } from 'react';
import type { TaxSetup, CreateTaxSetupData } from '../types/taxSetups';
import type { ApiAccount } from '../lib/api';
import { TaxSetupsService } from '../services/taxSetupsService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

interface UseTaxSetupsOptions {
  language: 'ar' | 'en';
}

export function useTaxSetups({ language }: UseTaxSetupsOptions) {
  const service = useMemo(() => new TaxSetupsService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<TaxSetup>();

  const { data, loading, error: loadError, refetch } = useApiQuery<{ taxSetups: TaxSetup[]; accounts: ApiAccount[] }>({
    queryFn: () => service.loadData(),
    onError: (err) => setError(err.message),
  });

  const taxSetups = data?.taxSetups ?? [];
  const accounts = data?.accounts ?? [];

  const search = useSearch<TaxSetup>({
    data: taxSetups,
    searchFields: ['taxCode', 'taxType', 'notes'],
  });

  const handleSubmit = useCallback(
    async (formData: CreateTaxSetupData) => {
      const validation = service.validateForm(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        if (formModal.editingItem) {
          await service.update(formModal.editingItem.taxSetupId, formData);
        } else {
          await service.create(formData);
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
        setError(err?.message || (language === 'ar' ? 'فشل في حذف إعداد الضريبة' : 'Failed to delete tax setup'));
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch, language]
  );

  const getAccountName = useCallback(
    (accountId: number) => service.getAccountName(accountId, accounts),
    [service, accounts]
  );

  return {
    taxSetups: search.filteredData,
    accounts,
    loading,
    saving,
    deleting,
    error: error || loadError,
    isFormOpen: formModal.isOpen,
    editingTaxSetup: formModal.editingItem,
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    openCreateForm: formModal.openCreate,
    openEditForm: formModal.openEdit,
    closeForm: formModal.close,
    handleSubmit,
    handleDelete,
    getAccountName,
    refetch,
  };
}
