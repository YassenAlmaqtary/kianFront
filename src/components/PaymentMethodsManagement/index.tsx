import React, { useState } from 'react';
import { PaymentType } from '../../types/paymentMethods';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { usePaymentMethods } from '../../hooks/usePaymentMethods';
import { PaymentMethodHeader } from './PaymentMethodHeader';
import { PaymentMethodsTable } from './PaymentMethodsTable';
import { PaymentMethodForm } from './PaymentMethodForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface PaymentMethodsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function PaymentMethodsManagement({ language, isDarkMode, onClose }: PaymentMethodsManagementProps) {
  const isRTL = language === 'ar';
  const [paymentTypeToDelete, setPaymentTypeToDelete] = useState<PaymentType | null>(null);

  const {
    filteredPaymentTypes,
    accounts,
    loading,
    loadingAccounts,
    saving,
    deleting,
    error,
    isFormOpen,
    editingPaymentType,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
    getAccountName,
  } = usePaymentMethods({ language });

  const handleDeleteClick = (paymentType: PaymentType) => setPaymentTypeToDelete(paymentType);
  const handleDeleteConfirm = async () => {
    if (!paymentTypeToDelete) return;
    await handleDelete(paymentTypeToDelete.paymentTypeId);
    setPaymentTypeToDelete(null);
  };

  const list = filteredPaymentTypes ?? [];

  return (
    <>
      <ManagementLayout
        header={<PaymentMethodHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'ابحث عن طريقة دفع...' : 'Search payment method...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</span>}
      >
        <PaymentMethodsTable
          paymentTypes={list}
          language={language}
          isDarkMode={isDarkMode}
          loading={loading}
          deleting={deleting}
          getAccountName={getAccountName}
          onEdit={openEditForm}
          onDelete={handleDeleteClick}
        />
      </ManagementLayout>
      <PaymentMethodForm
        isOpen={isFormOpen}
        editingPaymentType={editingPaymentType}
        accounts={accounts}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {paymentTypeToDelete && (
        <ConfirmDialog
          isOpen={!!paymentTypeToDelete}
          onClose={() => setPaymentTypeToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف طريقة الدفع "${paymentTypeToDelete.paymentTypeName}"؟`
              : `Are you sure you want to delete payment type "${paymentTypeToDelete.paymentTypeName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === paymentTypeToDelete.paymentTypeId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="accounting"
        />
      )}
    </>
  );
}
