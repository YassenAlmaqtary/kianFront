import { useState, useEffect, useCallback } from 'react';
import { companiesApi, type Branch, type Company } from '../../lib/api';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useBranches } from '../../hooks/useBranches';
import { BranchHeader } from './BranchHeader';
import { BranchesTable } from './BranchesTable';
import { BranchForm } from './BranchForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface BranchesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function BranchesManagement({ language, isDarkMode: _isDarkMode, onClose }: BranchesManagementProps) {
  const isRTL = language === 'ar';
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await companiesApi.getAll();
        if (!cancelled) setCompanies(list ?? []);
      } catch {
        if (!cancelled) setCompanies([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const getCompanyName = useCallback(
    (companyId: number | null | undefined): string => {
      if (companyId == null) return '-';
      const c = companies.find((x) => x.companyId === companyId);
      if (!c) return isRTL ? 'غير معروف' : 'Unknown';
      if (isRTL) return c.companyArName || c.companyEnName || '-';
      return c.companyEnName || c.companyArName || '-';
    },
    [companies, isRTL],
  );

  const {
    branches,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingBranch,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
  } = useBranches({ language });

  const getBranchId = (b: Branch) => b.id ?? b.branchId;
  const onDeleteClick = (branch: Branch) => setBranchToDelete(branch);
  const onDeleteConfirm = async () => {
    if (!branchToDelete) return;
    const id = getBranchId(branchToDelete);
    await handleDelete(id);
    setBranchToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<BranchHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم الفرع، الموقع، الهاتف...' : 'Search by branch name, location, phone...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {branches.length}</>}
      >
        <BranchesTable
          branches={branches}
          language={language}
          loading={loading}
          deleting={deleting}
          getCompanyName={getCompanyName}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>

      <BranchForm
        isOpen={isFormOpen}
        editingBranch={editingBranch}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      {branchToDelete && (
        <ConfirmDialog
          isOpen={!!branchToDelete}
          onClose={() => setBranchToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف الفرع "${branchToDelete.branchName}"؟`
              : `Are you sure you want to delete the branch "${branchToDelete.branchName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === getBranchId(branchToDelete)}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="settings"
        />
      )}
    </>
  );
}
