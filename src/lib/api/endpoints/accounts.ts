/**
 * API الحسابات (الدليل المالي) - GET/POST/PUT/DELETE /Accounts
 */
import { apiRequest, type ApiResponse } from '../client';

export interface Account {
  accId: number;
  accCode: number;
  accName: string;
  accName2: string;
  accType: number;
  accParent: number;
  accDmType: number;
  accNote: string | null;
  addUser: number;
  addDate: string;
  editUser: number | null;
  editDate: string | null;
  numOfEdit: number | null;
  accStopped: boolean;
  accStoppedType: number | null;
  accountCategory: number;
  reasonsStop: string | null;
  dtpFrom: string | null;
  dtpTo: string | null;
  isLinkWithGroup: boolean | null;
  groupId: number | null;
  currencyId: number;
  isMultiCurrency: boolean;
  taxType: string | null;
  isTaxable: boolean | null;
  isBranchRequired: boolean | null;
}

export type ApiAccount = Account;

export interface CreateAccountData {
  accCode: number;
  accName: string;
  accName2: string;
  accType: number;
  accParent?: number;
  accDmType: number;
  accNote?: string | null;
  accStopped?: boolean;
  accStoppedType?: number;
  reasonsStop?: string | null;
  accountCategory?: number;
  isBranchRequired?: boolean;
  isCostCenterRequired?: boolean;
  costCenterId?: number;
  dtpFrom?: string | null;
  dtpTo?: string | null;
  isLinkWithGroup?: boolean;
  groupId?: number | null;
  currencyId?: number;
  isMultiCurrency?: boolean;
  isTaxable?: boolean;
  taxType?: string | null;
}

interface AccountListResponse {
  success: boolean;
  data: Account[];
  message?: string;
}

interface AccountCreateResponse {
  success: boolean;
  data: Account;
  message?: string;
}

interface AccountUpdateResponse {
  success: boolean;
  data: Account;
  message?: string;
}

interface AccountDeleteResponse {
  success: boolean;
  message?: string;
}

export const accountsApi = {
  async getAll(): Promise<Account[]> {
    const response = await apiRequest<Account[] | AccountListResponse>('/Accounts');
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      return (response as AccountListResponse).data || [];
    }
    return [];
  },

  async getById(id: number): Promise<Account> {
    return apiRequest<Account>(`/Accounts/${id}`);
  },

  async create(data: CreateAccountData): Promise<Account> {
    const payload = {
      accCode: data.accCode,
      accName: data.accName.trim(),
      accName2: (data.accName2 || '').trim(),
      accType: data.accType,
      accParent: data.accParent || 0,
      accDmType: data.accDmType,
      accNote: data.accNote || null,
      accStopped: data.accStopped || false,
      accStoppedType: data.accStoppedType || 0,
      reasonsStop: data.reasonsStop || null,
      accountCategory: data.accountCategory || 0,
      isBranchRequired: data.isBranchRequired || false,
      isCostCenterRequired: data.isCostCenterRequired || false,
      costCenterId: data.costCenterId || null,
      dtpFrom: data.dtpFrom || null,
      dtpTo: data.dtpTo || null,
      isLinkWithGroup: data.isLinkWithGroup || false,
      groupId: data.groupId || null,
      currencyId: data.currencyId || 1,
      isMultiCurrency: data.isMultiCurrency || false,
      isTaxable: data.isTaxable || false,
      taxType: data.taxType || null,
    };
    const response = await apiRequest<Account | AccountCreateResponse>('/Accounts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (response && typeof response === 'object' && 'data' in response) {
      return (response as AccountCreateResponse).data;
    }
    return response as Account;
  },

  async update(id: number, data: Partial<CreateAccountData>): Promise<Account> {
    if (id === undefined || id === null) throw new Error('معرف الحساب مطلوب للتحديث');
    const payload: Record<string, unknown> = {};
    if (data.accCode !== undefined) payload.accCode = data.accCode;
    if (data.accName !== undefined) payload.accName = data.accName.trim();
    if (data.accName2 !== undefined) payload.accName2 = data.accName2.trim();
    if (data.accType !== undefined) payload.accType = data.accType;
    if (data.accParent !== undefined) payload.accParent = data.accParent;
    if (data.accDmType !== undefined) payload.accDmType = data.accDmType;
    if (data.accNote !== undefined) payload.accNote = data.accNote || null;
    if (data.accStopped !== undefined) payload.accStopped = data.accStopped;
    if (data.accStoppedType !== undefined) payload.accStoppedType = data.accStoppedType;
    if (data.reasonsStop !== undefined) payload.reasonsStop = data.reasonsStop || null;
    if (data.accountCategory !== undefined) payload.accountCategory = data.accountCategory;
    if (data.isBranchRequired !== undefined) payload.isBranchRequired = data.isBranchRequired;
    if (data.isCostCenterRequired !== undefined) payload.isCostCenterRequired = data.isCostCenterRequired;
    if (data.costCenterId !== undefined) payload.costCenterId = data.costCenterId;
    if (data.dtpFrom !== undefined) payload.dtpFrom = data.dtpFrom || null;
    if (data.dtpTo !== undefined) payload.dtpTo = data.dtpTo || null;
    if (data.isLinkWithGroup !== undefined) payload.isLinkWithGroup = data.isLinkWithGroup;
    if (data.groupId !== undefined) payload.groupId = data.groupId;
    if (data.currencyId !== undefined) payload.currencyId = data.currencyId;
    if (data.isMultiCurrency !== undefined) payload.isMultiCurrency = data.isMultiCurrency;
    if (data.isTaxable !== undefined) payload.isTaxable = data.isTaxable;
    if (data.taxType !== undefined) payload.taxType = data.taxType || null;

    const response = await apiRequest<Account | AccountUpdateResponse>(`/Accounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (response && typeof response === 'object' && 'data' in response) {
      return (response as AccountUpdateResponse).data;
    }
    return response as Account;
  },

  async getNextCode(parentCode: number | null, accType: number): Promise<number> {
    const query = new URLSearchParams({ accType: accType.toString() });
    if (parentCode !== null && parentCode !== undefined) query.append('parentCode', parentCode.toString());
    const response = await apiRequest<ApiResponse<number>>(`/Accounts/next-code?${query.toString()}`);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف الحساب مطلوب للحذف');
    const response = await apiRequest<AccountDeleteResponse>(`/Accounts/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل حذف الحساب');
  },

  async getLeafAccounts(): Promise<Account[]> {
    const all = await this.getAll();
    return all.filter((a) => a.accType === 1);
  },
};
