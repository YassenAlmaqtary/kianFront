/**
 * API المناديب (مندوبي المبيعات) — GET/POST/PUT/DELETE /Salesmen
 */
import { apiRequest } from '../client';

export interface Salesman {
  salesmanId: number;
  salesmanNameAr: string;
  salesmanNameEn: string;
  phone: string;
  commissionRate: number;
  isActive: boolean;
}

export interface CreateSalesmanData {
  salesmanNameAr: string;
  salesmanNameEn: string;
  phone: string;
  commissionRate: number;
  isActive: boolean;
  salesmanId?: number;
}

interface SalesmanListResponse {
  success: boolean;
  message: string;
  data: Salesman[];
  errors?: string[];
}

interface SalesmanSingleResponse {
  success: boolean;
  message: string;
  data: Salesman;
  errors?: string[];
}

function unwrapList(response: unknown): Salesman[] {
  if (Array.isArray(response)) return response;
  if (response && typeof response === 'object' && 'data' in response) {
    const listResponse = response as SalesmanListResponse;
    if (!listResponse.success) {
      throw new Error(listResponse.message || 'فشل جلب المناديب');
    }
    return listResponse.data ?? [];
  }
  return [];
}

function unwrapSingle(response: unknown): Salesman {
  if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
    const single = response as SalesmanSingleResponse;
    if (!single.success) {
      throw new Error(single.message || 'فشلت العملية');
    }
    return single.data;
  }
  return response as Salesman;
}

export const salesmenApi = {
  async getAll(): Promise<Salesman[]> {
    const response = await apiRequest<Salesman[] | SalesmanListResponse>('/Salesmen');
    return unwrapList(response);
  },

  async getById(id: number): Promise<Salesman> {
    const response = await apiRequest<Salesman | SalesmanSingleResponse>(`/Salesmen/${id}`);
    return unwrapSingle(response);
  },

  async create(data: CreateSalesmanData): Promise<Salesman> {
    const response = await apiRequest<Salesman | SalesmanSingleResponse>('/Salesmen', {
      method: 'POST',
      body: JSON.stringify({
        salesmanNameAr: data.salesmanNameAr,
        salesmanNameEn: data.salesmanNameEn,
        phone: data.phone,
        commissionRate: Number(data.commissionRate) || 0,
        isActive: data.isActive !== false,
      }),
    });
    return unwrapSingle(response);
  },

  async update(id: number, data: CreateSalesmanData): Promise<Salesman> {
    const response = await apiRequest<Salesman | SalesmanSingleResponse>(`/Salesmen/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        salesmanId: id,
        salesmanNameAr: data.salesmanNameAr,
        salesmanNameEn: data.salesmanNameEn,
        phone: data.phone,
        commissionRate: Number(data.commissionRate) || 0,
        isActive: data.isActive !== false,
      }),
    });
    return unwrapSingle(response);
  },

  async delete(id: number): Promise<void> {
    await apiRequest<void>(`/Salesmen/${id}`, {
      method: 'DELETE',
    });
  },
};
