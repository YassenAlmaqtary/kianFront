/**
 * API سياسات محاسبة الأصناف - GET/POST/PUT/DELETE /ItemAccountingPolicies
 */
import { apiRequest } from '../client';

/** نوع الصنف في الـ API (رقم) */
export const ITEM_TYPE_API = {
  raw: 1,
  service: 2,
  inventory: 3,
} as const;

export type ItemTypeApi = 1 | 2 | 3;

export interface ApiItemAccountingPolicy {
  policyId: number;
  policyCode: string;
  policyName: string;
  itemType: number;
  itemTypeName: string | null;
  isActive: boolean;
  notes: string;
  createdAt?: string;
  createdBy?: string | null;
  rules?: ApiPolicyRule[];
}

export interface ApiPolicyRule {
  ruleId: number;
  policyId: number;
  operationType: number;
  operationTypeName: string | null;
  debitAccountId: number;
  debitAccountName: string;
  creditAccountId: number;
  creditAccountName: string;
  isActive: boolean;
  notes: string;
}

export interface CreateItemAccountingPolicyRequest {
  policyCode: string;
  policyName: string;
  itemType: number;
  isActive: boolean;
  notes?: string;
}

export interface UpdateItemAccountingPolicyRequest {
  policyName: string;
  itemType: number;
  isActive: boolean;
  notes?: string;
}

function itemTypeToCode(n: number): 'raw' | 'service' | 'inventory' {
  if (n === 1) return 'raw';
  if (n === 2) return 'service';
  if (n === 3) return 'inventory';
  return 'inventory';
}

function codeToItemType(c: string): number {
  if (c === 'raw') return 1;
  if (c === 'service') return 2;
  if (c === 'inventory') return 3;
  return 3;
}

/** تحويل استجابة الـ API إلى شكل الواجهة */
export function apiPolicyToItemPolicy(api: ApiItemAccountingPolicy): {
  id: number;
  policyCode: string;
  policyName: string;
  itemType: 'raw' | 'service' | 'inventory';
  isActive: boolean;
  notes?: string;
} {
  return {
    id: api.policyId,
    policyCode: api.policyCode,
    policyName: api.policyName,
    itemType: itemTypeToCode(api.itemType),
    isActive: api.isActive,
    notes: api.notes || undefined,
  };
}

