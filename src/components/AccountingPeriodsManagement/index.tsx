import React, { useState } from 'react';
import type { AccountingPeriod } from '../../types/accountingPeriods';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useAccountingPeriods } from '../../hooks/useAccountingPeriods';
import { AccountingPeriodHeader } from './AccountingPeriodHeader';
import { AccountingPeriodsTable } from './AccountingPeriodsTable';
import { AccountingPeriodForm } from './AccountingPeriodForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface AccountingPeriodsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function AccountingPeriodsManagement({ language, isDarkMode, onClose }: AccountingPeriodsManagementProps) {
  const isRTL = language === 'ar';
  const [periodToDelete, setPeriodToDelete] = useState<AccountingPeriod | null>(null);

  const {
    periods,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingPeriod,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
  } = useAccountingPeriods({ language });

  const onDeleteClick = (period: AccountingPeriod) => setPeriodToDelete(period);
  const onDeleteConfirm = async () => {
    if (!periodToDelete || periodToDelete.periodId == null) return;
    await handleDelete(periodToDelete.periodId);
    setPeriodToDelete(null);
  };

  const list = periods ?? [];

  return (
    <>
      <ManagementLayout
        header={<AccountingPeriodHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث بالاسم، السنة، التاريخ...' : 'Search by name, year, date...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</>}
      >
        <AccountingPeriodsTable
          periods={list}
          language={language}
          loading={loading}
          deleting={deleting}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>
      <AccountingPeriodForm
        isOpen={isFormOpen}
        editingPeriod={editingPeriod ?? null}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {periodToDelete && (
        <ConfirmDialog
          isOpen={!!periodToDelete}
          onClose={() => setPeriodToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف الفترة المالية "${periodToDelete.periodName}" (${periodToDelete.fiscalYear})؟`
              : `Are you sure you want to delete the accounting period "${periodToDelete.periodName}" (${periodToDelete.fiscalYear})?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === periodToDelete.periodId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="accounting"
        />
      )}
    </>
  );
}
