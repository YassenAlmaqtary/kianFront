import { useState, useCallback, useMemo } from 'react';
import type { CheckBook } from '../types/checkBooks';
import type { Bank } from '../types/banks';
import { CheckBooksService } from '../services/checkBooksService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

interface UseCheckBooksOptions {
  language: 'ar' | 'en';
}

export function useCheckBooks({ language }: UseCheckBooksOptions) {
  const service = useMemo(() => new CheckBooksService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [togglingStatus, setTogglingStatus] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<CheckBook>();

  const { data, loading, error: loadError, refetch } = useApiQuery<{ checkBooks: CheckBook[]; banks: Bank[] }>({
    queryFn: () => service.loadData(),
    onError: (err) => setError(err.message),
  });

  const checkBooks = data?.checkBooks ?? [];
  const banks = data?.banks ?? [];

  const search = useSearch<CheckBook>({
    data: checkBooks,
    searchFields: ['checkBookNumber', 'checkBookName'],
  });

  const handleSubmit = useCallback(
    async (formData: Partial<CheckBook>) => {
      const validation = service.validateForm(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        if (formModal.editingItem) {
          await service.update(formModal.editingItem.checkBookID, formData);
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
        setError(err?.message || (language === 'ar' ? 'فشل في حذف دفتر الشيكات' : 'Failed to delete check book'));
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch, language]
  );

  const handleToggleStatus = useCallback(
    async (id: number) => {
      setTogglingStatus(id);
      setError(null);
      try {
        await service.toggleStatus(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في تغيير الحالة' : 'Failed to toggle status'));
      } finally {
        setTogglingStatus(null);
      }
    },
    [service, refetch, language]
  );

  return {
    checkBooks: search.filteredData,
    banks,
    loading,
    saving,
    deleting,
    togglingStatus,
    error: error || loadError,
    isFormOpen: formModal.isOpen,
    editingCheckBook: formModal.editingItem,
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
