/**
 * أنواع شاشة التوريد المخزني
 * سيتم ربطها مع API لاحقاً.
 */

export type InventorySupplyStatus = 'draft' | 'posted' | 'cancelled';

export interface InventorySupplyHeader {
  id: number;
  documentNumber: string;
  date: string;
  status: InventorySupplyStatus;
  supplierId: number | null;
  supplierNameAr: string;
  supplierNameEn: string;
  branchNameAr: string;
  branchNameEn: string;
  storeNameAr: string;
  storeNameEn: string;
  currencyCode: string;
  exchangeRate: number;
  reference?: string;
  notes?: string;
}

export interface InventorySupplyLine {
  id: number;
  itemNumber: string;
  itemName: string;
  unit: string;
  availableQuantity: number;
  quantity: number;
  price: number;
  batch?: string;
  expiryDate?: string;
  location?: string;
  notes?: string;
}
