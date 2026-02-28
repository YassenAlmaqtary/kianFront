/**
 * أنواع شاشة التحويل المخزني
 * سيتم ربطها مع API أو جدول التحويلات لاحقاً.
 */

/** سطر في تحويل مخزني واحد */
export interface InventoryTransferLine {
  id: number;
  itemNumber: string;
  itemName: string;
  unit: string;
  quantity: number;
}

/** تعريف مبسط للمخزن للاستخدام في شاشة التحويل (مؤقتاً ثابت) */
export interface InventoryStoreLookup {
  id: number;
  nameAr: string;
  nameEn: string;
}

/** سطر في تحويل معروض في شاشة الاستلام (للعرض/التعديل لاحقاً مع API) */
export interface ReceivingTransferLine {
  id: number;
  itemNumber: string;
  itemName: string;
  unit: string;
  quantityOrdered: number;
  quantityReceived: number;
  unitPrice?: number;
}

/** رأس تحويل للاستلام (للبحث والتنقل - سيُستبدل بجلب من API) */
export interface ReceivingTransferHeader {
  id: number;
  transferNumber: string;
  transferDate: string;
  fromStoreNameAr: string;
  fromStoreNameEn: string;
  toStoreNameAr: string;
  toStoreNameEn: string;
  requestedBy?: string;
  status: 'pending' | 'partial' | 'received';
}

