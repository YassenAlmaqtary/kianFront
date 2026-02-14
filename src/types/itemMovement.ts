/**
 * أنواع حركة الأصناف (ستُربط بالـ API لاحقاً)
 */
export interface ItemMovementRecord {
  operationNumber: number;
  itemNumber: string;
  itemName: string;
  supplierName: string;
  customerName: string;
  quantity: number;
  unit: string;
  movementType: string;
  purchasePrice: number;
  salePrice: number;
  operationDate: string;
}

/** عنصر لقائمة الأصناف في فلتر "اختر صنف" (سيُستبدل بجلب من API) */
export interface ItemLookup {
  id: number;
  nameAr: string;
  nameEn: string;
}
