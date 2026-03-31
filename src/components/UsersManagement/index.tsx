import { useState } from 'react';
import type { ApiUser } from '../../types/users';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useUsers } from '../../hooks/useUsers';
import { UserHeader } from './UserHeader';
import { UsersTable } from './UsersTable';
import { UserForm } from './UserForm';
import { UserBranchRoleLinking } from '../UserBranchRoleLinking';
import { ManagementLayout, managementErrorContent } from '../ui';
import { getSectionTheme } from '../../styles/sectionTheme';

type UsersTab = 'list' | 'link';

interface UsersManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function UsersManagement({ language, isDarkMode, onClose }: UsersManagementProps) {
  const isRTL = language === 'ar';
  const [activeTab, setActiveTab] = useState<UsersTab>('list');
  const [userToDelete, setUserToDelete] = useState<ApiUser | null>(null);

  const {
    users,
    branches,
    employees,
    roles,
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
    getEmployeeName,
  } = useUsers({ language });

  const onDeleteClick = (user: ApiUser) => setUserToDelete(user);
  const onDeleteConfirm = async () => {
    if (!userToDelete || userToDelete.userId == null) return;
    await handleDelete(userToDelete.userId);
    setUserToDelete(null);
  };

  const list = users ?? [];
  const theme = getSectionTheme('settings');

  const tabs = (
    <div className="flex border-b border-slate-200 dark:border-slate-700 px-6">
      <button
        type="button"
        onClick={() => setActiveTab('list')}
        className={`px-5 py-3 font-medium transition-colors ${
          activeTab === 'list'
            ? `border-b-2 ${theme.tabActive}`
            : isDarkMode ? theme.tabInactiveDark : theme.tabInactiveLight
        }`}
      >
        {isRTL ? 'قائمة المستخدمين' : 'Users List'}
      </button>
      <button
        type="button"
        onClick={() => setActiveTab('link')}
        className={`px-5 py-3 font-medium transition-colors ${
          activeTab === 'link'
            ? `border-b-2 ${theme.tabActive}`
            : isDarkMode ? theme.tabInactiveDark : theme.tabInactiveLight
        }`}
      >
        {isRTL ? 'ربط المستخدم بالفرع والدور' : 'User–Branch–Role Linking'}
      </button>
    </div>
  );

  return (
    <>
      <ManagementLayout
        header={<UserHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        topContent={tabs}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم المستخدم، الفرع...' : 'Search by user name, branch...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        hideSearch={activeTab === 'link'}
        footer={activeTab === 'list' ? <>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {list.length}</> : undefined}
      >
        {activeTab === 'list' ? (
          <UsersTable
            users={list}
            language={language}
            loading={loading}
            deleting={deleting}
            getBranchName={getBranchName}
            getEmployeeName={getEmployeeName}
            onEdit={openEditForm}
            onDelete={onDeleteClick}
          />
        ) : (
          <UserBranchRoleLinking
            language={language}
            isDarkMode={isDarkMode}
            users={list}
            branches={branches ?? []}
          />
        )}
      </ManagementLayout>
      <UserForm
        isOpen={isFormOpen}
        editingUser={editingUser ?? null}
        language={language}
        saving={saving}
        error={error}
        branches={branches ?? []}
        employees={employees ?? []}
        roles={roles ?? []}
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
