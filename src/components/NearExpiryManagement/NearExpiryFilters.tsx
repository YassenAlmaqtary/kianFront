import React from 'react';
import { Filter, Package, Search, ChevronDown } from 'lucide-react';
import type { ItemLookup } from '../../types/nearExpiry';
import { form, button } from '../ui/theme';

interface NearExpiryFiltersProps {
  language: 'ar' | 'en';
  selectedItemId: number | null;
  onSelectedItemChange: (v: number | null) => void;
  searchByBarcode: boolean;
  onSearchByBarcodeChange: (v: boolean) => void;
  searchAll: boolean;
  onSearchAllChange: (v: boolean) => void;
  items: ItemLookup[];
  loading: boolean;
  onShow: () => void;
}

export function NearExpiryFilters({
  language,
  selectedItemId,
  onSelectedItemChange,
  searchByBarcode,
  onSearchByBarcodeChange,
  searchAll,
  onSearchAllChange,
  items,
  loading,
  onShow,
}: NearExpiryFiltersProps) {
  const isRTL = language === 'ar';

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6 md:p-8 transition-all">
      <div className={`flex items-center gap-3 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-400">
          <Filter className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-slate-200">
          {isRTL ? 'خيارات البحث والعرض' : 'Search and Display Options'}
        </h2>
      </div>

      <div className="space-y-6">
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
          <div className="space-y-2 lg:col-span-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Package className="w-4 h-4 text-slate-400" />
              {isRTL ? 'بحث عن صنف محدد' : 'Search for a specific item'}
            </label>
            <div className="relative">
              <select
                className={form.select}
                value={selectedItemId ?? ''}
                onChange={(e) => onSelectedItemChange(e.target.value ? Number(e.target.value) : null)}
                disabled={searchAll}
              >
                <option value="">{isRTL ? '- اختر صنف -' : '- Select item -'}</option>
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

          <div className="flex flex-col justify-center gap-4">
            <label className={`flex items-center gap-2 cursor-pointer w-fit ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="checkbox"
                checked={searchByBarcode}
                onChange={(e) => onSearchByBarcodeChange(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500 bg-white dark:bg-slate-800"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isRTL ? 'بحث عن طريق الباركود' : 'Search by barcode'}
              </span>
            </label>
            <label className={`flex items-center gap-2 cursor-pointer w-fit ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="checkbox"
                checked={searchAll}
                onChange={(e) => onSearchAllChange(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500 bg-white dark:bg-slate-800"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isRTL ? 'بحث عن الجميع' : 'Search all'}
              </span>
            </label>
          </div>
        </div>

        <div className={`flex ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button
            type="button"
            onClick={onShow}
            disabled={loading}
            className={`${button.primary} gap-2 min-w-[140px]`}
          >
            <Search className="w-5 h-5" />
            {isRTL ? 'عرض' : 'Show'}
          </button>
        </div>
      </div>
    </div>
  );
}
