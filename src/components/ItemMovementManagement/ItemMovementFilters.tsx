import React from 'react';
import { Filter, Calendar, Package, Search, ChevronDown } from 'lucide-react';
import type { ItemLookup } from '../../types/itemMovement';
import { form, button } from '../ui/theme';

interface ItemMovementFiltersProps {
  language: 'ar' | 'en';
  fromDate: string;
  onFromDateChange: (v: string) => void;
  toDate: string;
  onToDateChange: (v: string) => void;
  selectedItemId: number | null;
  onSelectedItemChange: (v: number | null) => void;
  items: ItemLookup[];
  loading: boolean;
  onSearch: () => void;
}

export function ItemMovementFilters({
  language,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  selectedItemId,
  onSelectedItemChange,
  items,
  loading,
  onSearch,
}: ItemMovementFiltersProps) {
  const isRTL = language === 'ar';

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6 transition-all">
      <div className={`flex items-center gap-3 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-lg text-rose-600 dark:text-rose-400">
          <Filter className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-slate-200">
          {isRTL ? 'حدد الفترة والصنف' : 'Set Period and Item'}
        </h2>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            {isRTL ? 'من تاريخ' : 'From Date'}
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
            className={form.input}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            {isRTL ? 'إلى تاريخ' : 'To Date'}
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
            className={form.input}
          />
        </div>
        <div className="space-y-2 lg:col-span-2">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Package className="w-4 h-4 text-slate-400" />
            {isRTL ? 'اختر صنف' : 'Select Item'}
          </label>
          <div className="relative group">
            <select
              className={form.select}
              value={selectedItemId ?? ''}
              onChange={(e) => onSelectedItemChange(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">{isRTL ? '- جميع الأصناف -' : '- All Items -'}</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {isRTL ? item.nameAr : item.nameEn}
                </option>
              ))}
            </select>
            <ChevronDown
              className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none`}
            />
          </div>
        </div>
      </div>

      <div className={`mt-6 flex ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button
          type="button"
          onClick={onSearch}
          disabled={loading}
          className={`${button.primary} gap-2`}
        >
          <Search className="w-5 h-5" />
          {isRTL ? 'بحث' : 'Search'}
        </button>
      </div>
    </div>
  );
}
