/**
 * أنواع بيانات طرق الدفع
 */

export interface PaymentType {
  paymentTypeId: number;
  paymentTypeName: string;
  defaultAccountId?: number;
}

export interface CreatePaymentTypeData {
  paymentTypeName: string;
  defaultAccountId?: number;
}

export interface UpdatePaymentTypeData extends CreatePaymentTypeData {
  paymentTypeId: number;
}

// إعادة تصدير Account من api.ts للاستخدام المشترك
import type { Account } from '../lib/api';
export type { Account };
