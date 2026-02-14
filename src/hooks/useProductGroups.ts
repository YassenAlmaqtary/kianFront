import { useMemo } from 'react';
import type { ProductGroup, CreateProductGroupData } from '../types/productGroups';
import { getProductGroupsService } from '../services/productGroupsService';
import { useCrudManagement } from './useCrudManagement';

interface UseProductGroupsOptions {
  language: 'ar' | 'en';
}

export function useProductGroups({ language }: UseProductGroupsOptions) {
  const getService = useMemo(() => getProductGroupsService, []);
  const result = useCrudManagement<ProductGroup, CreateProductGroupData>({
    getService,
    getId: (item) => item.groupId,
    language,
    searchFields: ['groupName', 'groupId'],
    deleteErrorAr: 'فشل في حذف مجموعة المنتجات',
    deleteErrorEn: 'Failed to delete product group',
  });

  return {
    groups: result.items,
    loading: result.loading,
    saving: result.saving,
    deleting: result.deleting,
    error: result.error,
    isFormOpen: result.isFormOpen,
    editingGroup: result.editingItem,
    searchTerm: result.searchTerm,
    setSearchTerm: result.setSearchTerm,
    openCreateForm: result.openCreateForm,
    openEditForm: result.openEditForm,
    closeForm: result.closeForm,
    handleSubmit: result.handleSubmit,
    handleDelete: result.handleDelete,
    refetch: result.refetch,
  };
}
