import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { accountsApi } from '../../lib/api';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useCustomerGroups } from '../../hooks/useCustomerGroups';
import type { CustomerGroup } from '../../types/customerGroups';
import { ConfirmDialog } from '../ConfirmDialog';
import { ManagementLayout, managementErrorContent } from '../ui';
import { CustomerGroupHeader } from './CustomerGroupHeader';
import { CustomerGroupsTable } from './CustomerGroupsTable';
import { CustomerGroupForm, type AccountSelectOption } from './CustomerGroupForm';

interface CustomerGroupsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function CustomerGroupsManagement({ language, isDarkMode: _isDarkMode, onClose }: CustomerGroupsManagementProps) {
  const isRTL = language === 'ar';
  const [groupToDelete, setGroupToDelete] = useState<CustomerGroup | null>(null);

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
  } = useCustomerGroups({ language });

  const accountsQuery = useApiQuery({
    queryFn: () => accountsApi.getAll(),
  });

  const accountOptions: AccountSelectOption[] = useMemo(() => {
    const list = accountsQuery.data ?? [];
    return list.map((a) => ({
      id: a.accId,
      code: String(a.accCode),
      nameAr: a.accName,
      nameEn: (a.accName2 || a.accName).trim() || a.accName,
    }));
  }, [accountsQuery.data]);

  const layoutError = error ?? accountsQuery.error;

  const onDeleteConfirm = async () => {
    if (!groupToDelete) return;
    await handleDelete(groupToDelete.groupId);
    setGroupToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<CustomerGroupHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم المجموعة أو كود الحساب...' : 'Search by name or account code...'}
        isRTL={isRTL}
        error={managementErrorContent(layoutError, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {groups?.length ?? 0}</>}
      >
        <CustomerGroupsTable
          groups={groups}
          language={language}
          loading={loading}
          deleting={deleting}
          onEdit={openEditForm}
          onDelete={(g) => setGroupToDelete(g)}
        />
      </ManagementLayout>

      <CustomerGroupForm
        isOpen={isFormOpen}
        language={language}
        editingGroup={editingGroup}
        accounts={accountOptions}
        accountsLoading={accountsQuery.loading}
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
              ? `هل أنت متأكد من حذف المجموعة "${groupToDelete.groupNameAr || groupToDelete.groupNameEn}"؟`
              : `Are you sure you want to delete "${groupToDelete.groupNameEn || groupToDelete.groupNameAr}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === groupToDelete.groupId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="sales"
        />
      )}
    </>
  );
}
