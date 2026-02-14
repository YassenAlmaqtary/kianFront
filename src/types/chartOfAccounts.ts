/**
 * أنواع دليل الحسابات المالي
 * شجرة الحسابات (عقدة العرض) + إعادة تصدير أنواع الـ API
 */

/** عقدة شجرة الحسابات للعرض (تحتوي أطفال) */
export interface ChartAccountNode {
  id: number;
  serialNumber: number;
  accountCode: string;
  descriptionAr: string;
  descriptionEn: string;
  accountType: 'رئيسي' | 'فرعي';
  parentAccountId?: number;
  parentAccountName?: string;
  forceBranch: boolean;
  branchId?: number;
  branchName?: string;
  forceCostCenter: boolean;
  costCenterId?: number;
  costCenterName?: string;
  linkToGroup: boolean;
  groupId?: number;
  groupName?: string;
  currency: string;
  currencyId?: number;
  currencyName?: string;
  multiCurrency: boolean;
  accountNature: 'مدين' | 'دائن';
  taxable: boolean;
  taxSetupId?: number;
  taxSetupName?: string;
  classification: string;
  stopAccount: boolean;
  note?: string;
  dateAdded?: string;
  accountCreator?: string;
  lastModifiedDate?: string;
  accountModifier?: string;
  accountRate?: number;
  modificationCount?: number;
  children?: ChartAccountNode[];
  childCount?: number;
}

/** بيانات النموذج (جزئية من ChartAccountNode) */
export type ChartAccountFormData = Partial<ChartAccountNode>;

/** إعادة تصدير أنواع الـ API */
export type {
  Account as ApiAccount,
  CreateAccountData,
} from '../lib/api';
export type { AccountGroup, CreateAccountGroupData } from '../lib/api';
export type { TaxSetup } from '../lib/api';
export type { Currency } from '../lib/api';
