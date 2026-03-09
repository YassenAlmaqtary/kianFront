import React from 'react';
import {
  Search,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  LayoutGrid,
  Calendar,
  Landmark,
} from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { OpeningBalanceDto } from '../../types/openingBalances';

interface OpeningBalancesTableProps {
  language: 'ar' | 'en';
  balances: OpeningBalanceDto[];
  loading: boolean;
  searchTerm: string;
  onSearchChange: (v: string) => void;
  filterType: 'all' | 'draft' | 'posted';
  onFilterTypeChange: (v: 'all' | 'draft' | 'posted') => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onPost: (id: number) => void;
}

export function OpeningBalancesTable({
  language,
  balances,
  loading,
  searchTerm,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  onView,
  onEdit,
  onDelete,
  onPost,
}: OpeningBalancesTableProps) {
  const isRTL = language === 'ar';

  const getStatusBadge = (isPosted: boolean) => {
    if (isPosted) {
      return (
        <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-black px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-900/50 w-fit">
          <CheckCircle size={14} />
          {isRTL ? 'معتمد' : 'Posted'}
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-black px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 w-fit">
        <Edit size={14} />
        {isRTL ? 'مسودة' : 'Draft'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700/50 flex flex-wrap gap-4 items-center justify-between shadow-sm">
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700 w-full max-w-lg shadow-inner focus-within:ring-2 focus-within:ring-blue-500 transition-all">
          <Search className="text-slate-400" size={20} />
          <input
            type="text"
            placeholder={
              isRTL ? 'بحث برقم الرصيد، السنة، أو الفرع...' : 'Search by ID, year, or branch...'
            }
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full placeholder-slate-400 font-medium"
          />
        </div>
        <div className="flex gap-2 bg-slate-200/50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
          <button
            onClick={() => onFilterTypeChange('all')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
              filterType === 'all'
                ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-md'
                : 'text-slate-500 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
          >
            {isRTL ? 'الكل' : 'All'}
          </button>
          <button
            onClick={() => onFilterTypeChange('draft')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
              filterType === 'draft'
                ? 'bg-slate-500 text-white shadow-md'
                : 'text-slate-500 hover:text-slate-600'
            }`}
          >
            {isRTL ? 'مسودة' : 'Draft'}
          </button>
          <button
            onClick={() => onFilterTypeChange('posted')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
              filterType === 'posted'
                ? 'bg-emerald-500 text-white shadow-md'
                : 'text-slate-500 hover:text-emerald-500'
            }`}
          >
            {isRTL ? 'معتمد' : 'Posted'}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-20 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500/20 border-t-blue-500 mb-4" />
            <p className="text-slate-500 font-bold">
              {isRTL ? 'جاري التحميل...' : 'Loading balances...'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                    {isRTL ? 'رقم الرصيد' : 'ID'}
                  </th>
                  <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                    {isRTL ? 'التاريخ' : 'Date'}
                  </th>
                  <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                    {isRTL ? 'السنة المالية' : 'Fiscal Year'}
                  </th>
                  <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                    {isRTL ? 'الفرع' : 'Branch'}
                  </th>
                  <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                    {isRTL ? 'الحالة' : 'Status'}
                  </th>
                  <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                    {isRTL ? 'المستخدم' : 'User'}
                  </th>
                  <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                    {isRTL ? 'الإجراءات' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {balances.map((balance) => (
                  <tr
                    key={balance.openingId}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <span className="font-bold text-blue-600 dark:text-blue-400">
                        #{balance.openingId}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400" />
                        {balance.openingDate?.split('T')[0]}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full font-bold border border-blue-200 dark:border-blue-900/50 text-xs">
                        {balance.year ?? balance.fiscalYearId}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Landmark size={14} className="text-slate-400" />
                        {balance.branchName ?? '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(balance.isPosted)}</td>
                    <td className="px-6 py-4 uppercase">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-slate-800 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-xs border border-blue-200 dark:border-slate-700">
                          {(balance.createdByName ?? 'U')[0].toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                          {balance.createdByName ?? (isRTL ? 'غير معروف' : 'Unknown')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onView(balance.openingId)}
                          className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-blue-500 transition-all active:scale-90"
                          title={isRTL ? 'عرض التفاصيل' : 'View Details'}
                        >
                          <Eye size={20} />
                        </button>
                        {!balance.isPosted && (
                          <>
                            <PermissionGate moduleKey="opening-balances" permissionKey={PERMISSIONS.EDIT}>
                              <button
                                onClick={() => onEdit(balance.openingId)}
                                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-indigo-500 transition-all active:scale-90"
                                title={isRTL ? 'تعديل' : 'Edit'}
                              >
                                <Edit size={20} />
                              </button>
                            </PermissionGate>
                            <PermissionGate moduleKey="opening-balances" permissionKey={PERMISSIONS.DELETE}>
                              <button
                                onClick={() => onDelete(balance.openingId)}
                                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-rose-500 transition-all active:scale-90"
                                title={isRTL ? 'حذف' : 'Delete'}
                              >
                                <Trash2 size={20} />
                              </button>
                            </PermissionGate>
                            <PermissionGate moduleKey="opening-balances" permissionKey={PERMISSIONS.POST}>
                              <button
                                onClick={() => onPost(balance.openingId)}
                                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-emerald-600 transition-all active:scale-90"
                                title={isRTL ? 'اعتماد' : 'Post'}
                              >
                                <CheckCircle size={20} />
                              </button>
                            </PermissionGate>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {balances.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full mb-3">
                          <LayoutGrid size={40} className="text-slate-300 dark:text-slate-600" />
                        </div>
                        <p className="text-slate-500 font-bold text-lg">
                          {isRTL ? 'لا توجد أرصدة افتتاحية' : 'No opening balances found'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-2 pt-2 text-sm">
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-bold">
          <span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'}</span>
          <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400">
            {balances.length}
          </span>
        </div>
        <div className="text-slate-400 italic">
          {isRTL ? 'آخر تحديث: ' : 'Last updated: '} {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
