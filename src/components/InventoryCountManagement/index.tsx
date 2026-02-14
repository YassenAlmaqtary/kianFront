import React, { useState, useCallback } from 'react';
import type { InventoryCountItem, StoreLookup } from '../../types/inventoryCount';
import { InventoryCountHeader } from './InventoryCountHeader';
import { InventoryCountFilters } from './InventoryCountFilters';
import { InventoryCountTable } from './InventoryCountTable';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard } from '../ui/theme';

/** مخازن ثابتة (ستُستبدل بجلب من API لاحقاً) */
const STATIC_STORES: StoreLookup[] = [
  { id: 1, nameAr: 'كيان الرياض النخيل', nameEn: 'Kian Riyadh Al Nakhil' },
  { id: 2, nameAr: 'مخزن الفرع الثاني', nameEn: 'Branch 2 Store' },
];

/** بيانات تجريبية للأصناف (ستُستبدل بجلب من API المنتجات/المخزون لاحقاً) */
const STATIC_ITEMS: InventoryCountItem[] = [
  { itemNumber: '1', itemName: 'فوار سولبادين', storeName: 'كيان الرياض النخيل', currentQuantity: 10, expiryDate: '01-01-2027' },
  { itemNumber: '13', itemName: 'رضاعة اطفال', storeName: 'كيان الرياض النخيل', currentQuantity: 3, expiryDate: '26-01-2026' },
  { itemNumber: '14', itemName: 'رضاعة اطفال', storeName: 'كيان الرياض النخيل', currentQuantity: 3, expiryDate: '26-01-2026' },
  { itemNumber: '15', itemName: 'فستان', storeName: 'كيان الرياض النخيل', currentQuantity: 30, expiryDate: '01-01-2027' },
  { itemNumber: '2', itemName: 'حليب الربيع', storeName: 'كيان الرياض النخيل', currentQuantity: 18, expiryDate: '15-03-2027' },
  { itemNumber: '3', itemName: 'امفيناك', storeName: 'كيان الرياض النخيل', currentQuantity: 40, expiryDate: '01-01-2028' },
  { itemNumber: '4', itemName: 'عصير راني', storeName: 'كيان الرياض النخيل', currentQuantity: 35, expiryDate: '06-01-2027' },
  { itemNumber: '5', itemName: 'عصير الهنا صغير', storeName: 'كيان الرياض النخيل', currentQuantity: 18, expiryDate: '01-03-2028' },
  { itemNumber: '6', itemName: 'عصير المراعي توت', storeName: 'كيان الرياض النخيل', currentQuantity: 33, expiryDate: '20-01-2026' },
  { itemNumber: '7', itemName: 'كينزا كولا', storeName: 'كيان الرياض النخيل', currentQuantity: 28, expiryDate: '01-06-2028' },
  { itemNumber: '8', itemName: 'شاحن وكالة', storeName: 'كيان الرياض النخيل', currentQuantity: 56, expiryDate: '20-01-2026' },
  { itemNumber: '9', itemName: 'سماعة التي', storeName: 'كيان الرياض النخيل', currentQuantity: 19, expiryDate: '20-01-2026' },
];

interface InventoryCountManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function InventoryCountManagement({
  language,
  isDarkMode,
  onClose,
}: InventoryCountManagementProps) {
  const isRTL = language === 'ar';
  const [displayByWarehouse, setDisplayByWarehouse] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<InventoryCountItem[]>([]);

  const handleShow = useCallback(() => {
    setLoading(true);
    // محاكاة جلب من API (لاحقاً: استدعاء API المنتجات/المخزون)
    setTimeout(() => {
      let list = [...STATIC_ITEMS];
      if (selectedStoreId != null) {
        const store = STATIC_STORES.find((s) => s.id === selectedStoreId);
        if (store) {
          list = list.filter((i) => i.storeName === (isRTL ? store.nameAr : store.nameEn));
        }
      }
      if (displayByWarehouse) {
        list = [...list].sort((a, b) => a.storeName.localeCompare(b.storeName));
      }
      setItems(list);
      setLoading(false);
    }, 400);
  }, [selectedStoreId, displayByWarehouse, isRTL]);

  const handlePrint = useCallback(() => {
    if (items.length === 0) {
      alert(isRTL ? 'لا توجد بيانات للطباعة. اضغط "عرض" أولاً.' : 'No data to print. Click "Display" first.');
    } else {
      window.print();
    }
  }, [items.length, isRTL]);

  const handleExportExcel = useCallback(() => {
    if (items.length === 0) {
      alert(isRTL ? 'لا توجد بيانات للتصدير. اضغط "عرض" أولاً.' : 'No data to export. Click "Display" first.');
    } else {
      alert(isRTL ? 'سيتم تفعيل التصدير إلى Excel عند ربط الـ API' : 'Export to Excel will be enabled when API is connected');
    }
  }, [items.length, isRTL]);

  return (
    <div
      className={overlay}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div className={`${modalCard} ${managementMaxWidth} mx-auto`} onClick={(e) => e.stopPropagation()}>
        <InventoryCountHeader language={language} onClose={onClose} />

        <div className={`flex-1 overflow-y-auto ${contentPadding}`}>
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            <InventoryCountFilters
              language={language}
              displayByWarehouse={displayByWarehouse}
              onDisplayByWarehouseChange={setDisplayByWarehouse}
              selectedStoreId={selectedStoreId}
              onSelectedStoreChange={setSelectedStoreId}
              stores={STATIC_STORES}
              loading={loading}
              onShow={handleShow}
              onPrint={handlePrint}
              onExportExcel={handleExportExcel}
            />

            <div className={tableCard}>
              <InventoryCountTable items={items} language={language} loading={loading} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
