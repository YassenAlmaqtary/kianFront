/**
 * أنواع قواعد سياسات محاسبة الأصناف (ستُربط بالـ API لاحقاً)
 */

/** نوع العملية */
export type OperationTypeCode = 'sales-invoice' | 'purchase-invoice' | 'transfer' | 'adjustment' | 'other';

export const OPERATION_TYPE_OPTIONS: { value: OperationTypeCode; labelAr: string; labelEn: string }[] = [
  { value: 'sales-invoice', labelAr: 'فاتورة مبيعات', labelEn: 'Sales Invoice' },
  { value: 'purchase-invoice', labelAr: 'فاتورة مشتريات', labelEn: 'Purchase Invoice' },
  { value: 'transfer', labelAr: 'تحويل', labelEn: 'Transfer' },
  { value: 'adjustment', labelAr: 'تسوية', labelEn: 'Adjustment' },
  { value: 'other', labelAr: 'أخرى', labelEn: 'Other' },
];

/** حساب للقوائم (سيُستبدل بجلب من accountsApi لاحقاً) */
export interface AccountOption {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
}

/** قاعدة سياسة محاسبة أصناف */
export interface PolicyRule {
  id: number;
  policyId: number;
  operationType: OperationTypeCode;
  operationTypeName: string;
  debitAccountId: number;
  debitAccountCode: string;
  debitAccountName: string;
  creditAccountId: number;
  creditAccountCode: string;
  creditAccountName: string;
  isActive: boolean;
  notes?: string;
}

/** بيانات إنشاء/تعديل قاعدة (للواجهة والـ API لاحقاً) */
export interface CreatePolicyRuleData {
  policyId: number;
  operationType: OperationTypeCode;
  debitAccountId: number;
  creditAccountId: number;
  isActive: boolean;
  notes?: string;
}
