import { useState, useCallback, useMemo } from 'react';
import type {
  InventoryProduct,
  CreateInventoryProductData,
  ProductsPageData,
} from '../types/products';
import { ProductsService } from '../services/productsService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';
import { useAuth } from '../contexts/AuthContext';

interface UseProductsOptions {
  language: 'ar' | 'en';
}

export function useProducts({ language }: UseProductsOptions) {
  const { user } = useAuth();
  const service = useMemo(() => new ProductsService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<InventoryProduct>();

  const { data, loading, refetch } = useApiQuery<ProductsPageData>({
    queryFn: () => service.loadAll(),
    onError: (err) => setError(err.message),
  });

  const products = data?.products ?? [];
  const units = data?.units ?? [];
  const groups = data?.groups ?? [];
  const brands = data?.brands ?? [];

  const search = useSearch<InventoryProduct>({
    data: products,
    searchFields: ['productName', 'barcode', 'groupName', 'brandName'],
  });

  const handleSubmit = useCallback(
    async (formData: CreateInventoryProductData) => {
      const validation = service.validateForm(formData, {
        isEdit: !!formModal.editingItem,
      });
      if (!validation.isValid) {
        setError(validation.error ?? '');
        return;
      }
      const dataWithUser: CreateInventoryProductData = {
        ...formData,
        createdUserId: user?.id ? Number(user.id) : formData.createdUserId ?? 0,
      };
      setSaving(true);
      setError(null);
      try {
        if (formModal.editingItem) {
          await service.update(formModal.editingItem.productId, dataWithUser);
        } else {
          await service.create(dataWithUser);
        }
        await refetch();
        formModal.close();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        setError(msg);
      } finally {
        setSaving(false);
      }
    },
    [service, formModal, refetch, user?.id]
  );

  const handleDelete = useCallback(
    async (id: number) => {
      setDeleting(id);
      try {
        await service.delete(id);
        await refetch();
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : language === 'ar'
              ? 'فشل في حذف المنتج'
              : 'Failed to delete product';
        setError(msg);
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch, language]
  );

  return {
    products: search.filteredData,
    units,
    groups,
    brands,
    loading,
    saving,
    deleting,
    error,
    setError,
    isFormOpen: formModal.isOpen,
    editingProduct: formModal.editingItem,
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
