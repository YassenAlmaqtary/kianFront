import React from 'react';
import { useIssuedChecks } from '../../hooks/useIssuedChecks';
import { IssuedChecksHeader } from './IssuedChecksHeader';
import { IssuedChecksTable } from './IssuedChecksTable';
import { overlay, modalCard, managementMaxWidth } from '../ui/theme';
import { managementErrorContent } from '../ui';

interface IssuedChecksManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

export default function IssuedChecksManagement({
  language,
  isDarkMode,
  onClose,
}: IssuedChecksManagementProps) {
  const isRTL = language === 'ar';
  const {
    checks,
    loading,
    deleting,
    error,
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    stats,
    getStatusLabel,
    getStatusColor,
    getApprovalLabel,
    handleDelete,
    handlePost,
    handlePay,
    handleCancel,
    handleApprove,
    refetch,
  } = useIssuedChecks({ language });

  const errorContent = managementErrorContent(error, isRTL);

  return (
    <div className={overlay} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className={`${modalCard} ${managementMaxWidth} h-[90vh] flex flex-col`}>
        <IssuedChecksHeader language={language} onClose={onClose} />

        <div className="px-6 py-4 bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 grid grid-cols-5 gap-4">
          <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
            <div className="text-sm text-gray-600 dark:text-slate-400">
              {isRTL ? 'إجمالي الشيكات' : 'Total Checks'}
            </div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.total}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
            <div className="text-sm text-gray-600 dark:text-slate-400">
              {isRTL ? 'صادر' : 'Issued'}
            </div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.issued}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
            <div className="text-sm text-gray-600 dark:text-slate-400">
              {isRTL ? 'مسدد' : 'Paid'}
            </div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {stats.paid}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
            <div className="text-sm text-gray-600 dark:text-slate-400">
              {isRTL ? 'المبلغ الإجمالي' : 'Total Amount'}
            </div>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {stats.totalAmount.toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
            <div className="text-sm text-gray-600 dark:text-slate-400">
              {isRTL ? 'مبلغ صادر' : 'Issued Amount'}
            </div>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {stats.issuedAmount.toLocaleString()}
            </div>
          </div>
        </div>

        {errorContent && <div className="mx-6 mt-2">{errorContent}</div>}

        <IssuedChecksTable
          language={language}
          checks={checks}
          loading={loading}
          deleting={deleting}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filterStatus={filterStatus}
          onFilterStatusChange={setFilterStatus}
          getStatusLabel={getStatusLabel}
          getStatusColor={getStatusColor}
          getApprovalLabel={getApprovalLabel}
          onRefresh={refetch}
          onDelete={handleDelete}
          onPost={handlePost}
          onPay={handlePay}
          onCancel={handleCancel}
          onApprove={handleApprove}
        />
      </div>
    </div>
  );
}
