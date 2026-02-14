import React, { useState, useCallback } from 'react';
import type { ItemMovementRecord, ItemLookup } from '../../types/itemMovement';
import { ItemMovementHeader } from './ItemMovementHeader';
import { ItemMovementFilters } from './ItemMovementFilters';
import { ItemMovementTable } from './ItemMovementTable';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard } from '../ui/theme';
import { FileSpreadsheet } from 'lucide-react';
import { button } from '../ui/theme';

/** قائمة أصناف ثابتة للعرض (ستُستبدل بجلب من API لاحقاً) */
const STATIC_ITEMS: ItemLookup[] = [
  { id: 1, nameAr: 'فوار سولبادين', nameEn: 'Solpadeine Effervescent' },
  { id: 2, nameAr: 'صنف تجريبي 1', nameEn: 'Sample Item 1' },
  { id: 3, nameAr: 'صنف تجريبي 2', nameEn: 'Sample Item 2' },
];

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

interface ItemMovementManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function ItemMovementManagement({
  language,
  isDarkMode,
  onClose,
}: ItemMovementManagementProps) {
  const isRTL = language === 'ar';
  const today = formatDate(new Date());
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  /** بيانات ثابتة (ستُستبدل بجلب من API لاحقاً) */
  const [records, setRecords] = useState<ItemMovementRecord[]>([]);

  const handleSearch = useCallback(() => {
    setLoading(true);
    // محاكاة طلب (لاحقاً: استدعاء API)
    setTimeout(() => {
      setRecords([]);
      setLoading(false);
    }, 400);
  }, []);

  const handleExportExcel = useCallback(() => {
    // سيُربط بتصدير فعلي لاحقاً
    if (records.length === 0 && isRTL) {
      alert('لا توجد بيانات للتصدير');
    } else if (records.length === 0) {
      alert('No data to export');
    } else {
      alert(isRTL ? 'سيتم تفعيل التصدير إلى Excel عند ربط الـ API' : 'Export to Excel will be enabled when API is connected');
    }
  }, [records.length, isRTL]);

  return (
    <div
      className={overlay}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div
        className={`${modalCard} ${managementMaxWidth} mx-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <ItemMovementHeader language={language} onClose={onClose} />

        <div className={`flex-1 overflow-y-auto ${contentPadding}`}>
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            <ItemMovementFilters
              language={language}
              fromDate={fromDate}
              onFromDateChange={setFromDate}
              toDate={toDate}
              onToDateChange={setToDate}
              selectedItemId={selectedItemId}
              onSelectedItemChange={setSelectedItemId}
              items={STATIC_ITEMS}
              loading={loading}
              onSearch={handleSearch}
            />

            <div className={tableCard}>
              <ItemMovementTable records={records} language={language} loading={loading} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-gray-600 dark:text-slate-400">
              <span>
                {isRTL ? 'عدد السجلات:' : 'Number of Records:'} <strong>{records.length}</strong>
              </span>
              <button
                type="button"
                onClick={handleExportExcel}
                className={`${button.secondary} gap-2`}
              >
                <FileSpreadsheet className="w-5 h-5" />
                {isRTL ? 'التصدير إلى أكسل' : 'Export to Excel'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
