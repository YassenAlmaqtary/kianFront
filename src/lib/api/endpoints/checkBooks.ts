/**
 * API دفاتر الشيكات - GET/POST/PUT/DELETE /CheckBooks
 */
import { apiRequest, type ApiResponse } from '../client';

export interface CheckBook {
  checkBookID: number;
  bankAccountID: number;
  checkBookNumber: string;
  checkBookName?: string;
  startCheckNumber: number;
  endCheckNumber: number;
  currentCheckNumber: number;
  issueDate: string;
  status: number;
  alertBeforeEnd: number;
  createdBy?: number;
  createdDate: string;
  modifiedBy?: number;
  modifiedDate?: string;
  bankAccount?: {
    accountName: string;
    accountNumber: string;
    bank?: { bankName: string };
  };
  remainingChecks?: number;
}

export const checkBooksApi = {
  async getAll(): Promise<CheckBook[]> {
    const response = await apiRequest<ApiResponse<CheckBook[]>>('/CheckBooks');
    return response.data || [];
  },
  async getById(id: number): Promise<CheckBook> {
    const response = await apiRequest<ApiResponse<CheckBook>>(`/CheckBooks/${id}`);
    return response.data;
  },
  async getByBankAccount(bankAccountId: number): Promise<CheckBook[]> {
    const response = await apiRequest<ApiResponse<CheckBook[]>>(`/CheckBooks/by-account/${bankAccountId}`);
    return response.data || [];
  },
  async getLowStock(): Promise<CheckBook[]> {
    const response = await apiRequest<ApiResponse<CheckBook[]>>('/CheckBooks/low-stock');
    return response.data || [];
  },
  async create(data: Partial<CheckBook>): Promise<CheckBook> {
    const response = await apiRequest<ApiResponse<CheckBook>>('/CheckBooks', { method: 'POST', body: JSON.stringify(data) });
    return response.data;
  },
  async update(id: number, data: Partial<CheckBook>): Promise<CheckBook> {
    const response = await apiRequest<ApiResponse<CheckBook>>(`/CheckBooks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    return response.data;
  },
  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<void>>(`/CheckBooks/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل الحذف');
  },
  async toggleStatus(id: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/CheckBooks/${id}/toggle-status`, { method: 'POST' });
    return { message: response.message };
  },
};
