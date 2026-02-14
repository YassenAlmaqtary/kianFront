/**
 * أنواع جرد الأصناف (بيانات من API المنتجات/المخزون لاحقاً)
 */
export interface InventoryCountItem {
  itemNumber: string;
  itemName: string;
  storeName: string;
  currentQuantity: number;
  expiryDate: string;
}

/** مخزن للفلتر (سيُستبدل بجلب من API لاحقاً) */
export interface StoreLookup {
  id: number;
  nameAr: string;
  nameEn: string;
}
