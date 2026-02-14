import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { OpeningBalanceForm } from '../OpeningBalanceForm';
import { ConfirmDialog } from '../ConfirmDialog';
import { useOpeningBalances } from '../../hooks/useOpeningBalances';
import { OpeningBalancesHeader } from './OpeningBalancesHeader';
import { OpeningBalancesTable } from './OpeningBalancesTable';
import { managementErrorContent } from '../ui';
import type { OpeningBalanceDto } from '../../lib/api';

interface OpeningBalancesManagementProps {
  language?: 'ar' | 'en';
  isDarkMode?: boolean;
  onClose?: () => void;
}

export function OpeningBalancesManagement({
  language = 'ar',
  isDarkMode = true,
  onClose,
}: OpeningBalancesManagementProps) {
  const isRTL = language === 'ar';
  const [showForm, setShowForm] = useState(false);
  const [selectedOpeningId, setSelectedOpeningId] = useState<number | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [balanceToDelete, setBalanceToDelete] = useState<OpeningBalanceDto | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const {
    balances,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    handleDelete,
    handlePost,
    refetch,
  } = useOpeningBalances({ language });

  const handleNewBalance = () => {
    setSelectedOpeningId(null);
    setIsViewMode(false);
    setShowForm(true);
  };

  const handleView = (id: number) => {
    setSelectedOpeningId(id);
    setIsViewMode(true);
    setShowForm(true);
  };

  const handleEdit = (id: number) => {
    setSelectedOpeningId(id);
    setIsViewMode(false);
    setShowForm(true);
  };

  const onDeleteWithConfirm = (id: number) => {
    const balance = balances.find((b) => b.openingId === id);
    if (balance) {
      setBalanceToDelete(balance);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!balanceToDelete) return;
    setDeleting(balanceToDelete.openingId);
    try {
      await handleDelete(balanceToDelete.openingId);
      setBalanceToDelete(null);
    } catch (err) {
      console.error('Failed to delete balance:', err);
    } finally {
      setDeleting(null);
    }
  };

  const onPostWithConfirm = async (id: number) => {
    if (
      window.confirm(
        isRTL
          ? 'هل أنت متأكد من اعتماد هذا الرصيد؟ لا يمكن تعديله بعد الاعتماد وسيتم إنشاء القيود المحاسبية.'
          : 'Are you sure you want to post this balance? It cannot be edited after posting and journal entries will be created.'
      )
    ) {
      await handlePost(id);
    }
  };

  const onFormClose = () => {
    setShowForm(false);
    setSelectedOpeningId(null);
  };

  const onFormSave = () => {
    setShowForm(false);
    refetch();
  };
  const errorContent = managementErrorContent(error, isRTL);

  return (
    <div
      className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300 ${isDarkMode ? 'dark' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <OpeningBalancesHeader
          language={language}
          onNewBalance={handleNewBalance}
          onClose={onClose}
        />

        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          {errorContent && <div className="mb-4">{errorContent}</div>}
          <OpeningBalancesTable
            language={language}
            balances={balances}
            loading={loading}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterType={filterType}
            onFilterTypeChange={setFilterType}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={onDeleteWithConfirm}
            onPost={onPostWithConfirm}
          />
        </div>
      </div>

      {showForm && (
        <OpeningBalanceForm
          openingId={selectedOpeningId}
          isViewMode={isViewMode}
          onClose={onFormClose}
          onSave={onFormSave}
          language={language}
          isDarkMode={isDarkMode}
        />
      )}

      {balanceToDelete && (
        <ConfirmDialog
          isOpen={!!balanceToDelete}
          onClose={() => setBalanceToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف الرصيد الافتتاحي للفترة "${balanceToDelete.periodName || balanceToDelete.openingId}"؟`
              : `Are you sure you want to delete the opening balance for period "${balanceToDelete.periodName || balanceToDelete.openingId}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === balanceToDelete.openingId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
        />
      )}
    </div>
  );
}
