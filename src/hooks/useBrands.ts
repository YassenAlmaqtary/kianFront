import { useState, useCallback, useMemo } from 'react';
import type { Brand, Company, CreateBrandData } from '../types/brands';
import { BrandsService } from '../services/brandsService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

interface UseBrandsOptions {
  language: 'ar' | 'en';
  userId?: number;
}

export function useBrands({ language, userId = 0 }: UseBrandsOptions) {
  const service = useMemo(() => new BrandsService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<Brand>();

  const { data, loading, error: loadError, refetch } = useApiQuery<{ brands: Brand[]; companies: Company[] }>({
    queryFn: () => service.loadData(),
    onError: (err) => setError(err.message),
  });

  const brands = data?.brands ?? [];
  const companies = data?.companies ?? [];

  const search = useSearch<Brand>({
    data: brands,
    searchFields: ['brandArName', 'brandEnName', 'details'],
  });

  const handleSubmit = useCallback(
    async (formData: CreateBrandData) => {
      const validation = service.validateForm(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        const payload: CreateBrandData = {
          ...formData,
          userId: formData.userId ?? userId,
        };
        if (formModal.editingItem) {
          await service.update(formModal.editingItem.brandId, payload);
        } else {
          await service.create(payload);
        }
        await refetch();
        formModal.close();
      } catch (err: any) {
        setError(err.message);
      } finally {
        setSaving(false);
      }
    },
    [service, formModal, refetch, userId]
  );

  const handleDelete = useCallback(
    async (id: number) => {
      setDeleting(id);
      try {
        await service.delete(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في حذف البراند' : 'Failed to delete brand'));
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch, language]
  );

  const getCompanyName = useCallback(
    (companyId: number) => service.getCompanyName(companyId, companies),
    [service, companies]
  );

  return {
    brands: search.filteredData,
    companies,
    loading,
    saving,
    deleting,
    error: error || loadError,
    isFormOpen: formModal.isOpen,
    editingBrand: formModal.editingItem,
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    openCreateForm: formModal.openCreate,
    openEditForm: formModal.openEdit,
    closeForm: formModal.close,
    handleSubmit,
    handleDelete,
    getCompanyName,
    refetch,
  };
}
