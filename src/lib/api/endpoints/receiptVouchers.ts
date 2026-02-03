/**
 * API سندات القبض - GET/POST/PUT/DELETE /ReceiptVouchers
 */
import { apiRequest, type ApiResponse } from '../client';

export interface ReceiptVoucherLine {
  lineId?: number;
  voucherId?: number;
  creditAccountId: number;
  creditAccountName?: string;
  costCenterId?: number;
  costCenterName?: string;
  description?: string;
  amount: number;
  amountLc: number;
  isTaxable: boolean;
  taxSetupId?: number;
  taxSetupName?: string;
  branchId?: number;
}

export interface ReceiptVoucher {
  voucherId: number;
  voucherNumber: string;
  voucherDate: string;
  description?: string;
  payerName: string;
  paymentTypeId: number;
  paymentTypeName?: string;
  defaultAccountId?: number;
  debitAccountId: number;
  debitAccountName?: string;
  branchId?: number;
  branchName?: string;
  currencyId: number;
  currencyName?: string;
  exchangeRate?: number;
  totalAmount: number;
  totalAmountLc: number;
  preparedBy: number;
  preparedByName?: string;
  approvedBy?: number;
  approvedByName?: string;
  isApproved: boolean;
  reference?: string;
  createdDate: string;
  lines: ReceiptVoucherLine[];
}

export const receiptVouchersApi = {
  async getAll(): Promise<ReceiptVoucher[]> {
    const response = await apiRequest<ApiResponse<ReceiptVoucher[]>>('/ReceiptVouchers');
    if (response && response.data) return response.data;
    return [];
  },
  async getById(id: number): Promise<ReceiptVoucher> {
    const response = await apiRequest<ApiResponse<ReceiptVoucher>>(`/ReceiptVouchers/${id}`);
    return response.data;
  },
  async create(voucher: Omit<ReceiptVoucher, 'voucherId' | 'createdDate' | 'isApproved' | 'preparedBy'>): Promise<ReceiptVoucher> {
    const response = await apiRequest<ApiResponse<ReceiptVoucher>>('/ReceiptVouchers', {
      method: 'POST',
      body: JSON.stringify(voucher),
    });
    return response.data;
  },
  async update(id: number, voucher: Partial<ReceiptVoucher>): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/ReceiptVouchers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(voucher),
    });
  },
  async delete(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/ReceiptVouchers/${id}`, { method: 'DELETE' });
  },
  async approve(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/ReceiptVouchers/${id}/approve`, { method: 'POST' });
  },
  async getNextNumber(): Promise<{ nextNumber: string }> {
    const response = await apiRequest<ApiResponse<string>>('/ReceiptVouchers/next-number');
    return { nextNumber: response.data || `RV-${Date.now()}` };
  },
};
