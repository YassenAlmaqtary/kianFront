/**
 * API الأرصدة الافتتاحية - GET/POST/PUT/DELETE /OpeningBalances
 */
import { apiRequest } from '../client';

export interface OpeningBalanceAccountDto {
  id: number;
  accId: number;
  accCode?: string;
  accName?: string;
  debit: number;
  credit: number;
  notes?: string;
}

export interface OpeningBalancePartnerDto {
  id: number;
  partnerType: number;
  partnerId: number;
  partnerName?: string;
  accId: number;
  accName?: string;
  debit: number;
  credit: number;
  dueDate?: string;
  reference?: string;
}

export interface OpeningBalanceInventoryDto {
  id: number;
  itemId: number;
  itemName?: string;
  barcode?: string;
  warehouseId: number;
  warehouseName?: string;
  quantity: number;
  unitCost: number;
  totalValue: number;
}

export interface OpeningBalanceDto {
  openingId: number;
  periodId: number;
  periodName?: string;
  fiscalYearId: number;
  year?: number;
  branchId?: number;
  branchName?: string;
  costCenterId?: number;
  costCenterName?: string;
  openingDate: string;
  currencyId: number;
  currencyName?: string;
  exchangeRate: number;
  isPosted: boolean;
  postedEntryId?: number;
  createdBy: number;
  createdByName?: string;
  createdAt: string;
  accounts: OpeningBalanceAccountDto[];
  partners: OpeningBalancePartnerDto[];
  inventoryItems: OpeningBalanceInventoryDto[];
}

export interface CreateOpeningBalanceData {
  periodId: number;
  fiscalYearId: number;
  branchId?: number;
  costCenterId?: number;
  openingDate: string;
  currencyId: number;
  exchangeRate: number;
  accounts: { accId: number; debit: number; credit: number; notes?: string }[];
  partners: {
    partnerType: number;
    partnerId: number;
    accId: number;
    debit: number;
    credit: number;
    dueDate?: string;
    reference?: string;
  }[];
  inventoryItems: { itemId: number; warehouseId: number; quantity: number; unitCost: number }[];
}

export const openingBalancesApi = {
  async getAll(): Promise<OpeningBalanceDto[]> {
    return apiRequest<OpeningBalanceDto[]>('/OpeningBalances');
  },
  async getById(id: number): Promise<OpeningBalanceDto> {
    return apiRequest<OpeningBalanceDto>(`/OpeningBalances/${id}`);
  },
  async create(data: CreateOpeningBalanceData): Promise<OpeningBalanceDto> {
    return apiRequest<OpeningBalanceDto>('/OpeningBalances', { method: 'POST', body: JSON.stringify(data) });
  },
  async update(id: number, data: CreateOpeningBalanceData): Promise<void> {
    return apiRequest<void>(`/OpeningBalances/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, openingId: id }),
    });
  },
  async delete(id: number): Promise<void> {
    return apiRequest<void>(`/OpeningBalances/${id}`, { method: 'DELETE' });
  },
  async post(id: number): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/OpeningBalances/${id}/post`, { method: 'POST' });
  },
};
