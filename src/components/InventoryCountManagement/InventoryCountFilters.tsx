import React from 'react';
import { Filter, Search, ChevronDown, Printer, FileSpreadsheet, Plus, Edit2 } from 'lucide-react';
import type { StoreLookup, BranchLookup } from '../../types/inventoryCount';
import { form, button } from '../ui/theme';

interface InventoryCountFiltersProps {
  language: 'ar' | 'en';
  fromDate: string;
  toDate: string;
  onFromDateChange: (v: string) => void;
  onToDateChange: (v: string) => void;
  selectedBranchId: number | null;
  onSelectedBranchChange: (v: number | null) => void;
  selectedStoreId: number | null;
  onSelectedStoreChange: (v: number | null) => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  branches: BranchLookup[];
  stores: StoreLookup[];
  loading: boolean;
  onShow: () => void;
  onNewDocument: () => void;
  onEditSelected: () => void;
  hasSelection: boolean;
  onPrint: () => void;
  onExportExcel: () => void;
}

export function InventoryCountFilters({
  language,
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  selectedBranchId,
  onSelectedBranchChange,
  selectedStoreId,
  onSelectedStoreChange,
  statusFilter,
  onStatusFilterChange,
  branches,
  stores,
  loading,
  onShow,
  onNewDocument,
  onEditSelected,
  hasSelection,
  onPrint,
  onExportExcel,
}: InventoryCountFiltersProps) {
  const isRTL = language === 'ar';
  // نمط مدمج بدون تحديد ارتفاع ثابت حتى لا تُقصّ الحقول في بعض المتصفحات
  const compactInput = `${form.input} py-1.5 text-sm leading-tight`;
  const compactSelect = `${form.select} py-1.5 text-sm leading-tight`;
  const compactPrimaryButton = `${button.primary} px-2.5 py-1.5 text-[11px] sm:text-xs`;
  const compactSecondaryButton = `${button.secondary} px-2.5 py-1.5 text-[11px] sm:text-xs`;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-2 md:p-3 transition-all">
      <div className={`flex flex-col lg:flex-row gap-3 ${isRTL ? 'lg:flex-row-reverse' : ''}`}>
        <div className="flex-1">
          {/* الصف الأول: من / إلى تاريخ */}
          <div className={`flex flex-wrap items-end gap-2 mb-2 ${isRTL ? 'justify-end' : ''}`}>
            <div className="flex flex-col sm:flex-row gap-2 min-w-[260px]">
              <div className="flex-1 min-w-[120px]">
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-300 mb-1">
                  {isRTL ? 'من تاريخ' : 'From date'}
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => onFromDateChange(e.target.value)}
                  className={compactInput}
                />
              </div>
              <div className="flex-1 min-w-[120px]">
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-300 mb-1">
                  {isRTL ? 'إلى تاريخ' : 'To date'}
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => onToDateChange(e.target.value)}
                  className={compactInput}
                />
              </div>
            </div>
          </div>

          {/* الصف الثاني: الفرع، المستودع، الحالة، زر عرض مع أيقونة الفلتر */}
          <div className={`flex flex-wrap items-end gap-2 ${isRTL ? 'justify-end' : ''}`}>
            <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400">
              <Filter className="w-4 h-4" />
            </div>

            <div className="min-w-[160px]">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-300 mb-1">
                {isRTL ? 'الفرع' : 'Branch'}
              </label>
              <div className="relative">
                <select
                  className={compactSelect}
                  value={selectedBranchId ?? ''}
                  onChange={(e) => onSelectedBranchChange(e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">{isRTL ? '- اختر الفرع -' : '- Select branch -'}</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {isRTL ? b.nameAr : b.nameEn}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none`}
                />
              </div>
            </div>

            <div className="min-w-[180px]">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-300 mb-1">
                {isRTL ? 'المستودع' : 'Warehouse'}
              </label>
              <div className="relative">
                <select
                  className={compactSelect}
                  value={selectedStoreId ?? ''}
                  onChange={(e) => onSelectedStoreChange(e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">{isRTL ? '- اختر المستودع -' : '- Select warehouse -'}</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {isRTL ? s.nameAr : s.nameEn}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none`}
                />
              </div>
            </div>

            <div className="min-w-[150px]">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-300 mb-1">
                {isRTL ? 'الحالة' : 'Status'}
              </label>
              <select
                className={compactSelect}
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value)}
              >
                <option value="0">{isRTL ? 'كل الحالات' : 'All statuses'}</option>
                <option value="1">{isRTL ? 'مسودة - قابل للتعديل' : 'Draft (editable)'}</option>
                <option value="2">{isRTL ? 'معتمد - مٌقفل' : 'Approved - Locked'}</option>
                <option value="3">{isRTL ? 'ملغي' : 'Cancelled'}</option>
              </select>
            </div>

            <button
              type="button"
              onClick={onShow}
              disabled={loading}
              className={`${compactPrimaryButton} gap-2 min-w-[100px]`}
            >
              <Search className="w-4 h-4" />
              <span>{isRTL ? 'عرض' : 'Display'}</span>
            </button>
          </div>
        </div>

        <div
          className={`flex flex-wrap items-center gap-1.5 lg:flex-shrink-0 mx-2 ${
            isRTL ? 'flex-row-reverse justify-end' : 'flex-row justify-end'
          } max-w-full`}
        >
          <button
            type="button"
            onClick={onNewDocument}
            className={`${compactPrimaryButton} gap-1.5 whitespace-nowrap`}
          >
            <Plus className="w-4 h-4" />
            {isRTL ? 'مستند جرد جديد' : 'New count doc'}
          </button>
          <button type="button" onClick={onPrint} className={`${compactSecondaryButton} gap-1 whitespace-nowrap`}>
            <Printer className="w-4 h-4" />
            {isRTL ? 'طباعة الأصناف للجرد' : 'Print items for inventory'}
          </button>
          <button
            type="button"
            onClick={onExportExcel}
            className={`${compactSecondaryButton} gap-1 whitespace-nowrap`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            {isRTL ? 'التصدير إلى أكسل' : 'Export to Excel'}
          </button>
        </div>
      </div>
    </div>
  );
}
