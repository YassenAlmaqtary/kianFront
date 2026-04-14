/**
 * API مراكز التكلفة - GET/POST/PUT/DELETE /CostCenters
 */
import { apiRequest } from '../client';

export interface CostCenter {
  costCenterId: number;
  costCenterCode: string;
  costCenterName: string;
  branchId: number;
  isActive: boolean;
  notes?: string | null;
  parentId?: number | null;
  level?: number;
  fullPath?: string;
}

export interface CreateCostCenterData {
  costCenterCode: string;
  costCenterName: string;
  branchId: number;
  isActive?: boolean;
  notes?: string | null;
  parentId?: number | null;
  level?: number | null;
  fullPath?: string | null;
}

function normalizeCostCenterRow(raw: unknown): CostCenter | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = Number(r.costCenterId ?? r.CostCenterId);
  if (!Number.isFinite(id) || id <= 0) return null;
  const branchId = Number(r.branchId ?? r.BranchId ?? 0);
  const isActiveRaw = r.isActive ?? r.IsActive;
  const isActive = typeof isActiveRaw === 'boolean' ? isActiveRaw : isActiveRaw !== false && String(isActiveRaw).toLowerCase() !== 'false';
  return {
    costCenterId: id,
    costCenterCode: String(r.costCenterCode ?? r.CostCenterCode ?? ''),
    costCenterName: String(r.costCenterName ?? r.CostCenterName ?? ''),
    branchId: Number.isFinite(branchId) ? branchId : 0,
    isActive,
    notes: (r.notes ?? r.Notes) as string | null | undefined,
    parentId: (r.parentId ?? r.ParentId) != null ? Number(r.parentId ?? r.ParentId) : null,
    level: r.level != null ? Number(r.level) : (r.Level != null ? Number(r.Level) : undefined),
    fullPath: (r.fullPath ?? r.FullPath) as string | undefined,
  };
}

function unwrapCostCenterList(response: unknown): CostCenter[] {
  if (Array.isArray(response)) {
    return response.map(normalizeCostCenterRow).filter(Boolean) as CostCenter[];
  }
  if (response && typeof response === 'object') {
    const env = response as Record<string, unknown>;
    const ok = env.success ?? env.Success;
    if (ok === false) {
      throw new Error(String(env.message ?? env.Message ?? 'فشل جلب مراكز التكلفة'));
    }
    const data = (env.data ?? env.Data) as unknown;
    if (Array.isArray(data)) {
      return data.map(normalizeCostCenterRow).filter(Boolean) as CostCenter[];
    }
  }
  return [];
}

interface CostCenterCreateResponse {
  success: boolean;
  message: string;
  data: CostCenter;
  errors?: string[];
}

interface CostCenterUpdateResponse {
  success: boolean;
  message: string;
  data: CostCenter;
  errors?: string[];
}

interface CostCenterDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const costCentersApi = {
  async getAll(): Promise<CostCenter[]> {
    const response = await apiRequest<unknown>('/CostCenters');
    return unwrapCostCenterList(response);
  },

  async create(data: CreateCostCenterData): Promise<CostCenter> {
    if (!data.costCenterCode?.trim()) throw new Error('كود مركز التكلفة مطلوب');
    if (!data.costCenterName?.trim()) throw new Error('اسم مركز التكلفة مطلوب');
    if (!data.branchId || data.branchId === 0) throw new Error('الفرع مطلوب');
    const payload: Record<string, unknown> = {
      costCenterCode: data.costCenterCode.trim(),
      costCenterName: data.costCenterName.trim(),
      branchId: Number(data.branchId),
      isActive: data.isActive !== undefined ? data.isActive : true,
      notes: data.notes !== undefined && data.notes !== null && data.notes.trim() !== '' ? data.notes.trim() : null,
      parentId: data.parentId !== undefined && data.parentId !== null ? Number(data.parentId) : null,
    };
    if (data.level !== undefined && data.level !== null) (payload as Record<string, unknown>).level = Number(data.level);
    if (data.fullPath !== undefined && data.fullPath !== null && data.fullPath.trim() !== '') (payload as Record<string, unknown>).fullPath = data.fullPath.trim();

    const response = await apiRequest<CostCenter | CostCenterCreateResponse>('/CostCenters', { method: 'POST', body: JSON.stringify(payload) });
    if (response && typeof response === 'object' && 'costCenterId' in response) return response as CostCenter;
    if (response && typeof response === 'object' && 'data' in response) {
      const res = response as CostCenterCreateResponse;
      if (!res.success || !res.data) throw new Error(res.message || 'فشل إنشاء مركز التكلفة');
      return res.data;
    }
    throw new Error('استجابة غير متوقعة من الخادم أثناء إنشاء مركز التكلفة');
  },

  async update(id: number, data: CreateCostCenterData): Promise<CostCenter> {
    if (id === undefined || id === null) throw new Error('معرف مركز التكلفة مطلوب للتحديث');
    const payload: Record<string, unknown> = {
      costCenterId: id,
      costCenterCode: data.costCenterCode.trim(),
      costCenterName: data.costCenterName.trim(),
      branchId: Number(data.branchId) || 0,
      isActive: data.isActive !== undefined ? data.isActive : true,
      notes: data.notes || null,
      parentId: data.parentId !== undefined ? (data.parentId === null ? null : Number(data.parentId)) : null,
    };
    if (data.level !== undefined && data.level !== null) (payload as Record<string, unknown>).level = Number(data.level);
    if (data.fullPath !== undefined && data.fullPath !== null) (payload as Record<string, unknown>).fullPath = data.fullPath;

    const response = await apiRequest<CostCenter | CostCenterUpdateResponse>(`/CostCenters/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    if (response && typeof response === 'object' && 'costCenterId' in response) return response as CostCenter;
    if (response && typeof response === 'object' && 'data' in response) {
      const res = response as CostCenterUpdateResponse;
      if (!res.success || !res.data) throw new Error(res.message || 'فشل تحديث مركز التكلفة');
      return res.data;
    }
    throw new Error('استجابة غير متوقعة من الخادم أثناء تحديث مركز التكلفة');
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف مركز التكلفة مطلوب للحذف');
    const response = await apiRequest<CostCenterDeleteResponse | { success?: boolean; message?: string } | null | void>(`/CostCenters/${id}`, { method: 'DELETE' });
    if (response && typeof response === 'object' && 'success' in response && (response as { success: boolean }).success === false) {
      throw new Error((response as { message?: string }).message || 'فشل حذف مركز التكلفة');
    }
  },
};
