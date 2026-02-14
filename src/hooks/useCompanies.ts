import { useMemo } from 'react';
import type { Company, CreateCompanyData } from '../types/companies';
import { getCompaniesService } from '../services/companiesService';
import { useCrudManagement } from './useCrudManagement';

interface UseCompaniesOptions {
  language: 'ar' | 'en';
}

export function useCompanies({ language }: UseCompaniesOptions) {
  const getService = useMemo(() => getCompaniesService, []);
  const result = useCrudManagement<Company, CreateCompanyData>({
    getService,
    getId: (item) => item.companyId,
    language,
    searchFields: ['companyArName', 'companyEnName', 'websiteAddress'],
    deleteErrorAr: 'فشل في حذف الشركة',
    deleteErrorEn: 'Failed to delete company',
  });

  return {
    companies: result.items,
    loading: result.loading,
    saving: result.saving,
    deleting: result.deleting,
    error: result.error,
    isFormOpen: result.isFormOpen,
    editingCompany: result.editingItem,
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
