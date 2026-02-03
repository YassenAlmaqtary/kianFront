import { useState, useCallback, useMemo } from 'react';
import type { AccountingPeriod, CreateAccountingPeriodData } from '../types/accountingPeriods';
import { AccountingPeriodsService } from '../services/accountingPeriodsService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

interface UseAccountingPeriodsOptions {
  language: 'ar' | 'en';
}

export function useAccountingPeriods({ language }: UseAccountingPeriodsOptions) {
  const service = useMemo(() => new AccountingPeriodsService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<AccountingPeriod>();

  const { data, loading, error: loadError, refetch } = useApiQuery<AccountingPeriod[]>({
    queryFn: () => service.loadAll(),
    onError: (err) => setError(err.message),
  });

  const periods = data ?? [];

  const search = useSearch<AccountingPeriod>({
    data: periods,
    searchFields: ['periodName', 'startDate', 'endDate', 'fiscalYear'],
  });

  const handleSubmit = useCallback(
    async (formData: CreateAccountingPeriodData) => {
      const validation = service.validateForm(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        if (formModal.editingItem) {
          await service.update(formModal.editingItem.periodId, formData);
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
        setError(err?.message || (language === 'ar' ? 'فشل في حذف الفترة المالية' : 'Failed to delete accounting period'));
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch, language]
  );

  return {
    periods: search.filteredData,
    loading,
    saving,
    deleting,
    error: error || loadError,
    isFormOpen: formModal.isOpen,
    editingPeriod: formModal.editingItem,
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    openCreateForm: formModal.openCreate,
    openEditForm: formModal.openEdit,
    closeForm: formModal.close,
    handleSubmit,
    handleDelete,
    refetch,
  };
}
