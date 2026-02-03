import React, { useState } from 'react';
import type { Bank } from '../../types/banks';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useBanks } from '../../hooks/useBanks';
import { BankHeader } from './BankHeader';
import { BanksTable } from './BanksTable';
import { BankForm } from './BankForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface BanksManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

function BanksManagement({ language, isDarkMode, onClose }: BanksManagementProps) {
  const isRTL = language === 'ar';
  const [bankToDelete, setBankToDelete] = useState<Bank | null>(null);

  const {
    banks,
    loading,
    saving,
    deleting,
    togglingStatus,
    error,
    isFormOpen,
    editingBank,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
    handleToggleStatus,
  } = useBanks({ language });

  const onDeleteClick = (bank: Bank) => setBankToDelete(bank);
  const onDeleteConfirm = async () => {
    if (!bankToDelete) return;
    await handleDelete(bankToDelete.bankID);
    setBankToDelete(null);
  };

  const list = banks ?? [];
  const activeCount = list.filter((b) => b.isActive).length;

  return (
    <>
      <ManagementLayout
        header={<BankHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم البنك، الرمز...' : 'Search by bank name, code...'}
        isRTL={isRTL}
        error={error}
        onClose={onClose}
        footer={
          <>
            <span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</span>
            <span>
              {isRTL ? 'نشط:' : 'Active:'} {activeCount} | {isRTL ? 'غير نشط:' : 'Inactive:'} {list.length - activeCount}
            </span>
          </>
        }
      >
        <BanksTable
          banks={list}
          language={language}
          loading={loading}
          deleting={deleting}
          togglingStatus={togglingStatus}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
          onToggleStatus={(bank) => handleToggleStatus(bank.bankID)}
        />
      </ManagementLayout>
      <BankForm
        isOpen={isFormOpen}
        editingBank={editingBank ?? null}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {bankToDelete && (
        <ConfirmDialog
          isOpen={!!bankToDelete}
          onClose={() => setBankToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف البنك "${bankToDelete.bankName}"؟`
              : `Are you sure you want to delete the bank "${bankToDelete.bankName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === bankToDelete.bankID}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="accounting"
        />
      )}
    </>
  );
}

export default BanksManagement;