export const itemAccountingPoliciesApi = {
  async getAll(): Promise<ApiItemAccountingPolicy[]> {
    const response = await apiRequest<ApiItemAccountingPolicy[] | { data: ApiItemAccountingPolicy[] }>(
      '/ItemAccountingPolicies'
    );
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const data = (response as { data: ApiItemAccountingPolicy[] }).data;
      return Array.isArray(data) ? data : [];
    }
    return [];
  },

  async getById(id: number): Promise<ApiItemAccountingPolicy | null> {
    try {
      const response = await apiRequest<ApiItemAccountingPolicy>(`/ItemAccountingPolicies/${id}`);
      return response && typeof response === 'object' && 'policyId' in response ? response : null;
    } catch {
      return null;
    }
  },

  async create(data: { policyCode: string; policyName: string; itemType: string; isActive: boolean; notes?: string }): Promise<ApiItemAccountingPolicy> {
    const payload: CreateItemAccountingPolicyRequest = {
      policyCode: data.policyCode.trim(),
      policyName: data.policyName.trim(),
      itemType: codeToItemType(data.itemType),
      isActive: data.isActive,
      notes: data.notes?.trim() || '',
    };
    const response = await apiRequest<ApiItemAccountingPolicy | { data?: ApiItemAccountingPolicy }>('/ItemAccountingPolicies', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const policy = (response && typeof response === 'object' && 'data' in response && response.data)
      ? response.data
      : response;
    if (policy && typeof policy === 'object' && ('policyId' in policy || 'id' in policy)) {
      const id = 'policyId' in policy ? (policy as ApiItemAccountingPolicy).policyId : (policy as { id: number }).id;
      return {
        policyId: id,
        policyCode: (policy as ApiItemAccountingPolicy).policyCode ?? payload.policyCode,
        policyName: (policy as ApiItemAccountingPolicy).policyName ?? payload.policyName,
        itemType: (policy as ApiItemAccountingPolicy).itemType ?? payload.itemType,
        itemTypeName: (policy as ApiItemAccountingPolicy).itemTypeName ?? null,
        isActive: (policy as ApiItemAccountingPolicy).isActive ?? payload.isActive,
        notes: (policy as ApiItemAccountingPolicy).notes ?? payload.notes ?? '',
      };
    }
    throw new Error('استجابة غير متوقعة من الخادم عند إنشاء السياسة');
  },

  async update(
    id: number,
    data: { policyName: string; itemType: string; isActive: boolean; notes?: string }
  ): Promise<ApiItemAccountingPolicy> {
    const payload: UpdateItemAccountingPolicyRequest = {
      policyName: data.policyName.trim(),
      itemType: codeToItemType(data.itemType),
      isActive: data.isActive,
      notes: data.notes?.trim() || '',
    };
    const response = await apiRequest<ApiItemAccountingPolicy | { data?: ApiItemAccountingPolicy }>(`/ItemAccountingPolicies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    const policy = (response && typeof response === 'object' && 'data' in response && response.data)
      ? response.data
      : response;
    if (policy && typeof policy === 'object' && ('policyId' in policy || 'id' in policy)) {
      const policyId = 'policyId' in policy ? (policy as ApiItemAccountingPolicy).policyId : (policy as { id: number }).id;
      return {
        policyId,
        policyCode: (policy as ApiItemAccountingPolicy).policyCode ?? '',
        policyName: (policy as ApiItemAccountingPolicy).policyName ?? payload.policyName,
        itemType: (policy as ApiItemAccountingPolicy).itemType ?? payload.itemType,
        itemTypeName: (policy as ApiItemAccountingPolicy).itemTypeName ?? null,
        isActive: (policy as ApiItemAccountingPolicy).isActive ?? payload.isActive,
        notes: (policy as ApiItemAccountingPolicy).notes ?? payload.notes ?? '',
      };
    }
    throw new Error('استجابة غير متوقعة من الخادم عند تحديث السياسة');
  },

  async delete(id: number): Promise<void> {
    await apiRequest<unknown>(`/ItemAccountingPolicies/${id}`, { method: 'DELETE' });
  },

  // ─── قواعد السياسات (Rules) ─────────────────────────────────────────
  async getRules(policyId: number): Promise<ApiPolicyRule[]> {
    const response = await apiRequest<ApiPolicyRule[] | { data: ApiPolicyRule[] }>(
      `/ItemAccountingPolicies/${policyId}/rules`
    );
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const data = (response as { data: ApiPolicyRule[] }).data;
      return Array.isArray(data) ? data : [];
    }
    return [];
  },

  async createRule(policyId: number, data: { operationType: number; debitAccountId: number; creditAccountId: number; isActive: boolean; notes?: string }): Promise<ApiPolicyRule> {
    const response = await apiRequest<ApiPolicyRule>(`/ItemAccountingPolicies/${policyId}/rules`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (response && typeof response === 'object' && 'ruleId' in response) return response;
    throw new Error('استجابة غير متوقعة من الخادم عند إنشاء القاعدة');
  },

  async updateRule(ruleId: number, data: { operationType?: number; debitAccountId?: number; creditAccountId?: number; isActive?: boolean; notes?: string }): Promise<ApiPolicyRule> {
    const response = await apiRequest<ApiPolicyRule>(`/ItemAccountingPolicies/rules/${ruleId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (response && typeof response === 'object' && 'ruleId' in response) return response;
    throw new Error('استجابة غير متوقعة من الخادم عند تحديث القاعدة');
  },

  async deleteRule(ruleId: number): Promise<void> {
    await apiRequest<unknown>(`/ItemAccountingPolicies/rules/${ruleId}`, { method: 'DELETE' });
  },
};
