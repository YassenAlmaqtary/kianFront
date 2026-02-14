/**
 * أنواع مطابقة الأصناف المجرودة (ستُربط بالـ API لاحقاً)
 */
export interface InventoryMatchItem {
  itemNumber: string;
  itemName: string;
  storeName: string;
  expiryDate: string;
  availableQuantity: number;
  /** الكمية المجرودة - يُدخلها المستخدم */
  inventoriedQuantity: number | '';
}
