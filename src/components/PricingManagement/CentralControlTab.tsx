import { Search, Percent, FileSpreadsheet, Check, Loader2 } from 'lucide-react';
import type { PriceListItem } from '../../types/pricing';
import type { PriceList } from '../../types/pricing';
import { form, button, searchInput } from '../ui/theme';

export interface BranchOption {
  id: number;
  branchId: number;
  branchName: string;
}

interface CentralControlTabProps {
  language: 'ar' | 'en';
  priceLists: PriceList[];
  selectedListId: number | null;
  onSelectedListChange: (id: number | null) => void;
  branches: BranchOption[];
  selectedBranchId: number | null;
  onSelectedBranchChange: (id: number | null) => void;
  searchText: string;
  onSearchChange: (v: string) => void;
  percentValue: number;
  onPercentValueChange: (v: number) => void;
  /** تطبيق نسبة زيادة على جميع الأصناف */
  onApplyPercentIncrease: () => void;
  /** تطبيق نسبة نقص على جميع الأصناف */
  onApplyPercentDecrease: () => void;
  onExportExcel: () => void;
  items: PriceListItem[];
  onNewPriceChange: (index: number, value: number, rowKey?: string) => void;
  onStartDateChange: (index: number, value: string, rowKey?: string) => void;
  onEndDateChange: (index: number, value: string, rowKey?: string) => void;
  onSave: () => void;
  saving: boolean;
  loading?: boolean;
}

