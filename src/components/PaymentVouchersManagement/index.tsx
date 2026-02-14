import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { PaymentVoucherForm } from '../PaymentVoucherForm';
import { ConfirmDialog } from '../ConfirmDialog';
import { usePaymentVouchers } from '../../hooks/usePaymentVouchers';
import { PaymentVouchersHeader } from './PaymentVouchersHeader';
import { PaymentVouchersTable } from './PaymentVouchersTable';
import { managementErrorContent } from '../ui';
import type { PaymentVoucher } from '../../lib/api';

interface PaymentVouchersManagementProps {
  language?: 'ar' | 'en';
  isDarkMode?: boolean;
  onClose?: () => void;
}

export function PaymentVouchersManagement({
  language = 'ar',
  isDarkMode = true,
  onClose,
}: PaymentVouchersManagementProps) {
  const isRTL = language === 'ar';
  const [showForm, setShowForm] = useState(false);
  const [selectedVoucherId, setSelectedVoucherId] = useState<number | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [voucherToDelete, setVoucherToDelete] = useState<PaymentVoucher | null>(null);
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
  } = usePaymentVouchers({ language });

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
  const errorContent = managementErrorContent(error, isRTL);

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
        <PaymentVouchersHeader language={language} onNewVoucher={onNewVoucher} onClose={onClose} />
        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          {errorContent && <div className="mb-4">{errorContent}</div>}
          <PaymentVouchersTable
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
        <PaymentVoucherForm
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
              ? `هل أنت متأكد من حذف سند الصرف "${voucherToDelete.voucherNumber}"؟`
              : `Are you sure you want to delete the payment voucher "${voucherToDelete.voucherNumber}"?`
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
