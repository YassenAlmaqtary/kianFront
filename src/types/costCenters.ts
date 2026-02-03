export type { CostCenter, CreateCostCenterData } from '../lib/api';

export interface CostCenterWithChildren {
  costCenterId: number;
  costCenterCode: string;
  costCenterName: string;
  branchId: number;
  isActive: boolean;
  notes?: string | null;
  parentId?: number | null;
  level?: number;
  fullPath?: string;
  children?: CostCenterWithChildren[];
}
