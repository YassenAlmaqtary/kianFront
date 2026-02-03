/**
 * API الشيكات الصادرة - GET/POST/PUT/DELETE /IssuedChecks
 */
import { apiRequest, type ApiResponse } from '../client';

export interface IssuedCheck {
  checkID: number;
  checkBookID: number;
  bankAccountID: number;
  checkNumber: number;
  checkDate: string;
  payeeName: string;
  payeeID?: string;
  amount: number;
  currencyID: number;
  exchangeRate: number;
  baseCurrencyAmount: number;
  checkAmountInWords?: string;
  purpose?: string;
  branchID: number;
  gl_AccountID: number;
  costCenterID?: number;
  notes?: string;
  status: number;
  approvalStatus?: number;
  isPosted: boolean;
  postedDate?: string;
  postedBy?: number;
  isPrinted: boolean;
  printedDate?: string;
  printedBy?: number;
  paymentDate?: string;
  clearingDate?: string;
  createdBy?: number;
  createdDate: string;
  modifiedBy?: number;
  modifiedDate?: string;
  checkBook?: {
    checkBookNumber: string;
    bankAccount?: { accountName: string; bank?: { bankName: string } };
  };
  bankAccount?: { accountName: string };
  currency?: { currency_Name: string };
  transactions?: CheckTransaction[];
}

export interface CheckTransaction {
  transactionID: number;
  checkID: number;
  transactionType: number;
  amount?: number;
  oldStatus?: number;
  newStatus?: number;
  description?: string;
  createdBy?: number;
  createdDate: string;
}

export const issuedChecksApi = {
  async getAll(): Promise<IssuedCheck[]> {
    const response = await apiRequest<ApiResponse<IssuedCheck[]>>('/IssuedChecks');
    return response.data || [];
  },
  async getById(id: number): Promise<IssuedCheck> {
    const response = await apiRequest<ApiResponse<IssuedCheck>>(`/IssuedChecks/${id}`);
    return response.data;
  },
  async getByBankAccount(bankAccountId: number): Promise<IssuedCheck[]> {
    const response = await apiRequest<ApiResponse<IssuedCheck[]>>(`/IssuedChecks/by-bank-account/${bankAccountId}`);
    return response.data || [];
  },
  async getByStatus(status: number): Promise<IssuedCheck[]> {
    const response = await apiRequest<ApiResponse<IssuedCheck[]>>(`/IssuedChecks/by-status/${status}`);
    return response.data || [];
  },
  async getByDateRange(fromDate: string, toDate: string): Promise<IssuedCheck[]> {
    const response = await apiRequest<ApiResponse<IssuedCheck[]>>(`/IssuedChecks/by-date-range?fromDate=${fromDate}&toDate=${toDate}`);
    return response.data || [];
  },
  async create(data: Partial<IssuedCheck>): Promise<IssuedCheck> {
    const response = await apiRequest<ApiResponse<IssuedCheck>>('/IssuedChecks', { method: 'POST', body: JSON.stringify(data) });
    return response.data;
  },
  async update(id: number, data: Partial<IssuedCheck>): Promise<IssuedCheck> {
    const response = await apiRequest<ApiResponse<IssuedCheck>>(`/IssuedChecks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    return response.data;
  },
  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<void>>(`/IssuedChecks/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل الحذف');
  },
  async post(id: number, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/post`, { method: 'POST', body: JSON.stringify(userId) });
    return { message: response.message };
  },
  async pay(id: number, paymentDate: string, clearingDate: string | null, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/pay`, {
      method: 'POST',
      body: JSON.stringify({ paymentDate, clearingDate, userId }),
    });
    return { message: response.message };
  },
  async cancel(id: number, reason: string, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason, userId }),
    });
    return { message: response.message };
  },
  async bounce(id: number, reason: string, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/bounce`, {
      method: 'POST',
      body: JSON.stringify({ reason, userId }),
    });
    return { message: response.message };
  },
  async approve(id: number, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(userId),
    });
    return { message: response.message };
  },
  async reject(id: number, reason: string, userId: number): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/IssuedChecks/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason, userId }),
    });
  },
};
