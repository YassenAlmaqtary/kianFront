import { useMemo } from 'react';
import type { Currency, CreateCurrencyData } from '../types/currencies';
import { getCurrenciesService } from '../services/currenciesService';
import { useCrudManagement } from './useCrudManagement';

interface UseCurrenciesOptions {
  language: 'ar' | 'en';
}

export function useCurrencies({ language }: UseCurrenciesOptions) {
  const getService = useMemo(() => getCurrenciesService, []);
  const result = useCrudManagement<Currency, CreateCurrencyData>({
  getService,                    // خدمة العملات
  getId: (item) => item.id,      // استخراج ID من العملة
  language,                      // اللغة
  searchFields: ['currencyName', 'currencyShorcut', 'fakhName'], // حقول البحث
  deleteErrorAr: 'فشل في حذف العملة',
  deleteErrorEn: 'Failed to delete currency',
});

  return {
    currencies: result.items,
    loading: result.loading,
    saving: result.saving,
    deleting: result.deleting,
    error: result.error,
    isFormOpen: result.isFormOpen,
    editingCurrency: result.editingItem,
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
