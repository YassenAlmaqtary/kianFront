/**
 * أنواع الأصناف قريبة الانتهاء (ستُربط بالـ API لاحقاً)
 */
export interface NearExpiryItem {
  itemNumber: string;
  itemName: string;
  expiryDate: string;
  /** عدد الأيام المتبقية (سالب = منتهي) */
  remainingDays: number;
  availableQuantity: number;
  storeName: string;
}

/** عنصر لقائمة الأصناف في فلتر "بحث عن صنف محدد" (سيُستبدل بجلب من API) */
export interface ItemLookup {
  id: number;
  nameAr: string;
  nameEn: string;
}
