import React, { useState } from 'react';
import { ReceiptVoucherForm } from '../ReceiptVoucherForm';
import { useReceiptVouchers } from '../../hooks/useReceiptVouchers';
import { ReceiptVouchersHeader } from './ReceiptVouchersHeader';
import { ReceiptVouchersTable } from './ReceiptVouchersTable';
import { managementErrorContent } from '../ui';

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
  const onDeleteWithConfirm = async (id: number) => {
    if (window.confirm(isRTL ? 'هل أنت متأكد من حذف هذا السند؟' : 'Are you sure you want to delete this voucher?')) {
      await handleDelete(id);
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
    </div>
  );
}
