import React, { useState } from 'react';
import type { TaxSetup } from '../../types/taxSetups';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useTaxSetups } from '../../hooks/useTaxSetups';
import { TaxSetupHeader } from './TaxSetupHeader';
import { TaxSetupsTable } from './TaxSetupsTable';
import { TaxSetupForm } from './TaxSetupForm';
import { ManagementLayout } from '../ui';
import { managementErrorContent } from '../ui/ManagementErrorContent';

interface TaxSetupsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function TaxSetupsManagement({ language, isDarkMode, onClose }: TaxSetupsManagementProps) {
  const isRTL = language === 'ar';
  const [taxSetupToDelete, setTaxSetupToDelete] = useState<TaxSetup | null>(null);

  const {
    taxSetups,
    accounts,
    loading,
    saving, 
    deleting,
    error,
    isFormOpen,
    editingTaxSetup,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
    getAccountName,
  } = useTaxSetups({ language });

  const onDeleteClick = (taxSetup: TaxSetup) => setTaxSetupToDelete(taxSetup);
  const onDeleteConfirm = async () => {
    if (!taxSetupToDelete) return;
    await handleDelete(taxSetupToDelete.taxSetupId);
    setTaxSetupToDelete(null);
  };

  const list = taxSetups ?? [];

  return (
    <>
      <ManagementLayout
        header={<TaxSetupHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث في الضرائب...' : 'Search tax setups...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</>}
      >
        <TaxSetupsTable
          taxSetups={list}
          language={language}
          loading={loading}
          deleting={deleting}
          getAccountName={getAccountName}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>
      <TaxSetupForm
        isOpen={isFormOpen}
        editingTaxSetup={editingTaxSetup ?? null}
        language={language}
        saving={saving}
        error={error}
        accounts={accounts ?? []}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {taxSetupToDelete && (
        <ConfirmDialog
          isOpen={!!taxSetupToDelete}
          onClose={() => setTaxSetupToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف إعداد الضريبة "${taxSetupToDelete.taxCode}"؟`
              : `Are you sure you want to delete tax setup "${taxSetupToDelete.taxCode}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === taxSetupToDelete.taxSetupId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="accounting"
        />
      )}
    </>
  );
}