export function CentralControlTab({
  language,
  priceLists,
  selectedListId,
  onSelectedListChange,
  branches,
  selectedBranchId,
  onSelectedBranchChange,
  searchText,
  onSearchChange,
  percentValue,
  onPercentValueChange,
  onApplyPercentIncrease,
  onApplyPercentDecrease,
  onExportExcel,
  items,
  onNewPriceChange,
  onStartDateChange,
  onEndDateChange,
  onSave,
  saving,
  loading = false,
}: CentralControlTabProps) {
  const isRTL = language === 'ar';

  const listLabel = priceLists.find((l) => l.id === selectedListId)
    ? (isRTL ? priceLists.find((l) => l.id === selectedListId)!.nameAr : priceLists.find((l) => l.id === selectedListId)!.nameEn)
    : (isRTL ? 'قائمة أسعار التجزئة' : 'Retail Price List');

  const headers = isRTL
    ? ['الصنف', 'الوحدة', 'التكلفة', 'السعر الحالي', 'السعر الجديد', 'الربح', 'هامش الربح %', 'تاريخ البداية', 'تاريخ النهاية']
    : ['Item', 'Unit', 'Cost', 'Current Price', 'New Price', 'Profit', 'Margin %', 'Start Date', 'End Date'];

  return (
    <div className={`flex flex-col gap-2 ${isRTL ? 'text-right' : 'text-left'}`}>
      {/* شريط الفلاتر مضغوط — مسافة صغيرة فقط بينه وبين الجدول */}
      <div className={`flex flex-wrap items-center gap-2 py-2 px-3 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <h3 className="text-sm font-bold text-gray-800 dark:text-slate-200 shrink-0 me-2">
          {isRTL ? 'التحكم المركزي' : 'Central Control'} — {listLabel}
        </h3>
        <select
          className={form.select + ' w-40 shrink-0 py-1.5 text-sm'}
          value={selectedListId ?? ''}
          onChange={(e) => onSelectedListChange(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">{isRTL ? '- القائمة -' : '- List -'}</option>
          {priceLists.map((l) => (
            <option key={l.id} value={l.id}>
              {isRTL ? l.nameAr : l.nameEn}
            </option>
          ))}
        </select>
        <select
          className={form.select + ' w-40 shrink-0 py-1.5 text-sm'}
          value={selectedBranchId ?? ''}
          onChange={(e) => onSelectedBranchChange(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">{isRTL ? '- الفرع -' : '- Branch -'}</option>
          {branches.map((b) => (
            <option key={b.id} value={b.branchId}>
              {b.branchName}
            </option>
          ))}
        </select>
        <div className="relative w-36 shrink-0">
          <Search className={`absolute ${isRTL ? 'right-2' : 'left-2'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
          <input
            type="text"
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={isRTL ? 'بحث' : 'Search'}
            className={searchInput(isRTL) + ' py-1.5 text-sm'}
          />
        </div>
        <div className={`flex items-center gap-1.5 shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <input
            type="number"
            min={0}
            value={percentValue || ''}
            onChange={(e) => onPercentValueChange(Number(e.target.value) || 0)}
            className={form.input + ' w-14 text-center py-1.5 text-sm'}
          />
          <span className="text-sm text-gray-500">%</span>
          <button type="button" onClick={onApplyPercentIncrease} className={`${button.secondary} gap-1 text-xs py-1.5 px-2 text-green-700 dark:text-green-300 border-green-300 dark:border-green-600`} title={isRTL ? 'زيادة على الجميع' : 'Increase all'}>
            <Percent className="w-4 h-4" />
            {isRTL ? 'زيادة' : '+'}
          </button>
          <button type="button" onClick={onApplyPercentDecrease} className={`${button.secondary} gap-1 text-xs py-1.5 px-2 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-600`} title={isRTL ? 'نقص على الجميع' : 'Decrease all'}>
            <Percent className="w-4 h-4" />
            {isRTL ? 'نقص' : '−'}
          </button>
        </div>
        <button type="button" onClick={onExportExcel} className={`${button.secondary} gap-1.5 text-sm py-1.5 shrink-0`}>
          <FileSpreadsheet className="w-4 h-4" />
          {isRTL ? 'Excel' : 'Excel'}
        </button>
      </div>

      {/* الجدول ملاصق للفلاتر — ارتفاع محدود وتمرير داخلي فقط */}
      <div className={`overflow-auto rounded-xl border border-gray-200 dark:border-slate-700 ${isRTL ? 'text-right' : ''}`} style={{ maxHeight: 'min(58vh, 480px)' }}>
        <div className="overflow-x-auto">
        <table className="w-full" dir={isRTL ? 'rtl' : 'ltr'}>
          <thead>
            <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
              {headers.map((h) => (
                <th key={h} className={`px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap ${isRTL ? 'text-right' : 'text-left'}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-6 py-12 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-rose-500" />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  {isRTL ? 'لا توجد أصناف' : 'No items'}
                </td>
              </tr>
            ) : (
              items.map((row, idx) => {
                const rowKey = `${row.itemId}-${row.uomId ?? 'n'}`;
                return (
                  <tr key={rowKey} className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50">
                    <td className={`px-4 py-3 font-medium text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>{row.itemName}</td>
                    <td className={`px-4 py-3 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{row.unit}</td>
                    <td className={`px-4 py-3 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{row.cost.toFixed(2)}</td>
                    <td className={`px-4 py-3 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{row.currentPrice.toFixed(2)}</td>
                    <td className={`px-4 py-3 ${isRTL ? 'text-right' : 'text-left'}`}>
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={row.newPrice}
                        onChange={(e) => onNewPriceChange(idx, Number(e.target.value) || 0, rowKey)}
                        className={form.input + ' w-24 py-1.5 text-center'}
                      />
                    </td>
                    <td className={`px-4 py-3 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{row.profit.toFixed(2)}</td>
                    <td className={`px-4 py-3 text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>{row.profitMarginPercent.toFixed(2)}</td>
                    <td className={`px-4 py-3 ${isRTL ? 'text-right' : 'text-left'}`}>
                      <input
                        type="date"
                        value={row.startDate && row.startDate.length >= 10 ? row.startDate.slice(0, 10) : ''}
                        onChange={(e) => onStartDateChange(idx, e.target.value, rowKey)}
                        className={form.input + ' w-36 py-1.5 text-center min-w-[8rem]'}
                      />
                    </td>
                    <td className={`px-4 py-3 ${isRTL ? 'text-right' : 'text-left'}`}>
                      <input
                        type="date"
                        value={row.endDate && row.endDate.length >= 10 ? row.endDate.slice(0, 10) : ''}
                        onChange={(e) => onEndDateChange(idx, e.target.value, rowKey)}
                        className={form.input + ' w-36 py-1.5 text-center min-w-[8rem]'}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      <div className={`flex pt-2 ${isRTL ? 'flex-row-reverse justify-start' : ''}`}>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-60"
        >
          <Check className="w-5 h-5" />
          {isRTL ? 'حفظ التغييرات' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
