import { useMemo } from 'react';
import type { CustomerGroup, CreateCustomerGroupData } from '../types/customerGroups';
import { getCustomerGroupsService } from '../services/customerGroupsService';
import { useCrudManagement } from './useCrudManagement';

interface UseCustomerGroupsOptions {
  language: 'ar' | 'en';
}

export function useCustomerGroups({ language }: UseCustomerGroupsOptions) {
  const getService = useMemo(() => getCustomerGroupsService, []);
  const result = useCrudManagement<CustomerGroup, CreateCustomerGroupData>({
    getService,
    getId: (item) => item.groupId,
    language,
    searchFields: ['groupNameAr', 'groupNameEn', 'accountCode', 'accountName', 'groupId'],
    deleteErrorAr: 'فشل في حذف تصنيف العملاء',
    deleteErrorEn: 'Failed to delete customer category',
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
