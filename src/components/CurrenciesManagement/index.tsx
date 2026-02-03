import React, { useState } from 'react';
import type { Currency } from '../../types/currencies';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useCurrencies } from '../../hooks/useCurrencies';
import { CurrencyHeader } from './CurrencyHeader';
import { CurrenciesTable } from './CurrenciesTable';
import { CurrencyForm } from './CurrencyForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface CurrenciesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function CurrenciesManagement({ language, isDarkMode, onClose }: CurrenciesManagementProps) {
  const isRTL = language === 'ar';
  const [currencyToDelete, setCurrencyToDelete] = useState<Currency | null>(null);

  const {
    currencies,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingCurrency,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
  } = useCurrencies({ language });

  const onDeleteClick = (currency: Currency) => setCurrencyToDelete(currency);
  const onDeleteConfirm = async () => {
    if (!currencyToDelete || currencyToDelete.id == null) return;
    await handleDelete(currencyToDelete.id);
    setCurrencyToDelete(null);
  };

  const list = currencies ?? [];

  return (
    <>
      <ManagementLayout
        header={<CurrencyHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم العملة، الاختصار...' : 'Search by currency name, shortcut...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</>}
      >
        <CurrenciesTable
          currencies={list}
          language={language}
          loading={loading}
          deleting={deleting}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>

      <CurrencyForm
        isOpen={isFormOpen}
        editingCurrency={editingCurrency ?? null}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      {currencyToDelete && (
        <ConfirmDialog
          isOpen={!!currencyToDelete}
          onClose={() => setCurrencyToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف العملة "${currencyToDelete.currencyName}"؟`
              : `Are you sure you want to delete the currency "${currencyToDelete.currencyName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === currencyToDelete.id}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="accounting"
        />
      )}
    </>
  );
}
