import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useSalesReps } from '../../hooks/useSalesReps';
import type { Salesman } from '../../types/salesmen';
import { ConfirmDialog } from '../ConfirmDialog';
import { ManagementLayout, managementErrorContent } from '../ui';
import { SalesRepHeader } from './SalesRepHeader';
import { SalesRepForm } from './SalesRepForm';
import { SalesRepsTable } from './SalesRepsTable';

interface SalesRepsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function SalesRepsManagement({ language, isDarkMode: _isDarkMode, onClose }: SalesRepsManagementProps) {
  const isRTL = language === 'ar';
  const [toDelete, setToDelete] = useState<Salesman | null>(null);

  const {
    salesmen,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingSalesman,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
  } = useSalesReps({ language });

  const onDeleteConfirm = async () => {
    if (!toDelete) return;
    await handleDelete(toDelete.salesmanId);
    setToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<SalesRepHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث بالاسم أو رقم الجوال...' : 'Search by name or mobile...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {salesmen?.length ?? 0}</>}
      >
        <SalesRepsTable
          salesmen={salesmen}
          language={language}
          loading={loading}
          deleting={deleting}
          onEdit={openEditForm}
          onDelete={(s) => setToDelete(s)}
        />
      </ManagementLayout>

      <SalesRepForm
        isOpen={isFormOpen}
        language={language}
        editingSalesman={editingSalesman}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      {toDelete && (
        <ConfirmDialog
          isOpen={!!toDelete}
          onClose={() => setToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف المندوب "${toDelete.salesmanNameAr || toDelete.salesmanNameEn}"؟`
              : `Are you sure you want to delete "${toDelete.salesmanNameEn || toDelete.salesmanNameAr}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === toDelete.salesmanId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="sales"
        />
      )}
    </>
  );
}
