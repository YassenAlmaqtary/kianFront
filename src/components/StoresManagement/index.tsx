import React, { useState } from 'react';
import type { Store } from '../../types/stores';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useStores } from '../../hooks/useStores';
import { StoreHeader } from './StoreHeader';
import { StoresTable } from './StoresTable';
import { StoreForm } from './StoreForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface StoresManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function StoresManagement({ language, isDarkMode, onClose }: StoresManagementProps) {
  const isRTL = language === 'ar';
  const [storeToDelete, setStoreToDelete] = useState<Store | null>(null);

  const {
    stores,
    branches,
    users,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingStore,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
    getBranchName,
    getUserName,
  } = useStores({ language });

  const onDeleteClick = (store: Store) => setStoreToDelete(store);
  const onDeleteConfirm = async () => {
    if (!storeToDelete || storeToDelete.storeId == null) return;
    await handleDelete(storeToDelete.storeId);
    setStoreToDelete(null);
  };

  const list = stores ?? [];

  return (
    <>
      <ManagementLayout
        header={<StoreHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم المخزن، الموقع، الفرع، المستخدم...' : 'Search by store name, location, branch, user...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</>}
      >
        <StoresTable
          stores={list}
          language={language}
          loading={loading}
          deleting={deleting}
          getBranchName={getBranchName}
          getUserName={getUserName}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>
      <StoreForm
        isOpen={isFormOpen}
        editingStore={editingStore ?? null}
        language={language}
        saving={saving}
        error={error}
        branches={branches ?? []}
        users={users ?? []}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {storeToDelete && (
        <ConfirmDialog
          isOpen={!!storeToDelete}
          onClose={() => setStoreToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف المخزن "${storeToDelete.storeName}"؟`
              : `Are you sure you want to delete the store "${storeToDelete.storeName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === storeToDelete.storeId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="settings"
        />
      )}
    </>
  );
}
