/**
 * API سندات الصرف - GET/POST/PUT/DELETE /PaymentVouchers
 */
import { apiRequest, type ApiResponse } from '../client';

export interface PaymentVoucherLine {
  lineId?: number;
  voucherId?: number;
  debitAccountId: number;
  debitAccountName?: string;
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

export interface PaymentVoucher {
  voucherId: number;
  voucherNumber: string;
  voucherDate: string;
  description?: string;
  beneficiaryName: string;
  beneficiaryId?: number;
  paymentTypeId: number;
  paymentTypeName?: string;
  defaultAccountId?: number;
  creditAccountId: number;
  creditAccountName?: string;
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
  lines: PaymentVoucherLine[];
}

export interface CreatePaymentVoucherData {
  voucherNumber: string;
  voucherDate: string;
  description?: string;
  beneficiaryName: string;
  beneficiaryId?: number;
  paymentTypeId: number;
  creditAccountId: number;
  branchId?: number;
  currencyId: number;
  exchangeRate?: number;
  totalAmount: number;
  totalAmountLc: number;
  reference?: string;
  lines: {
    debitAccountId: number;
    costCenterId?: number;
    description?: string;
    amount: number;
    amountLc: number;
    isTaxable: boolean;
    taxSetupId?: number;
    branchId?: number;
  }[];
}

export const paymentVouchersApi = {
  async getAll(): Promise<PaymentVoucher[]> {
    const response = await apiRequest<PaymentVoucher[] | { success: boolean; data: PaymentVoucher[]; message?: string }>('/PaymentVouchers');
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const listResponse = response as { success: boolean; data: PaymentVoucher[]; message?: string };
      if (!listResponse.success) throw new Error(listResponse.message || 'فشل جلب سندات الصرف');
      if (!listResponse.data) return [];
      return Array.isArray(listResponse.data) ? listResponse.data : [];
    }
    return [];
  },
  async getById(id: number): Promise<PaymentVoucher> {
    const response = await apiRequest<ApiResponse<PaymentVoucher>>(`/PaymentVouchers/${id}`);
    return response.data;
  },
  async create(data: CreatePaymentVoucherData): Promise<PaymentVoucher> {
    const response = await apiRequest<ApiResponse<PaymentVoucher>>('/PaymentVouchers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },
  async update(id: number, data: CreatePaymentVoucherData): Promise<PaymentVoucher> {
    const response = await apiRequest<ApiResponse<PaymentVoucher>>(`/PaymentVouchers/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, voucherId: id }),
    });
    return response.data;
  },
  async delete(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/PaymentVouchers/${id}`, { method: 'DELETE' });
  },
  async approve(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/PaymentVouchers/${id}/approve`, { method: 'POST' });
  },
  async getNextNumber(): Promise<string> {
    const response = await apiRequest<ApiResponse<string>>('/PaymentVouchers/next-number');
    return response.data || `PV-${Date.now()}`;
  },
};
