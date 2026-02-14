import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { CheckBook } from '../../types/checkBooks';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useCheckBooks } from '../../hooks/useCheckBooks';
import { CheckBookHeader } from './CheckBookHeader';
import { CheckBooksTable } from './CheckBooksTable';
import { CheckBookForm } from './CheckBookForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface CheckBooksManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

function getStatusLabel(status: number, isRTL: boolean): string {
  const labels: Record<number, { ar: string; en: string }> = {
    1: { ar: 'نشط', en: 'Active' },
    2: { ar: 'منتهي', en: 'Finished' },
    3: { ar: 'ملغي', en: 'Cancelled' },
    4: { ar: 'محجوز', en: 'Reserved' },
  };
  return labels[status] ? labels[status][isRTL ? 'ar' : 'en'] : isRTL ? 'غير معروف' : 'Unknown';
}

function getStatusColor(status: number): string {
  switch (status) {
    case 1:
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
    case 2:
      return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    case 3:
      return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
    case 4:
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
    default:
      return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
  }
}

function CheckBooksManagement({ language, isDarkMode, onClose }: CheckBooksManagementProps) {
  const isRTL = language === 'ar';
  const [checkBookToDelete, setCheckBookToDelete] = useState<CheckBook | null>(null);

  const {
    checkBooks,
    loading,
    saving,
    deleting,
    togglingStatus,
    error,
    isFormOpen,
    editingCheckBook,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
    handleToggleStatus,
    refetch,
  } = useCheckBooks({ language });

  const onDeleteClick = (cb: CheckBook) => setCheckBookToDelete(cb);
  const onDeleteConfirm = async () => {
    if (!checkBookToDelete) return;
    await handleDelete(checkBookToDelete.checkBookID);
    setCheckBookToDelete(null);
  };

  const list = checkBooks ?? [];
  const activeCheckBooks = list.filter((cb) => cb.status === 1).length;
  const lowStockCheckBooks = list.filter((cb) => cb.status === 1 && (cb.remainingChecks ?? 0) <= cb.alertBeforeEnd).length;
  const totalRemainingChecks = list.filter((cb) => cb.status === 1).reduce((sum, cb) => sum + (cb.remainingChecks ?? 0), 0);

  const getStatusLabelFn = (status: number) => getStatusLabel(status, isRTL);

  return (
    <>
      <ManagementLayout
        header={<CheckBookHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث...' : 'Search...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={
          <>
            <span>
              {isRTL ? 'إجمالي الدفاتر:' : 'Total:'} {list.length} | {isRTL ? 'نشط:' : 'Active:'} {activeCheckBooks} | {isRTL ? 'متبقي:' : 'Remaining:'} {totalRemainingChecks} | {isRTL ? 'قريبة من النفاد:' : 'Low stock:'} {lowStockCheckBooks}
            </span>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 text-sm"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {isRTL ? 'تحديث' : 'Refresh'}
            </button>
          </>
        }
      >
        <CheckBooksTable
          checkBooks={list}
          language={language}
          loading={loading}
          deleting={deleting}
          togglingStatus={togglingStatus}
          getStatusLabel={getStatusLabelFn}
          getStatusColor={getStatusColor}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
          onToggleStatus={(cb) => handleToggleStatus(cb.checkBookID)}
        />
      </ManagementLayout>
      <CheckBookForm
        isOpen={isFormOpen}
        editingCheckBook={editingCheckBook ?? null}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {checkBookToDelete && (
        <ConfirmDialog
          isOpen={!!checkBookToDelete}
          onClose={() => setCheckBookToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف دفتر الشيكات "${checkBookToDelete.checkBookNumber}"؟`
              : `Are you sure you want to delete the check book "${checkBookToDelete.checkBookNumber}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === checkBookToDelete.checkBookID}
          isRTL={isRTL}
icon={<Trash2 className="w-6 h-6" />}
            section="accounting"
          />
        )}
    </>
  );
}

export default CheckBooksManagement;
