import React from 'react';
import { Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { useCostCenters } from '../../hooks/useCostCenters';
import { CostCentersHeader } from './CostCentersHeader';
import { CostCentersForm } from './CostCentersForm';
import { CostCentersTable } from './CostCentersTable';
import { managementErrorContent } from '../ui';

interface CostCentersManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function CostCentersManagement({ language, isDarkMode, onClose }: CostCentersManagementProps) {
  const isRTL = language === 'ar';
  const {
    costCenters,
    branches,
    loading,
    loadingBranches,
    saving,
    deleting,
    error,
    searchTerm,
    setSearchTerm,
    selectedCostCenter,
    formData,
    setFormData,
    costCenterToDelete,
    setCostCenterToDelete,
    flattenedItems,
    getBranchName,
    getParentName,
    getLevelText,
    resetForm,
    handleSelectCostCenter,
    handleSubmit,
    handleDeleteClick,
    handleDeleteConfirm,
  } = useCostCenters({ language });

  const errorContent = managementErrorContent(error, isRTL);

  return (
    <div
      className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4"
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-[95vw] h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <CostCentersHeader language={language} onClose={onClose} onAddClick={resetForm} />

        {errorContent && <div className="mx-6 mt-4">{errorContent}</div>}

        <div className="flex-1 flex overflow-hidden">
          <CostCentersForm
            language={language}
            formData={formData}
            setFormData={setFormData}
            branches={branches}
            costCenters={costCenters}
            selectedCostCenter={selectedCostCenter}
            loadingBranches={loadingBranches}
            saving={saving}
            error={error}
            getLevelText={getLevelText}
            onReset={resetForm}
            onSubmit={handleSubmit}
            onClose={onClose}
          />
          <CostCentersTable
            language={language}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            flattenedItems={flattenedItems}
            selectedCostCenter={selectedCostCenter}
            deleting={deleting}
            loading={loading}
            getBranchName={getBranchName}
            getParentName={getParentName}
            getLevelText={getLevelText}
            onSelectCostCenter={handleSelectCostCenter}
            onDeleteClick={handleDeleteClick}
          />
        </div>

        {costCenterToDelete && (
          <ConfirmDialog
            isOpen={!!costCenterToDelete}
            onClose={() => setCostCenterToDelete(null)}
            onConfirm={handleDeleteConfirm}
            title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
            message={
              isRTL
                ? `هل أنت متأكد من حذف مركز التكلفة "${costCenterToDelete.costCenterName}" (${costCenterToDelete.costCenterCode})؟`
                : `Are you sure you want to delete the cost center "${costCenterToDelete.costCenterName}" (${costCenterToDelete.costCenterCode})?`
            }
            confirmText={isRTL ? 'حذف' : 'Delete'}
            cancelText={isRTL ? 'إلغاء' : 'Cancel'}
            confirmButtonColor="red"
            isLoading={deleting === costCenterToDelete.costCenterId}
            isRTL={isRTL}
            icon={<Trash2 className="w-6 h-6" />}
            section="accounting"
          />
        )}
      </div>
    </div>
  );
}
