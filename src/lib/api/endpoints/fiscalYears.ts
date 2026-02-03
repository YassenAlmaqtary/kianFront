/**
 * API السنوات المالية - GET/POST/PUT/DELETE /FiscalYears
 */
import { apiRequest } from '../client';

export interface FiscalYear {
  fiscalYearId: number;
  year: number;
  startDate: string;
  endDate: string;
  isClosed: boolean;
  description?: string | null;
}

export interface CreateFiscalYearData {
  year: number;
  startDate: string;
  endDate: string;
  isClosed?: boolean;
  description?: string | null;
}

interface FiscalYearListResponse {
  success: boolean;
  message: string;
  data: FiscalYear[];
}

interface FiscalYearDetailResponse {
  success: boolean;
  message: string;
  data: FiscalYear;
  errors?: string[];
}

export const fiscalYearsApi = {
  async getAll(): Promise<FiscalYear[]> {
    const response = await apiRequest<FiscalYear[] | FiscalYearListResponse>('/FiscalYears');
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      if (!(response as FiscalYearListResponse).success && (response as FiscalYearListResponse).message) {
        throw new Error((response as FiscalYearListResponse).message);
      }
      return (response as FiscalYearListResponse).data || [];
    }
    return [];
  },

  async getById(id: number): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>(`/FiscalYears/${id}`);
    if (response && typeof response === 'object' && 'data' in response) return (response as FiscalYearDetailResponse).data;
    return response as FiscalYear;
  },

  async create(data: CreateFiscalYearData): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>('/FiscalYears', { method: 'POST', body: JSON.stringify(data) });
    if (response && typeof response === 'object' && 'data' in response) {
      if (!(response as FiscalYearDetailResponse).success) throw new Error((response as FiscalYearDetailResponse).message || 'فشل إنشاء السنة المالية');
      return (response as FiscalYearDetailResponse).data;
    }
    return response as FiscalYear;
  },

  async update(id: number, data: CreateFiscalYearData): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>(`/FiscalYears/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, fiscalYearId: id }),
    });
    if (response && typeof response === 'object' && 'data' in response) {
      if (!(response as FiscalYearDetailResponse).success) throw new Error((response as FiscalYearDetailResponse).message || 'فشل تحديث السنة المالية');
      return (response as FiscalYearDetailResponse).data;
    }
    return response as FiscalYear;
  },

  async delete(id: number): Promise<void> {
    await apiRequest(`/FiscalYears/${id}`, { method: 'DELETE' });
  },

  async close(id: number): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>(`/FiscalYears/${id}/close`, { method: 'POST' });
    if (response && typeof response === 'object' && 'data' in response) return (response as FiscalYearDetailResponse).data;
    return response as FiscalYear;
  },

  async reopen(id: number): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>(`/FiscalYears/${id}/reopen`, { method: 'POST' });
    if (response && typeof response === 'object' && 'data' in response) return (response as FiscalYearDetailResponse).data;
    return response as FiscalYear;
  },
};
