import React, { useState } from 'react';
import type { Company } from '../../types/companies';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useCompanies } from '../../hooks/useCompanies';
import { CompanyHeader } from './CompanyHeader';
import { CompaniesTable } from './CompaniesTable';
import { CompanyForm } from './CompanyForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface CompaniesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function CompaniesManagement({ language, isDarkMode, onClose }: CompaniesManagementProps) {
  const isRTL = language === 'ar';
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  const {
    companies,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingCompany,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
  } = useCompanies({ language });

  const onDeleteClick = (company: Company) => setCompanyToDelete(company);
  const onDeleteConfirm = async () => {
    if (!companyToDelete) return;
    await handleDelete(companyToDelete.companyId);
    setCompanyToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<CompanyHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم الشركة، الموقع...' : 'Search by company name, website...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {companies.length}</>}
      >
        <CompaniesTable
          companies={companies}
          language={language}
          loading={loading}
          deleting={deleting}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>
      <CompanyForm
        isOpen={isFormOpen}
        editingCompany={editingCompany}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {companyToDelete && (
        <ConfirmDialog
          isOpen={!!companyToDelete}
          onClose={() => setCompanyToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف الشركة "${companyToDelete.companyArName}" (${companyToDelete.companyEnName})؟`
              : `Are you sure you want to delete the company "${companyToDelete.companyArName}" (${companyToDelete.companyEnName})?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === companyToDelete.companyId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="settings"
        />
      )}
    </>
  );
}
