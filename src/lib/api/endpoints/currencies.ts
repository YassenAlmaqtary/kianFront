/**
 * API العملات - GET/POST/PUT/DELETE /Currencies
 */
import { apiRequest } from '../client';

export interface Currency {
  id: number;
  currencyName: string;
  currencyShorcut: string;
  fakhName: string;
  valuesCurr: number;
  isActive: boolean;
  isBaseCurrency: boolean;
  effectiveDate: string;
  lastUpdatedBy?: number;
  lastUpdatedDate?: string;
}

export interface CreateCurrencyData {
  currencyName: string;
  currencyShorcut: string;
  fakhName: string;
  valuesCurr?: number;
  isActive?: boolean;
  isBaseCurrency?: boolean;
  effectiveDate: string;
  lastUpdatedBy?: number;
}

interface CurrencyListResponse {
  success: boolean;
  message: string;
  data: Currency[];
}

interface CurrencyCreateResponse {
  success: boolean;
  message: string;
  data: Currency;
}

interface CurrencyUpdateResponse {
  success: boolean;
  message: string;
  data: Currency;
  errors?: string[];
}

export const currenciesApi = {
  async getAll(): Promise<Currency[]> {
    const response = await apiRequest<Currency[] | CurrencyListResponse>('/Currencies');
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const listResponse = response as CurrencyListResponse;
      if (!listResponse.success) throw new Error(listResponse.message || 'فشل جلب العملات');
      if (!listResponse.data) return [];
      return listResponse.data;
    }
    return [];
  },

  async create(data: CreateCurrencyData): Promise<Currency> {
    let effectiveDate = data.effectiveDate || new Date().toISOString().split('T')[0];
    if (effectiveDate.includes('/')) {
      const parts = effectiveDate.split('/');
      if (parts.length === 3) {
        effectiveDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
    }
    const payload: Record<string, unknown> = {
      currencyName: (data.currencyName?.trim() || '').toString(),
      currencyShorcut: (data.currencyShorcut?.trim().toUpperCase() || '').toString(),
      fakhName: (data.fakhName?.trim() || '').toString(),
      valuesCurr: data.valuesCurr !== undefined && data.valuesCurr !== null ? Number(data.valuesCurr) : 0,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      isBaseCurrency: data.isBaseCurrency !== undefined ? Boolean(data.isBaseCurrency) : false,
      effectiveDate,
      lastUpdatedBy: data.lastUpdatedBy !== undefined && data.lastUpdatedBy !== null ? Number(data.lastUpdatedBy) : 0,
    };
    if (!(payload.currencyName as string)?.trim()) throw new Error('اسم العملة مطلوب');
    if (!(payload.currencyShorcut as string)?.trim()) throw new Error('اختصار العملة مطلوب');
    if (!(payload.effectiveDate as string)?.trim()) throw new Error('تاريخ السريان مطلوب');

    const response = await apiRequest<CurrencyCreateResponse>('/Currencies', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل إنشاء العملة');
    return response.data;
  },

  async update(id: number, data: CreateCurrencyData): Promise<Currency> {
    if (id === undefined || id === null) throw new Error('معرف العملة مطلوب للتحديث');
    let effectiveDate = data.effectiveDate || new Date().toISOString().split('T')[0];
    if (effectiveDate.includes('/')) {
      const parts = effectiveDate.split('/');
      if (parts.length === 3) effectiveDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
    const payload: Record<string, unknown> = {
      currencyName: (data.currencyName?.trim() || '').toString(),
      currencyShorcut: (data.currencyShorcut?.trim().toUpperCase() || '').toString(),
      fakhName: (data.fakhName?.trim() || '').toString(),
      valuesCurr: data.valuesCurr !== undefined && data.valuesCurr !== null ? Number(data.valuesCurr) : 0,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      isBaseCurrency: data.isBaseCurrency !== undefined ? Boolean(data.isBaseCurrency) : false,
      effectiveDate,
      lastUpdatedBy: data.lastUpdatedBy !== undefined && data.lastUpdatedBy !== null ? Number(data.lastUpdatedBy) : 0,
    };
    if (!(payload.currencyName as string)?.trim()) throw new Error('اسم العملة مطلوب');
    if (!(payload.currencyShorcut as string)?.trim()) throw new Error('اختصار العملة مطلوب');
    if (!(payload.effectiveDate as string)?.trim()) throw new Error('تاريخ السريان مطلوب');

    const response = await apiRequest<CurrencyUpdateResponse>(`/Currencies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل تحديث العملة');
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف العملة مطلوب للحذف');
    const response = await apiRequest<{ success: boolean; message: string }>(`/Currencies/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل حذف العملة');
  },
};
