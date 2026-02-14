import React, { useState } from 'react';
import type { ProductGroup } from '../../types/productGroups';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useProductGroups } from '../../hooks/useProductGroups';
import { ProductGroupHeader } from './ProductGroupHeader';
import { ProductGroupsTable } from './ProductGroupsTable';
import { ProductGroupForm } from './ProductGroupForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface ProductGroupsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function ProductGroupsManagement({ language, isDarkMode, onClose }: ProductGroupsManagementProps) {
  const isRTL = language === 'ar';
  const [groupToDelete, setGroupToDelete] = useState<ProductGroup | null>(null);

  const {
    groups,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingGroup,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
  } = useProductGroups({ language });

  const onDeleteClick = (group: ProductGroup) => setGroupToDelete(group);
  const onDeleteConfirm = async () => {
    if (!groupToDelete) return;
    await handleDelete(groupToDelete.groupId);
    setGroupToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<ProductGroupHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم المجموعة...' : 'Search by group name...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {groups?.length ?? 0}</>}
      >
        <ProductGroupsTable
          groups={groups}
          language={language}
          loading={loading}
          deleting={deleting}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>

      <ProductGroupForm
        isOpen={isFormOpen}
        editingGroup={editingGroup}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      {groupToDelete && (
        <ConfirmDialog
          isOpen={!!groupToDelete}
          onClose={() => setGroupToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف مجموعة المنتجات "${groupToDelete.groupName}"؟`
              : `Are you sure you want to delete the product group "${groupToDelete.groupName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === groupToDelete.groupId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="inventory"
        />
      )}
    </>
  );
}
