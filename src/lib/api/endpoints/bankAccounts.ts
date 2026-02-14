/**
 * API حسابات البنوك - GET/POST/PUT/DELETE /BankAccounts
 */
import { apiRequest, type ApiResponse } from '../client';

export interface BankAccount {
  bankAccountID: number;
  bankID: number;
  bankName?: string;
  branchID: number;
  accountName: string;
  accountNumber: string;
  iban?: string;
  accountType: number;
  accountStatus: number;
  gl_AccountID: number;
  currencyID: number;
  currencyName?: string;
  allowMultiCurrency: boolean;
  exchangeRatePolicy?: number;
  defaultCostCenter?: number;
  exchangeDiffAccountID?: number;
  openingBalance: number;
  openingBalanceDate: string;
  openingBalanceVoucher?: string;
  supportsChecks: boolean;
  supportsTransfers: boolean;
  supportsReconciliation: boolean;
  isHidden: boolean;
  notes?: string;
  lastReconciliationDate?: string;
  currentBalance: number;
  availableBalance: number;
  hasTransactions: boolean;
  createdBy: number;
  createdDate: string;
  modifiedBy?: number;
  modifiedDate?: string;
  swiftCode?: string;
  requireCheckApproval: boolean;
}

export interface CreateBankAccountData {
  bankID: number;
  branchID: number;
  accountName: string;
  accountNumber: string;
  iban?: string;
  accountType: number;
  accountStatus: number;
  gl_AccountID: number;
  currencyID: number;
  allowMultiCurrency?: boolean;
  exchangeRatePolicy?: number;
  defaultCostCenter?: number;
  exchangeDiffAccountID?: number;
  openingBalance?: number;
  openingBalanceDate: string;
  openingBalanceVoucher?: string;
  supportsChecks?: boolean;
  supportsTransfers?: boolean;
  supportsReconciliation?: boolean;
  isHidden?: boolean;
  notes?: string;
  createdBy: number;
  swiftCode?: string;
  requireCheckApproval?: boolean;
}

export interface UpdateBankAccountData {
  bankAccountID: number;
  bankID: number;
  branchID: number;
  accountName: string;
  accountNumber: string;
  iban?: string;
  accountType: number;
  accountStatus: number;
  gl_AccountID: number;
  currencyID: number;
  allowMultiCurrency?: boolean;
  exchangeRatePolicy?: number;
  defaultCostCenter?: number;
  exchangeDiffAccountID?: number;
  openingBalance?: number;
  openingBalanceDate: string;
  openingBalanceVoucher?: string;
  supportsChecks?: boolean;
  supportsTransfers?: boolean;
  supportsReconciliation?: boolean;
  isHidden?: boolean;
  notes?: string;
  modifiedBy: number;
  swiftCode?: string;
  requireCheckApproval?: boolean;
}

export const bankAccountsApi = {
  async getAll(bankId?: number): Promise<BankAccount[]> {
    const query = bankId ? `?bankId=${bankId}` : '';
    const response = await apiRequest<ApiResponse<BankAccount[]>>(`/BankAccounts${query}`);
    return response.data || [];
  },

  async getById(id: number): Promise<BankAccount> {
    const response = await apiRequest<ApiResponse<BankAccount>>(`/BankAccounts/${id}`);
    return response.data;
  },

  async create(data: CreateBankAccountData): Promise<BankAccount> {
    const response = await apiRequest<ApiResponse<BankAccount>>('/BankAccounts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async update(id: number, data: UpdateBankAccountData): Promise<BankAccount> {
    const response = await apiRequest<ApiResponse<BankAccount>>(`/BankAccounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<void>>(`/BankAccounts/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل الحذف');
    }
  },

  async toggleStatus(id: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/BankAccounts/${id}/toggle-status`, {
      method: 'POST',
    });
    return { message: response.message };
  },
};
