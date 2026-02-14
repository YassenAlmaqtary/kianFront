import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ReceiptVoucherForm } from '../ReceiptVoucherForm';
import { ConfirmDialog } from '../ConfirmDialog';
import { useReceiptVouchers } from '../../hooks/useReceiptVouchers';
import { ReceiptVouchersHeader } from './ReceiptVouchersHeader';
import { ReceiptVouchersTable } from './ReceiptVouchersTable';
import { managementErrorContent } from '../ui';
import type { ReceiptVoucher } from '../../lib/api';

interface ReceiptVouchersManagementProps {
  language?: 'ar' | 'en';
  isDarkMode?: boolean;
  onClose?: () => void;
}

export function ReceiptVouchersManagement({
  language = 'ar',
  isDarkMode = true,
  onClose,
}: ReceiptVouchersManagementProps) {
  const isRTL = language === 'ar';
  const [showForm, setShowForm] = useState(false);
  const [selectedVoucherId, setSelectedVoucherId] = useState<number | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [voucherToDelete, setVoucherToDelete] = useState<ReceiptVoucher | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const {
    vouchers,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    handleDelete,
    handlePost,
    refetch,
  } = useReceiptVouchers({ language });

  const errorContent = managementErrorContent(error, isRTL);

  const onNewVoucher = () => {
    setSelectedVoucherId(null);
    setIsViewMode(false);
    setShowForm(true);
  };
  const onView = (id: number) => {
    setSelectedVoucherId(id);
    setIsViewMode(true);
    setShowForm(true);
  };
  const onEdit = (id: number) => {
    setSelectedVoucherId(id);
    setIsViewMode(false);
    setShowForm(true);
  };
  const onDeleteWithConfirm = (id: number) => {
    const voucher = vouchers.find((v) => v.voucherId === id);
    if (voucher) {
      setVoucherToDelete(voucher);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!voucherToDelete) return;
    setDeleting(voucherToDelete.voucherId);
    try {
      await handleDelete(voucherToDelete.voucherId);
      setVoucherToDelete(null);
    } catch (err) {
      console.error('Failed to delete voucher:', err);
    } finally {
      setDeleting(null);
    }
  };
  const onPostWithConfirm = async (id: number) => {
    if (window.confirm(isRTL ? 'هل أنت متأكد من ترحيل هذا السند؟ لا يمكن تعديله بعد الترحيل.' : 'Are you sure you want to post this voucher? It cannot be edited after posting.')) {
      await handlePost(id);
    }
  };
  const onFormClose = () => {
    setShowForm(false);
    setSelectedVoucherId(null);
  };
  const onFormSave = () => {
    setShowForm(false);
    refetch();
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <ReceiptVouchersHeader language={language} onNewVoucher={onNewVoucher} onClose={onClose} />
        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          {errorContent && <div className="mb-4">{errorContent}</div>}
          <ReceiptVouchersTable
            language={language}
            vouchers={vouchers}
            loading={loading}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterType={filterType}
            onFilterTypeChange={setFilterType}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDeleteWithConfirm}
            onPost={onPostWithConfirm}
          />
        </div>
      </div>
      {showForm && (
        <ReceiptVoucherForm
          voucherId={selectedVoucherId}
          isViewMode={isViewMode}
          onClose={onFormClose}
          onSave={onFormSave}
          language={language}
          isDarkMode={isDarkMode}
        />
      )}

      {voucherToDelete && (
        <ConfirmDialog
          isOpen={!!voucherToDelete}
          onClose={() => setVoucherToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف سند القبض "${voucherToDelete.voucherNumber}"؟`
              : `Are you sure you want to delete the receipt voucher "${voucherToDelete.voucherNumber}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === voucherToDelete.voucherId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
        />
      )}
    </div>
  );
}
