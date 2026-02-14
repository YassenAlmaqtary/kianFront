import React from 'react';
import { Filter, Warehouse, Search, ChevronDown, Printer, FileSpreadsheet } from 'lucide-react';
import type { StoreLookup } from '../../types/inventoryCount';
import { form, button } from '../ui/theme';

interface InventoryCountFiltersProps {
  language: 'ar' | 'en';
  displayByWarehouse: boolean;
  onDisplayByWarehouseChange: (v: boolean) => void;
  selectedStoreId: number | null;
  onSelectedStoreChange: (v: number | null) => void;
  stores: StoreLookup[];
  loading: boolean;
  onShow: () => void;
  onPrint: () => void;
  onExportExcel: () => void;
}

export function InventoryCountFilters({
  language,
  displayByWarehouse,
  onDisplayByWarehouseChange,
  selectedStoreId,
  onSelectedStoreChange,
  stores,
  loading,
  onShow,
  onPrint,
  onExportExcel,
}: InventoryCountFiltersProps) {
  const isRTL = language === 'ar';

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6 md:p-8 transition-all">
      <div className={`flex items-center gap-3 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-400">
          <Filter className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-slate-200">
          {isRTL ? 'خيارات العرض' : 'Display Options'}
        </h2>
      </div>

      <div className={`flex flex-col lg:flex-row gap-6 ${isRTL ? 'lg:flex-row-reverse' : ''}`}>
        <div className="flex-1 space-y-4">
          <div className={`flex flex-wrap items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <label className={`flex items-center gap-2 cursor-pointer w-fit ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="checkbox"
                checked={displayByWarehouse}
                onChange={(e) => onDisplayByWarehouseChange(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500 bg-white dark:bg-slate-800"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isRTL ? 'عرض بأسم المخزن' : 'Display by warehouse name'}
              </span>
            </label>

            <div className="flex-1 min-w-[200px] max-w-md">
              <div className="relative">
                <select
                  className={form.select}
                  value={selectedStoreId ?? ''}
                  onChange={(e) => onSelectedStoreChange(e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">{isRTL ? '- جميع المخازن -' : '- All stores -'}</option>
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

            <button
              type="button"
              onClick={onShow}
              disabled={loading}
              className={`${button.primary} gap-2 min-w-[120px]`}
            >
              <Search className="w-5 h-5" />
              {isRTL ? 'عرض' : 'Display'}
            </button>
          </div>
        </div>

        <div className={`flex flex-wrap items-center gap-3 lg:flex-shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button type="button" onClick={onPrint} className={`${button.secondary} gap-2`}>
            <Printer className="w-5 h-5" />
            {isRTL ? 'طباعة الأصناف للجرد' : 'Print items for inventory'}
          </button>
          <button type="button" onClick={onExportExcel} className={`${button.secondary} gap-2`}>
            <FileSpreadsheet className="w-5 h-5" />
            {isRTL ? 'التصدير إلى أكسل' : 'Export to Excel'}
          </button>
        </div>
      </div>
    </div>
  );
}
