/**
 * أنواع سياسات محاسبة الأصناف (ستُربط بالـ API لاحقاً)
 */

/** نوع الصنف */
export type ItemTypeCode = 'raw' | 'service' | 'inventory';

export const ITEM_TYPE_OPTIONS: { value: ItemTypeCode; labelAr: string; labelEn: string }[] = [
  { value: 'raw', labelAr: 'خام', labelEn: 'Raw' },
  { value: 'service', labelAr: 'خدمي', labelEn: 'Service' },
  { value: 'inventory', labelAr: 'مخزني', labelEn: 'Inventory' },
];

/** سياسة صنف */
export interface ItemPolicy {
  id: number;
  policyCode: string;
  policyName: string;
  itemType: ItemTypeCode;
  isActive: boolean;
  notes?: string;
}

/** بيانات إنشاء/تعديل سياسة (للواجهة والـ API لاحقاً) */
export interface CreateItemPolicyData {
  policyCode: string;
  policyName: string;
  itemType: ItemTypeCode;
  isActive: boolean;
  notes?: string;
}
