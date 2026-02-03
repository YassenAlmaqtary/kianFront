import { useMemo } from 'react';
import type { Unit, CreateUnitData } from '../types/units';
import { getUnitsService } from '../services/unitsService';
import { useCrudManagement } from './useCrudManagement';

interface UseUnitsOptions {
  language: 'ar' | 'en';
}

export function useUnits({ language }: UseUnitsOptions) {
  const getService = useMemo(() => getUnitsService, []);
  const result = useCrudManagement<Unit, CreateUnitData>({
    getService,
    getId: (item) => item.unitId,
    language,
    searchFields: ['unitName', 'unitId'],
    deleteErrorAr: 'فشل في حذف الوحدة',
    deleteErrorEn: 'Failed to delete unit',
  });

  return {
    units: result.items,
    loading: result.loading,
    saving: result.saving,
    deleting: result.deleting,
    error: result.error,
    isFormOpen: result.isFormOpen,
    editingUnit: result.editingItem,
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
