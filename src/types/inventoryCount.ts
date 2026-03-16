/**
 * أنواع جرد الأصناف (بيانات من API المنتجات/المخزون لاحقاً)
 */

/** عنصر داخل جرد الأصناف (تفاصيل الجرد) */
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

/** فرع للفلتر (محاكاة لبيانات الفروع في شاشة الجرد) */
export interface BranchLookup {
  id: number;
  nameAr: string;
  nameEn: string;
}

/** حالة مستند الجرد: مسودة | معتمد | ملغي */
export type InventoryCountStatus = 'draft' | 'approved' | 'cancelled';

/** رأس مستند الجرد (كما في شاشة الديسكتوب) */
export interface InventoryCountDocument {
  id: number;
  countNumber: string;
  storeName: string;
  countType: string;
  countDate: string;
  responsibleName: string;
  createdByName: string;
  status: InventoryCountStatus;
  notes?: string;
}
