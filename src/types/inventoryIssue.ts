/**
 * أنواع شاشة الصرف المخزني
 * سيتم ربطها مع API لاحقاً.
 */

export type InventoryIssueStatus = 'draft' | 'posted' | 'cancelled';

export interface InventoryIssueHeader {
  id: number;
  documentNumber: string;
  date: string;
  status: InventoryIssueStatus;
  branchNameAr: string;
  branchNameEn: string;
  storeNameAr: string;
  storeNameEn: string;
  currencyCode: string;
  exchangeRate: number;
  reference?: string;
  issueParty?: string;
  notes?: string;
}

export interface InventoryIssueLine {
  id: number;
  itemNumber: string;
  itemName: string;
  unit: string;
  availableQuantity: number;
  quantity: number;
  price: number;
  expiryDate?: string;
  location?: string;
  notes?: string;
}

