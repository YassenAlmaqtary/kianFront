import React from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  DollarSign,
  Calendar,
  Ban,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { IssuedCheck } from '../../types/issuedChecks';

interface IssuedChecksTableProps {
  language: 'ar' | 'en';
  checks: IssuedCheck[];
  loading: boolean;
  deleting: number | null;
  searchTerm: string;
  onSearchChange: (v: string) => void;
  filterStatus: number | null;
  onFilterStatusChange: (v: number | null) => void;
  getStatusLabel: (status: number) => string;
  getStatusColor: (status: number) => string;
  getApprovalLabel: (status?: number) => string;
  onRefresh: () => void;
  onDelete: (id: number) => void;
  onPost: (id: number) => void;
  onPay: (id: number, paymentDate: string, clearingDate: string | null) => void;
  onCancel: (id: number, reason: string) => void;
  onApprove: (id: number) => void;
}

export function IssuedChecksTable({
  language,
  checks,
  loading,
  deleting,
  searchTerm,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  getStatusLabel,
  getStatusColor,
  getApprovalLabel,
  onRefresh,
  onDelete,
  onPost,
  onPay,
  onCancel,
  onApprove,
}: IssuedChecksTableProps) {
  const isRTL = language === 'ar';

  const handlePayClick = (checkID: number) => {
    const paymentDate = window.prompt(
      isRTL ? 'تاريخ السداد (YYYY-MM-DD):' : 'Payment Date (YYYY-MM-DD):'
    );
    if (!paymentDate) return;
    onPay(checkID, paymentDate, null);
  };

  const handleCancelClick = (checkID: number) => {
    const reason = window.prompt(isRTL ? 'سبب الإلغاء:' : 'Cancellation reason:');
    if (!reason) return;
    onCancel(checkID, reason);
  };

  return (
    <>
      <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex flex-wrap items-center gap-3">
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-slate-700 rounded hover:bg-gray-200 dark:hover:bg-slate-600 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {isRTL ? 'تحديث' : 'Refresh'}
        </button>
        <div className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={isRTL ? 'بحث...' : 'Search...'}
              className={`w-full ${isRTL ? 'pr-4 pl-10' : 'pl-10 pr-4'} py-2 border border-gray-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-gray-900 dark:text-white`}
            />
          </div>
        </div>
        <select
          value={filterStatus ?? ''}
          onChange={(e) => onFilterStatusChange(e.target.value ? parseInt(e.target.value, 10) : null)}
          className="px-4 py-2 border border-gray-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
        >
          <option value="">{isRTL ? 'جميع الحالات' : 'All Statuses'}</option>
          <option value="1">{isRTL ? 'صادر' : 'Issued'}</option>
          <option value="2">{isRTL ? 'مسدد' : 'Paid'}</option>
          <option value="3">{isRTL ? 'ملغي' : 'Cancelled'}</option>
          <option value="4">{isRTL ? 'مرتجع' : 'Bounced'}</option>
        </select>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'رقم الشيك' : 'Check #'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'التاريخ' : 'Date'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'المستفيد' : 'Payee'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'المبلغ' : 'Amount'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'البنك' : 'Bank'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'الحالة' : 'Status'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'الاعتماد' : 'Approval'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'مرحل' : 'Posted'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">
                  {isRTL ? 'الإجراءات' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {checks.map((check) => {
                const rowClass =
                  check.status === 2
                    ? 'bg-green-50 dark:bg-green-900/10'
                    : check.status === 3 || check.status === 4
                      ? 'bg-red-50 dark:bg-red-900/10'
                      : 'hover:bg-gray-50 dark:hover:bg-slate-800';
                const bankName =
                  check.checkBook?.bankAccount?.bank?.bankName ?? '-';
                return (
                  <tr key={check.checkID} className={rowClass}>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {check.checkNumber}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-300">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {check.checkDate
                          ? new Date(check.checkDate).toLocaleDateString()
                          : '-'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-300">
                      {check.payeeName ?? '-'}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        {(check.amount ?? 0).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-300">
                      {bankName}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(check.status)}`}
                      >
                        {check.status === 1 && <FileText className="w-3 h-3" />}
                        {check.status === 2 && (
                          <CheckCircle className="w-3 h-3" />
                        )}
                        {check.status === 3 && <XCircle className="w-3 h-3" />}
                        {getStatusLabel(check.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-300">
                      {getApprovalLabel(check.approvalStatus)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          check.isPosted
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            : 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {check.isPosted
                          ? isRTL
                            ? 'نعم'
                            : 'Yes'
                          : isRTL
                            ? 'لا'
                            : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        {check.status === 1 && !check.isPosted && (
                          <>
                            <button
                              onClick={() => onApprove(check.checkID)}
                              className="p-1 hover:bg-green-100 dark:hover:bg-green-900/30 rounded transition-colors"
                              title={isRTL ? 'اعتماد' : 'Approve'}
                            >
                              <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                            </button>
                            <button
                              onClick={() => onPost(check.checkID)}
                              className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded transition-colors"
                              title={isRTL ? 'ترحيل' : 'Post'}
                            >
                              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </button>
                            <button
                              onClick={() => handlePayClick(check.checkID)}
                              className="p-1 hover:bg-green-100 dark:hover:bg-green-900/30 rounded transition-colors"
                              title={isRTL ? 'سداد' : 'Pay'}
                            >
                              <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
                            </button>
                            <button
                              onClick={() => handleCancelClick(check.checkID)}
                              className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
                              title={isRTL ? 'إلغاء' : 'Cancel'}
                            >
                              <Ban className="w-4 h-4 text-red-600 dark:text-red-400" />
                            </button>
                          </>
                        )}
                        {check.status === 1 && !check.isPosted && (
                          <PermissionGate moduleKey="issued-checks" permissionKey={PERMISSIONS.DELETE}>
                            <button
                              onClick={() => onDelete(check.checkID)}
                              disabled={deleting === check.checkID}
                              className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors disabled:opacity-50"
                              title={isRTL ? 'حذف' : 'Delete'}
                            >
                              <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                            </button>
                          </PermissionGate>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
