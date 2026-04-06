import { useMemo } from 'react';
import type { Salesman, CreateSalesmanData } from '../types/salesmen';
import { getSalesmenService } from '../services/salesmenService';
import { useCrudManagement } from './useCrudManagement';

interface UseSalesRepsOptions {
  language: 'ar' | 'en';
}

export function useSalesReps({ language }: UseSalesRepsOptions) {
  const getService = useMemo(() => getSalesmenService, []);
  const result = useCrudManagement<Salesman, CreateSalesmanData>({
    getService,
    getId: (item) => item.salesmanId,
    language,
    searchFields: ['salesmanNameAr', 'salesmanNameEn', 'phone', 'commissionRate', 'salesmanId'],
    deleteErrorAr: 'فشل في حذف المندوب',
    deleteErrorEn: 'Failed to delete sales rep',
  });

  return {
    salesmen: result.items,
    loading: result.loading,
    saving: result.saving,
    deleting: result.deleting,
    error: result.error,
    isFormOpen: result.isFormOpen,
    editingSalesman: result.editingItem,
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
