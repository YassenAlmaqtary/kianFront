import { useState, useCallback, useMemo } from 'react';
import type { FiscalYear, CreateFiscalYearData } from '../types/fiscalYears';
import { FiscalYearsService } from '../services/fiscalYearsService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

interface UseFiscalYearsOptions {
  language: 'ar' | 'en';
}

export function useFiscalYears({ language }: UseFiscalYearsOptions) {
  const service = useMemo(() => new FiscalYearsService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [togglingStatus, setTogglingStatus] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<FiscalYear>();

  const { data, loading, error: loadError, refetch } = useApiQuery<FiscalYear[]>({
    queryFn: () => service.loadAll(),
    onError: (err) => setError(err.message),
  });

  const fiscalYears = data ?? [];

  const search = useSearch<FiscalYear>({
    data: fiscalYears,
    searchFields: ['year', 'description', 'startDate', 'endDate'],
  });

  const handleSubmit = useCallback(
    async (formData: CreateFiscalYearData) => {
      const validation = service.validateForm(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        if (formModal.editingItem) {
          await service.update(formModal.editingItem.fiscalYearId, formData);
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
        setError(err?.message || (language === 'ar' ? 'فشل في حذف السنة المالية' : 'Failed to delete fiscal year'));
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch, language]
  );

  const handleToggleStatus = useCallback(
    async (fy: FiscalYear) => {
      setTogglingStatus(fy.fiscalYearId);
      setError(null);
      try {
        if (fy.isClosed) {
          await service.reopen(fy.fiscalYearId);
        } else {
          await service.close(fy.fiscalYearId);
        }
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في تغيير حالة السنة المالية' : 'Failed to toggle fiscal year status'));
      } finally {
        setTogglingStatus(null);
      }
    },
    [service, refetch, language]
  );

  return {
    fiscalYears: search.filteredData,
    loading,
    saving,
    deleting,
    togglingStatus,
    error: error || loadError,
    isFormOpen: formModal.isOpen,
    editingYear: formModal.editingItem,
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    openCreateForm: formModal.openCreate,
    openEditForm: formModal.openEdit,
    closeForm: formModal.close,
    handleSubmit,
    handleDelete,
    handleToggleStatus,
    refetch,
  };
}
