import React, { useState, useCallback } from 'react';
import type { InventoryMatchItem } from '../../types/inventoryMatch';
import { InventoryMatchHeader } from './InventoryMatchHeader';
import { InventoryMatchToolbar } from './InventoryMatchToolbar';
import { InventoryMatchTable } from './InventoryMatchTable';
import { InventoryMatchFooter } from './InventoryMatchFooter';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard } from '../ui/theme';

/** بيانات تجريبية (ستُستبدل بجلب من API لاحقاً) */
const STATIC_ROWS: InventoryMatchItem[] = [
  { itemNumber: '1', itemName: 'فوار سولبادين', storeName: 'كيان الرياض النخيل', expiryDate: '01-01-2027', availableQuantity: 10, inventoriedQuantity: '' },
  { itemNumber: '13', itemName: 'رضاعة اطفال', storeName: 'كيان الرياض النخيل', expiryDate: '26-01-2026', availableQuantity: 3, inventoriedQuantity: '' },
  { itemNumber: '14', itemName: 'رضاعة اطفال', storeName: 'كيان الرياض النخيل', expiryDate: '26-01-2026', availableQuantity: 3, inventoriedQuantity: '' },
  { itemNumber: '15', itemName: 'فستان', storeName: 'كيان الرياض النخيل', expiryDate: '01-01-2027', availableQuantity: 30, inventoriedQuantity: '' },
  { itemNumber: '2', itemName: 'حليب الربيع', storeName: 'كيان الرياض النخيل', expiryDate: '15-03-2027', availableQuantity: 18, inventoriedQuantity: '' },
  { itemNumber: '3', itemName: 'امفيناك', storeName: 'كيان الرياض النخيل', expiryDate: '01-01-2028', availableQuantity: 40, inventoriedQuantity: '' },
  { itemNumber: '4', itemName: 'عصير راني', storeName: 'كيان الرياض النخيل', expiryDate: '06-01-2027', availableQuantity: 35, inventoriedQuantity: '' },
  { itemNumber: '5', itemName: 'عصير الهنا صغير', storeName: 'كيان الرياض النخيل', expiryDate: '01-03-2028', availableQuantity: 18, inventoriedQuantity: '' },
  { itemNumber: '6', itemName: 'عصير المراعي توت', storeName: 'كيان الرياض النخيل', expiryDate: '20-01-2026', availableQuantity: 33, inventoriedQuantity: '' },
  { itemNumber: '7', itemName: 'كينزا كولا', storeName: 'كيان الرياض النخيل', expiryDate: '01-06-2028', availableQuantity: 28, inventoriedQuantity: '' },
  { itemNumber: '8', itemName: 'شاحن وكالة', storeName: 'كيان الرياض النخيل', expiryDate: '01-01-2027', availableQuantity: 56, inventoriedQuantity: '' },
  { itemNumber: '9', itemName: 'سماعة التي', storeName: 'كيان الرياض النخيل', expiryDate: '26-01-2026', availableQuantity: 19, inventoriedQuantity: 19 },
];

const OPERATION_OPTIONS = [
  { id: 1, label: '1' },
  { id: 2, label: '2' },
  { id: 3, label: '3' },
];

interface InventoryMatchManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function InventoryMatchManagement({
  language,
  isDarkMode,
  onClose,
}: InventoryMatchManagementProps) {
  const isRTL = language === 'ar';
  const [operationNumber, setOperationNumber] = useState(1);
  const [items, setItems] = useState<InventoryMatchItem[]>(() => [...STATIC_ROWS]);
  const [responsible, setResponsible] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePreviousMatches = useCallback(() => {
    alert(isRTL ? 'سيتم فتح تفاصيل المطابقات السابقة عند ربط الـ API' : 'Previous matches details will open when API is connected');
  }, [isRTL]);

  const handleInventoriedQuantityChange = useCallback((index: number, value: number | '') => {
    setItems((prev) =>
      prev.map((row, i) => (i === index ? { ...row, inventoriedQuantity: value } : row))
    );
  }, []);

  const handleSave = useCallback(() => {
    setSaving(true);
    // محاكاة حفظ (لاحقاً: استدعاء API)
    setTimeout(() => {
      setSaving(false);
      alert(isRTL ? 'تم حفظ المطابقة بنجاح' : 'Match saved successfully');
    }, 600);
  }, [isRTL]);

  const handleExportExcel = useCallback(() => {
    if (items.length === 0) {
      alert(isRTL ? 'لا توجد بيانات للتصدير' : 'No data to export');
    } else {
      alert(isRTL ? 'سيتم تفعيل التصدير إلى Excel عند ربط الـ API' : 'Export to Excel will be enabled when API is connected');
    }
  }, [items.length, isRTL]);

  const handleExportPdf = useCallback(() => {
    if (items.length === 0) {
      alert(isRTL ? 'لا توجد بيانات للتصدير' : 'No data to export');
    } else {
      alert(isRTL ? 'سيتم تفعيل التصدير إلى PDF عند ربط الـ API' : 'Export to PDF will be enabled when API is connected');
    }
  }, [items.length, isRTL]);

  return (
    <div
      className={overlay}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div className={`${modalCard} ${managementMaxWidth} mx-auto`} onClick={(e) => e.stopPropagation()}>
        <InventoryMatchHeader
          language={language}
          onPreviousMatchesClick={handlePreviousMatches}
          onClose={onClose}
        />

        <div className={`flex-1 overflow-y-auto ${contentPadding}`}>
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            <InventoryMatchToolbar
              language={language}
              operationNumber={operationNumber}
              onOperationNumberChange={setOperationNumber}
              operationOptions={OPERATION_OPTIONS}
            />

            <div className={tableCard}>
              <InventoryMatchTable
                items={items}
                language={language}
                loading={loading}
                onInventoriedQuantityChange={handleInventoriedQuantityChange}
              />
            </div>

            <InventoryMatchFooter
              language={language}
              responsible={responsible}
              onResponsibleChange={setResponsible}
              note={note}
              onNoteChange={setNote}
              saving={saving}
              onSave={handleSave}
              onExportExcel={handleExportExcel}
              onExportPdf={handleExportPdf}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
