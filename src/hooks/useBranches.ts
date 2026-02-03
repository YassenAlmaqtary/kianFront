import { useMemo } from 'react';
import type { Branch, CreateBranchData } from '../lib/api';
import { getBranchesService } from '../services/branchesService';
import { useCrudManagement } from './useCrudManagement';

interface UseBranchesOptions {
  language: 'ar' | 'en';
}

export function useBranches({ language }: UseBranchesOptions) {
  const getService = useMemo(() => getBranchesService, []);
  const result = useCrudManagement<Branch, CreateBranchData>({
    getService,
    getId: (item) => item.id ?? item.branchId,
    language,
    searchFields: ['branchName', 'location', 'phone', 'branchCode'],
    deleteErrorAr: 'فشل في حذف الفرع',
    deleteErrorEn: 'Failed to delete branch',
  });

  return {
    branches: result.items,
    loading: result.loading,
    saving: result.saving,
    deleting: result.deleting,
    error: result.error,
    isFormOpen: result.isFormOpen,
    editingBranch: result.editingItem,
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
