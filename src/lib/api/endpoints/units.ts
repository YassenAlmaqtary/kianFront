/**
 * API الوحدات - GET/POST/PUT/DELETE /Units
 */
import { apiRequest } from '../client';

export interface Unit {
  unitId: number;
  unitName: string;
  statusUnit: boolean;
  arrayShow: number;
}

export interface CreateUnitData {
  unitName: string;
  statusUnit?: boolean;
  arrayShow?: number;
}

interface UnitListResponse {
  success: boolean;
  message: string;
  data: Unit[];
}

interface UnitCreateResponse {
  success: boolean;
  message: string;
  data: Unit;
}

interface UnitUpdateResponse {
  success: boolean;
  message: string;
  data: Unit;
  errors?: string[];
}

interface UnitDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const unitsApi = {
  async getAll(): Promise<Unit[]> {
    const response = await apiRequest<UnitListResponse>('/Units');
    return response.data || [];
  },

  /** GET /Units/{id} — اسم الوحدة عندما لا يُعاد من تفاصيل السند */
  async getById(id: number): Promise<Unit | null> {
    if (!id || id <= 0) return null;
    try {
      const response = await apiRequest<Unit | UnitCreateResponse | { success?: boolean; data?: Unit }>(
        `/Units/${id}`
      );
      if (response && typeof response === 'object' && 'data' in response) {
        const wrapped = response as { success?: boolean; data?: Unit };
        if (wrapped.success === false || !wrapped.data) return null;
        return wrapped.data;
      }
      if (response && typeof response === 'object' && 'unitId' in response && 'unitName' in response) {
        return response as Unit;
      }
      return null;
    } catch {
      return null;
    }
  },

  async create(data: CreateUnitData): Promise<Unit> {
    const payload = {
      unitName: data.unitName.trim(),
      statusUnit: data.statusUnit !== undefined ? data.statusUnit : true,
      arrayShow: data.arrayShow !== undefined ? data.arrayShow : 0,
    };
    const response = await apiRequest<UnitCreateResponse>('/Units', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء الوحدة');
    }
    return response.data;
  },

  async update(id: number, data: CreateUnitData): Promise<Unit> {
    if (id === undefined || id === null) {
      throw new Error('معرف الوحدة مطلوب للتحديث');
    }
    const payload = {
      unitId: id,
      unitName: data.unitName.trim(),
      statusUnit: data.statusUnit !== undefined ? data.statusUnit : true,
      arrayShow: data.arrayShow !== undefined ? data.arrayShow : 0,
    };
    const response = await apiRequest<UnitUpdateResponse>(`/Units/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث الوحدة');
    }
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف الوحدة مطلوب للحذف');
    }
    const response = await apiRequest<UnitDeleteResponse>(`/Units/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل حذف الوحدة');
    }
  },
};
