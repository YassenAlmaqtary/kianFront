import React, { useState } from 'react';
import type { ApiUser } from '../../types/users';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useUsers } from '../../hooks/useUsers';
import { UserHeader } from './UserHeader';
import { UsersTable } from './UsersTable';
import { UserForm } from './UserForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface UsersManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function UsersManagement({ language, isDarkMode, onClose }: UsersManagementProps) {
  const isRTL = language === 'ar';
  const [userToDelete, setUserToDelete] = useState<ApiUser | null>(null);

  const {
    users,
    branches,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingUser,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
    getBranchName,
  } = useUsers({ language });

  const onDeleteClick = (user: ApiUser) => setUserToDelete(user);
  const onDeleteConfirm = async () => {
    if (!userToDelete || userToDelete.userId == null) return;
    await handleDelete(userToDelete.userId);
    setUserToDelete(null);
  };

  const list = users ?? [];

  return (
    <>
      <ManagementLayout
        header={<UserHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم المستخدم، الفرع...' : 'Search by user name, branch...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</>}
      >
        <UsersTable
          users={list}
          language={language}
          loading={loading}
          deleting={deleting}
          getBranchName={getBranchName}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>
      <UserForm
        isOpen={isFormOpen}
        editingUser={editingUser ?? null}
        language={language}
        saving={saving}
        error={error}
        branches={branches ?? []}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {userToDelete && (
        <ConfirmDialog
          isOpen={!!userToDelete}
          onClose={() => setUserToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف المستخدم "${userToDelete.userName}"؟`
              : `Are you sure you want to delete the user "${userToDelete.userName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === userToDelete.userId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="settings"
        />
      )}
    </>
  );
}
