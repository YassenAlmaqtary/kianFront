/**
 * API البنوك - GET/POST/PUT/DELETE /Banks
 */
import { apiRequest, type ApiResponse } from '../client';

export interface Bank {
  bankID: number;
  bankName: string;
  bankCode?: string;
  swiftCode?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  website?: string;
  isActive: boolean;
  createdDate: string;
  createdBy?: number;
  modifiedDate?: string;
  modifiedBy?: number;
}

export interface BankAccount {
  bankAccountID: number;
  bankID: number;
  branchID: number;
  currencyID: number;
  gl_AccountID: number;
  accountName: string;
  accountNumber: string;
  iban?: string;
  accountType: number;
  accountStatus: number;
  openingBalance: number;
  currentBalance: number;
  availableBalance: number;
  hasTransactions: boolean;
  createdDate: string;
  createdBy?: number;
  modifiedDate?: string;
  modifiedBy?: number;
}

export const banksApi = {
  async getAll(): Promise<Bank[]> {
    const response = await apiRequest<ApiResponse<Bank[]>>('/Banks');
    return response.data || [];
  },
  async getById(id: number): Promise<Bank> {
    const response = await apiRequest<ApiResponse<Bank>>(`/Banks/${id}`);
    return response.data;
  },
  async create(data: Partial<Bank>): Promise<Bank> {
    const response = await apiRequest<ApiResponse<Bank>>('/Banks', { method: 'POST', body: JSON.stringify(data) });
    return response.data;
  },
  async update(id: number, data: Partial<Bank>): Promise<Bank> {
    const response = await apiRequest<ApiResponse<Bank>>(`/Banks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    return response.data;
  },
  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<void>>(`/Banks/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل الحذف');
  },
  async toggleStatus(id: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/Banks/${id}/toggle-status`, { method: 'POST' });
    return { message: response.message };
  },
  async getAccountCount(id: number): Promise<number> {
    const response = await apiRequest<ApiResponse<number>>(`/Banks/${id}/account-count`);
    return response.data;
  },
};
