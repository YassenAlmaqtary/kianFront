import React from 'react';
import { Filter, Building2, Calendar, Search, RefreshCw, ChevronDown, ArrowRight, ArrowLeft } from 'lucide-react';
import type { Branch } from '../../types/branches';

interface TrialBalanceReportFiltersProps {
  language: 'ar' | 'en';
  fromDate: string;
  onFromDateChange: (v: string) => void;
  toDate: string;
  onToDateChange: (v: string) => void;
  selectedBranch: number | null;
  onSelectedBranchChange: (v: number | null) => void;
  hideZero: boolean;
  onHideZeroChange: (v: boolean) => void;
  movementOnly: boolean;
  onMovementOnlyChange: (v: boolean) => void;
  branches: Branch[];
  loading: boolean;
  onSearch: () => void;
}

export function TrialBalanceReportFilters({
  language,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  selectedBranch,
  onSelectedBranchChange,
  hideZero,
  onHideZeroChange,
  movementOnly,
  onMovementOnlyChange,
  branches,
  loading,
  onSearch,
}: TrialBalanceReportFiltersProps) {
  const isRTL = language === 'ar';
  return (
    <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-lg border border-slate-100 dark:border-slate-700 p-6 md:p-8 transition-all duration-300 hover:shadow-xl">
      <div className={`flex items-center gap-3 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-600 dark:text-green-400">
          <Filter className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-slate-100">{isRTL ? 'خيارات التقرير' : 'Report Options'}</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            {isRTL ? 'الفرع' : 'Branch'}
          </label>
          <div className="relative group">
            <select
              className="w-full appearance-none bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all font-medium cursor-pointer"
              value={selectedBranch ?? ''}
              onChange={(e) => onSelectedBranchChange(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">{isRTL ? 'كل الفروع' : 'All Branches'}</option>
              {branches.map((b) => (
                <option key={b.branchId} value={b.branchId}>{b.branchName}</option>
              ))}
            </select>
            <ChevronDown className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-green-500 transition-colors`} />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            {isRTL ? 'من تاريخ' : 'From Date'}
          </label>
          <input
            type="date"
            className="w-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all font-medium"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            {isRTL ? 'إلى تاريخ' : 'To Date'}
          </label>
          <input
            type="date"
            className="w-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all font-medium"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <label className={`flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}>
          <input
            type="checkbox"
            checked={hideZero}
            onChange={(e) => onHideZeroChange(e.target.checked)}
            className="w-5 h-5 rounded border-slate-300 text-green-600 focus:ring-green-500"
          />
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{isRTL ? 'إخفاء الحسابات الصفرية' : 'Hide Zero Balances'}</span>
        </label>
        <label className={`flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}>
          <input
            type="checkbox"
            checked={movementOnly}
            onChange={(e) => onMovementOnlyChange(e.target.checked)}
            className="w-5 h-5 rounded border-slate-300 text-green-600 focus:ring-green-500"
          />
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{isRTL ? 'الحسابات ذات الحركة فقط' : 'Accounts with Movement Only'}</span>
        </label>
      </div>
      <div className={`mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 flex ${isRTL ? 'justify-start' : 'justify-end'}`}>
        <button
          onClick={onSearch}
          disabled={loading}
          className={`relative overflow-hidden group flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-white shadow-lg transition-all duration-300 ${isRTL ? 'flex-row-reverse' : ''} ${loading ? 'bg-green-400 cursor-not-allowed shadow-green-200' : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 hover:scale-[1.02] shadow-green-200 hover:shadow-green-300'}`}
        >
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          <span className="relative">{isRTL ? 'عرض التقرير' : 'View Report'}</span>
          {!loading && (isRTL ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />)}
        </button>
      </div>
    </div>
  );
}
