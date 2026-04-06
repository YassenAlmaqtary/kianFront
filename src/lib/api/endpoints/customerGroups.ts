/**
 * API تصنيفات العملاء — GET/POST/PUT/DELETE /CustomerGroups
 */
import { apiRequest } from '../client';

export interface CustomerGroup {
  groupId: number;
  groupNameAr: string;
  groupNameEn: string;
  isActive: boolean;
  accountId: number;
  accountCode: number;
  accountName: string;
}

export interface CreateCustomerGroupData {
  groupNameAr: string;
  groupNameEn: string;
  isActive: boolean;
  accountId: number;
  accountCode: number;
  /** يُرسل فقط عند التحديث */
  groupId?: number;
}

interface CustomerGroupListResponse {
  success: boolean;
  message: string;
  data: CustomerGroup[];
  errors?: string[];
}

interface CustomerGroupSingleResponse {
  success: boolean;
  message: string;
  data: CustomerGroup;
  errors?: string[];
}

function unwrapList(response: unknown): CustomerGroup[] {
  if (Array.isArray(response)) return response;
  if (response && typeof response === 'object' && 'data' in response) {
    const listResponse = response as CustomerGroupListResponse;
    if (!listResponse.success) {
      throw new Error(listResponse.message || 'فشل جلب تصنيفات العملاء');
    }
    return listResponse.data ?? [];
  }
  return [];
}

function unwrapSingle(response: unknown): CustomerGroup {
  if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
    const single = response as CustomerGroupSingleResponse;
    if (!single.success) {
      throw new Error(single.message || 'فشلت العملية');
    }
    return single.data;
  }
  return response as CustomerGroup;
}

export const customerGroupsApi = {
  async getAll(): Promise<CustomerGroup[]> {
    const response = await apiRequest<CustomerGroup[] | CustomerGroupListResponse>('/CustomerGroups');
    return unwrapList(response);
  },

  async getById(id: number): Promise<CustomerGroup> {
    const response = await apiRequest<CustomerGroup | CustomerGroupSingleResponse>(`/CustomerGroups/${id}`);
    return unwrapSingle(response);
  },

  async create(data: CreateCustomerGroupData): Promise<CustomerGroup> {
    const response = await apiRequest<CustomerGroup | CustomerGroupSingleResponse>('/CustomerGroups', {
      method: 'POST',
      body: JSON.stringify({
        groupNameAr: data.groupNameAr,
        groupNameEn: data.groupNameEn,
        isActive: data.isActive,
        accountId: data.accountId ?? 0,
        accountCode: data.accountCode ?? 0,
      }),
    });
    return unwrapSingle(response);
  },

  async update(id: number, data: CreateCustomerGroupData): Promise<CustomerGroup> {
    const response = await apiRequest<CustomerGroup | CustomerGroupSingleResponse>(`/CustomerGroups/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        groupId: id,
        groupNameAr: data.groupNameAr,
        groupNameEn: data.groupNameEn,
        isActive: data.isActive,
        accountId: data.accountId ?? 0,
        accountCode: data.accountCode ?? 0,
      }),
    });
    return unwrapSingle(response);
  },

  async delete(id: number): Promise<void> {
    await apiRequest<void>(`/CustomerGroups/${id}`, {
      method: 'DELETE',
    });
  },
};
