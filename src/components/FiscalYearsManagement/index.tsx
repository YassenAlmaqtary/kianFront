import React, { useState } from 'react';
import type { FiscalYear } from '../../types/fiscalYears';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useFiscalYears } from '../../hooks/useFiscalYears';
import { FiscalYearHeader } from './FiscalYearHeader';
import { FiscalYearsTable } from './FiscalYearsTable';
import { FiscalYearForm } from './FiscalYearForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface FiscalYearsManagementProps {
  language: 'ar' | 'en';
  onClose?: () => void;
}

export function FiscalYearsManagement({ language, onClose }: FiscalYearsManagementProps) {
  const isRTL = language === 'ar';
  const [yearToDelete, setYearToDelete] = useState<FiscalYear | null>(null);

  const {
    fiscalYears,
    loading,
    saving,
    deleting,
    togglingStatus,
    error,
    isFormOpen,
    editingYear,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
    handleToggleStatus,
  } = useFiscalYears({ language });

  const onDeleteClick = (fy: FiscalYear) => setYearToDelete(fy);
  const onDeleteConfirm = async () => {
    if (!yearToDelete) return;
    await handleDelete(yearToDelete.fiscalYearId);
    setYearToDelete(null);
  };

  const list = fiscalYears ?? [];

  return (
    <>
      <ManagementLayout
        header={<FiscalYearHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث بالسنة أو التاريخ...' : 'Search by year, date...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</>}
      >
        <FiscalYearsTable
          fiscalYears={list}
          language={language}
          loading={loading}
          deleting={deleting}
          togglingStatus={togglingStatus}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
          onToggleStatus={handleToggleStatus}
        />
      </ManagementLayout>
      <FiscalYearForm
        isOpen={isFormOpen}
        editingYear={editingYear ?? null}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {yearToDelete && (
        <ConfirmDialog
          isOpen={!!yearToDelete}
          onClose={() => setYearToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف السنة المالية "${yearToDelete.year}"؟ هذا الإجراء قد يؤثر على الفترات المحاسبية المرتبطة بها.`
              : `Are you sure you want to delete the fiscal year "${yearToDelete.year}"? This action might affect associated accounting periods.`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === yearToDelete.fiscalYearId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="accounting"
        />
      )}
    </>
  );
}
