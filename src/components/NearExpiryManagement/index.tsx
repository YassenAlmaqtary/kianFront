import React, { useState, useCallback, useMemo } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import type { NearExpiryItem, ItemLookup } from '../../types/nearExpiry';
import { NearExpiryHeader } from './NearExpiryHeader';
import { NearExpiryFilters } from './NearExpiryFilters';
import { NearExpiryTable } from './NearExpiryTable';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard, button } from '../ui/theme';

/** قائمة أصناف ثابتة (ستُستبدل بجلب من API لاحقاً) */
const STATIC_ITEMS: ItemLookup[] = [
  { id: 1, nameAr: 'فوار سولبادين', nameEn: 'Solpadeine Effervescent' },
  { id: 2, nameAr: 'رضاعة اطفال', nameEn: 'Baby Bottle' },
  { id: 3, nameAr: 'صنف تجريبي', nameEn: 'Sample Item' },
];

interface NearExpiryManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function NearExpiryManagement({ language, isDarkMode, onClose }: NearExpiryManagementProps) {
  const isRTL = language === 'ar';
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [searchByBarcode, setSearchByBarcode] = useState(false);
  const [searchAll, setSearchAll] = useState(true);
  const [loading, setLoading] = useState(false);
  /** بيانات ثابتة (ستُستبدل بجلب من API لاحقاً) */
  const [records, setRecords] = useState<NearExpiryItem[]>([]);

  const handleShow = useCallback(() => {
    setLoading(true);
    // محاكاة طلب (لاحقاً: استدعاء API)
    setTimeout(() => {
      // بيانات تجريبية للعرض (صفان منتهيان كما في الصورة)
      setRecords([
        {
          itemNumber: '13',
          itemName: 'رضاعة اطفال',
          expiryDate: '26-01-2026',
          remainingDays: -14,
          availableQuantity: 3,
          storeName: 'كيان الرياض النخيل',
        },
        {
          itemNumber: '14',
          itemName: 'رضاعة اطفال',
          expiryDate: '26-01-2026',
          remainingDays: -14,
          availableQuantity: 3,
          storeName: 'كيان الرياض النخيل',
        },
      ]);
      setLoading(false);
    }, 400);
  }, []);

  const handleExportPdf = useCallback(() => {
    if (records.length === 0) {
      alert(isRTL ? 'لا توجد بيانات للتصدير' : 'No data to export');
    } else {
      alert(isRTL ? 'سيتم تفعيل التصدير إلى PDF عند ربط الـ API' : 'Export to PDF will be enabled when API is connected');
    }
  }, [records.length, isRTL]);

  const handleExportExcel = useCallback(() => {
    if (records.length === 0) {
      alert(isRTL ? 'لا توجد بيانات للتصدير' : 'No data to export');
    } else {
      alert(isRTL ? 'سيتم تفعيل التصدير إلى Excel عند ربط الـ API' : 'Export to Excel will be enabled when API is connected');
    }
  }, [records.length, isRTL]);

  const expiredCount = useMemo(() => records.filter((r) => r.remainingDays < 0).length, [records]);
  const nearExpiryCount = useMemo(() => records.filter((r) => r.remainingDays >= 0 && r.remainingDays <= 30).length, [records]);

  return (
    <div
      className={overlay}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div className={`${modalCard} ${managementMaxWidth} mx-auto`} onClick={(e) => e.stopPropagation()}>
        <NearExpiryHeader language={language} onClose={onClose} />

        <div className={`flex-1 overflow-y-auto ${contentPadding}`}>
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            <NearExpiryFilters
              language={language}
              selectedItemId={selectedItemId}
              onSelectedItemChange={setSelectedItemId}
              searchByBarcode={searchByBarcode}
              onSearchByBarcodeChange={setSearchByBarcode}
              searchAll={searchAll}
              onSearchAllChange={setSearchAll}
              items={STATIC_ITEMS}
              loading={loading}
              onShow={handleShow}
            />

            <div className={tableCard}>
              <NearExpiryTable records={records} language={language} loading={loading} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-gray-600 dark:text-slate-400">
              <div className={`flex flex-wrap items-center gap-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <span>
                  {isRTL ? 'عدد الأصناف المنتهية:' : 'Number of Expired Items:'}{' '}
                  <strong className="text-gray-900 dark:text-slate-200">{expiredCount}</strong>
                </span>
                <span>
                  {isRTL ? 'عدد الأصناف المقربة:' : 'Number of Near Expiry Items:'}{' '}
                  <strong className="text-gray-900 dark:text-slate-200">{nearExpiryCount}</strong>
                </span>
              </div>
              <div className={`flex flex-wrap items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <button type="button" onClick={handleExportPdf} className={`${button.secondary} gap-2`}>
                  <FileText className="w-5 h-5" />
                  {isRTL ? 'التصدير إلى PDF' : 'Export to PDF'}
                </button>
                <button type="button" onClick={handleExportExcel} className={`${button.secondary} gap-2`}>
                  <FileSpreadsheet className="w-5 h-5" />
                  {isRTL ? 'التصدير إلى أكسل' : 'Export to Excel'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
