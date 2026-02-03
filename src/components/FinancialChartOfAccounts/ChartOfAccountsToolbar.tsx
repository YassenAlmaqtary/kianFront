import React from 'react';
import {
  Plus,
  Search,
  Save,
  Edit,
  Trash2,
  Printer,
  FileSpreadsheet,
  Loader2,
  ChevronFirst,
  ChevronLeft,
  ChevronRight,
  ChevronLast,
} from 'lucide-react';
import type { ChartAccountNode } from '../../types/chartOfAccounts';

interface ChartOfAccountsToolbarProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  onNew: () => void;
  onSave: () => void;
  onEdit: () => void;
  onDeleteClick: () => void;
  onPrint: () => void;
  onImportExcel: () => void;
  saving: boolean;
  isEditing: boolean;
  selectedAccount: ChartAccountNode | null;
  currentIndex: number;
  allAccountsCount: number;
  currentAccountInfo: ChartAccountNode | null;
  onNavigate: (direction: 'first' | 'prev' | 'next' | 'last') => void;
}

export function ChartOfAccountsToolbar({
  language,
  isDarkMode,
  searchTerm,
  onSearchTermChange,
  onNew,
  onSave,
  onEdit,
  onDeleteClick,
  onPrint,
  onImportExcel,
  saving,
  isEditing,
  selectedAccount,
  currentIndex,
  allAccountsCount,
  currentAccountInfo,
  onNavigate,
}: ChartOfAccountsToolbarProps) {
  const isRTL = language === 'ar';
  const btnBase = 'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors';
  const btnDisabled = isDarkMode
    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
    : 'bg-gray-300 text-gray-500 cursor-not-allowed';
  const navBtnDisabled = isDarkMode
    ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
    : 'bg-gray-200 text-gray-400 cursor-not-allowed';
  const navBtn = isDarkMode
    ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
    : 'bg-gray-200 hover:bg-gray-300 text-gray-700';

  return (
    <div
      className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border-b px-4 py-2 flex items-center gap-2 flex-wrap`}
    >
      <div className="flex items-center gap-2 flex-1">
        <div
          className={`relative flex-1 max-w-xs ${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg`}
        >
          <Search
            className={`absolute ${isRTL ? 'right' : 'left'}-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchTermChange(e.target.value)}
            placeholder={isRTL ? 'بحث...' : 'Search...'}
            className={`w-full ${isRTL ? 'pr-10' : 'pl-10'} py-2 ${isDarkMode ? 'bg-slate-700 text-white placeholder-slate-400' : 'bg-gray-100 text-gray-900 placeholder-gray-500'} rounded-lg border-0 focus:ring-2 focus:ring-blue-500`}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onNew}
          className={`${btnBase} ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-500 hover:bg-blue-600 text-white'}`}
          title={isRTL ? 'جديد (F3)' : 'New (F3)'}
        >
          <Plus className="w-4 h-4" />
          <span>{isRTL ? 'جديد' : 'New'}</span>
          <span className="text-xs opacity-75">F3</span>
        </button>

        <button
          onClick={onSave}
          disabled={!isEditing || saving}
          className={`${btnBase} ${isEditing && !saving ? (isDarkMode ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-500 hover:bg-green-600 text-white') : btnDisabled}`}
          title={isRTL ? 'حفظ (F5)' : 'Save (F5)'}
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{isRTL ? 'حفظ' : 'Save'}</span>
          <span className="text-xs opacity-75">F5</span>
        </button>

        <button
          onClick={onEdit}
          disabled={!selectedAccount || isEditing}
          className={`${btnBase} ${selectedAccount && !isEditing ? (isDarkMode ? 'bg-yellow-600 hover:bg-yellow-700 text-white' : 'bg-yellow-500 hover:bg-yellow-600 text-white') : btnDisabled}`}
          title={isRTL ? 'تعديل (F4)' : 'Edit (F4)'}
        >
          <Edit className="w-4 h-4" />
          <span>{isRTL ? 'تعديل' : 'Edit'}</span>
          <span className="text-xs opacity-75">F4</span>
        </button>

        <button
          onClick={onDeleteClick}
          disabled={!selectedAccount || isEditing}
          className={`${btnBase} ${selectedAccount && !isEditing ? (isDarkMode ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-500 hover:bg-red-600 text-white') : btnDisabled}`}
          title={isRTL ? 'حذف' : 'Delete'}
        >
          <Trash2 className="w-4 h-4" />
          <span>{isRTL ? 'حذف' : 'Delete'}</span>
        </button>

        <button
          onClick={onPrint}
          className={`${btnBase} ${isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
          title={isRTL ? 'طباعة' : 'Print'}
        >
          <Printer className="w-4 h-4" />
          <span>{isRTL ? 'طباعة' : 'Print'}</span>
        </button>

        <button
          onClick={onImportExcel}
          className={`${btnBase} ${isDarkMode ? 'bg-green-700 hover:bg-green-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
          title={isRTL ? 'استيراد من Excel' : 'Import from Excel'}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span className="hidden sm:inline">
            {isRTL ? 'استيراد من اكسل' : 'Import Excel'}
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2 border-l pl-4 ml-4">
        <button
          onClick={() => onNavigate('first')}
          disabled={currentIndex === 0}
          className={`p-2 rounded-lg transition-colors ${currentIndex === 0 ? navBtnDisabled : navBtn}`}
        >
          <ChevronFirst className="w-4 h-4" />
        </button>
        <button
          onClick={() => onNavigate('prev')}
          disabled={currentIndex === 0}
          className={`p-2 rounded-lg transition-colors ${currentIndex === 0 ? navBtnDisabled : navBtn}`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span
          className={`text-sm px-3 ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}
        >
          {isRTL
            ? `هذا الحساب يحوي ${currentAccountInfo?.childCount ?? 0} حساب`
            : `This account contains ${currentAccountInfo?.childCount ?? 0} accounts`}
        </span>
        <button
          onClick={() => onNavigate('next')}
          disabled={currentIndex >= allAccountsCount - 1}
          className={`p-2 rounded-lg transition-colors ${currentIndex >= allAccountsCount - 1 ? navBtnDisabled : navBtn}`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => onNavigate('last')}
          disabled={currentIndex >= allAccountsCount - 1}
          className={`p-2 rounded-lg transition-colors ${currentIndex >= allAccountsCount - 1 ? navBtnDisabled : navBtn}`}
        >
          <ChevronLast className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
