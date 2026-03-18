/**
 * أنواع التسوية المخزنية (سيتم ربطها مع API لاحقاً)
 */

export type InventorySettlementStatus = 'draft' | 'posted';

/** سطر تفصيل صنف في التسوية */
export interface InventorySettlementLine {
  id: number;
  /** معرفات فنية مطلوبة للحفظ */
  itemId?: number;
  unitId?: number;
  barcode: string;
  itemCode: string;
  itemName: string;
  unitName: string;
  batchNumber: string;
  expiryDate: string;
  originalQuantity: number;
  settlementDifference: number;
  countedQuantity: number;
  averageCost: number;
  totalValue: number;
}

/** رأس مستند التسوية المخزنية */
export interface InventorySettlementHeader {
  id: number;
  settlementNumber: string;
  branchName: string;
  inventoryReference: string;
  date: string;
  status: InventorySettlementStatus;
  storeId: number | '';
  storeName: string;
  totalDifferences: number;
  notes: string;
}
