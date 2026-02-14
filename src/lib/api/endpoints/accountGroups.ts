/**
 * API مجموعات الحسابات - GET/POST/PUT/DELETE /AccountGroups
 */
import { apiRequest } from '../client';

export interface AccountGroup {
  groupId: number;
  groupName: string;
  description: string;
}

export interface CreateAccountGroupData {
  groupName: string;
  description: string;
}

export interface UpdateAccountGroupData {
  groupName: string;
  description: string;
}

export const accountGroupsApi = {
  async getAll(): Promise<AccountGroup[]> {
    const response = await apiRequest<AccountGroup[] | { data: AccountGroup[] }>('/AccountGroups', { method: 'GET' });
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const data = (response as { data: AccountGroup[] }).data;
      return Array.isArray(data) ? data : [];
    }
    return [];
  },

  async create(data: CreateAccountGroupData): Promise<AccountGroup> {
    if (!data.groupName?.trim()) throw new Error('اسم المجموعة مطلوب');
    const payload = { groupName: data.groupName.trim(), description: data.description || '' };
    const response = await apiRequest<AccountGroup>('/AccountGroups', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (response && typeof response === 'object' && 'groupId' in response) return response;
    throw new Error('استجابة غير متوقعة من الخادم أثناء إنشاء مجموعة الحسابات');
  },

  async update(id: number, data: UpdateAccountGroupData): Promise<AccountGroup> {
    if (!data.groupName?.trim()) throw new Error('اسم المجموعة مطلوب');
    const payload = { groupName: data.groupName.trim(), description: data.description || '' };
    const response = await apiRequest<AccountGroup>(`/AccountGroups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (response && typeof response === 'object' && 'groupId' in response) return response;
    throw new Error('استجابة غير متوقعة من الخادم أثناء تحديث مجموعة الحسابات');
  },

  async delete(id: number): Promise<void> {
    await apiRequest(`/AccountGroups/${id}`, { method: 'DELETE' });
  },
};
