import { useState, useCallback, useMemo } from 'react';
import type {
  InventoryProduct,
  CreateInventoryProductData,
  ProductsPageData,
} from '../types/products';
import { inventoryProductsApi } from '../lib/api';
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
  const [loadingEditId, setLoadingEditId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    isOpen,
    editingItem,
    openCreate,
    openEdit,
    close,
  } = useFormModal<InventoryProduct>();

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
    searchFields: ['productName', 'barcode', 'proCode', 'groupName', 'brandName'],
  });

  const openEditForm = useCallback(
    async (item: InventoryProduct) => {
      setLoadingEditId(item.productId);
      setError(null);
      try {
        const full = await inventoryProductsApi.getById(item.productId);
        openEdit({ ...item, ...full });
      } catch {
        openEdit(item);
        setError(
          language === 'ar'
            ? 'تعذر تحميل تفاصيل الصنف بالكامل؛ يُعرض ما توفر من القائمة.'
            : 'Could not load full product details; showing list data.'
        );
      } finally {
        setLoadingEditId(null);
      }
    },
    [openEdit, language]
  );

  const handleSubmit = useCallback(
    async (formData: CreateInventoryProductData) => {
      const validation = service.validateForm(formData, {
        isEdit: !!editingItem,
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
        if (editingItem) {
          await service.update(editingItem.productId, dataWithUser);
        } else {
          await service.create(dataWithUser);
        }
        await refetch();
        close();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        setError(msg);
      } finally {
        setSaving(false);
      }
    },
    [service, editingItem, close, refetch, user?.id]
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
    allProducts: data?.products ?? [],
    units,
    groups,
    brands,
    loading,
    saving,
    deleting,
    loadingEditId,
    error,
    setError,
    isFormOpen: isOpen,
    editingProduct: editingItem,
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    openCreateForm: openCreate,
    openEditForm,
    closeForm: close,
    handleSubmit,
    handleDelete,
    refetch,
  };
}
