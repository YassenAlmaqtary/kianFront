import React, { useState } from 'react';
import type { Unit } from '../../types/units';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useUnits } from '../../hooks/useUnits';
import { UnitHeader } from './UnitHeader';
import { UnitsTable } from './UnitsTable';
import { UnitForm } from './UnitForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface UnitsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function UnitsManagement({ language, isDarkMode, onClose }: UnitsManagementProps) {
  const isRTL = language === 'ar';
  const [unitToDelete, setUnitToDelete] = useState<Unit | null>(null);

  const {
    units,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingUnit,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
  } = useUnits({ language });

  const onDeleteClick = (unit: Unit) => setUnitToDelete(unit);
  const onDeleteConfirm = async () => {
    if (!unitToDelete) return;
    await handleDelete(unitToDelete.unitId);
    setUnitToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<UnitHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم الوحدة...' : 'Search by unit name...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {units.length}</>}
      >
        <UnitsTable
          units={units}
          language={language}
          loading={loading}
          deleting={deleting}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>
      <UnitForm
        isOpen={isFormOpen}
        editingUnit={editingUnit}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {unitToDelete && (
        <ConfirmDialog
          isOpen={!!unitToDelete}
          onClose={() => setUnitToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف الوحدة "${unitToDelete.unitName}"؟`
              : `Are you sure you want to delete the unit "${unitToDelete.unitName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === unitToDelete.unitId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="settings"
        />
      )}
    </>
  );
}
