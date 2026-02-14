/**
 * API الفترات المالية - GET/POST/PUT/DELETE /AccountingPeriods
 */
import { apiRequest } from '../client';

export interface AccountingPeriod {
  periodId: number;
  periodName: string;
  periodNameAr?: string;
  startDate: string;
  endDate: string;
  isClosed: boolean;
  closedBy?: number | null;
  closedAt?: string | null;
  fiscalYear: number;
  createdAt?: string;
}

export interface CreateAccountingPeriodData {
  periodName: string;
  startDate: string;
  endDate: string;
  isClosed?: boolean;
  fiscalYear: number;
}

interface AccountingPeriodListResponse {
  success: boolean;
  message: string;
  data: AccountingPeriod[];
}

interface AccountingPeriodCreateResponse {
  success: boolean;
  message: string;
  data: AccountingPeriod;
  errors?: string[];
}

interface AccountingPeriodUpdateResponse {
  success: boolean;
  message: string;
  data: AccountingPeriod;
  errors?: string[];
}

interface AccountingPeriodDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const accountingPeriodsApi = {
  async getAll(): Promise<AccountingPeriod[]> {
    const response = await apiRequest<AccountingPeriod[] | AccountingPeriodListResponse>('/AccountingPeriods');
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const listResponse = response as AccountingPeriodListResponse;
      if (!listResponse.success) throw new Error(listResponse.message || 'فشل جلب الفترات المالية');
      if (!listResponse.data) return [];
      return listResponse.data;
    }
    return [];
  },

  async create(data: CreateAccountingPeriodData): Promise<AccountingPeriod> {
    if (!data.periodName?.trim()) throw new Error('اسم الفترة المالية مطلوب');
    if (!data.startDate) throw new Error('تاريخ البداية مطلوب');
    if (!data.endDate) throw new Error('تاريخ النهاية مطلوب');
    if (data.fiscalYear === undefined || data.fiscalYear === null) throw new Error('السنة المالية مطلوبة');
    const payload = {
      periodName: data.periodName.trim(),
      startDate: data.startDate,
      endDate: data.endDate,
      isClosed: data.isClosed !== undefined ? data.isClosed : false,
      fiscalYear: Number(data.fiscalYear),
    };
    const response = await apiRequest<AccountingPeriod | AccountingPeriodCreateResponse>('/AccountingPeriods', { method: 'POST', body: JSON.stringify(payload) });
    if (response && typeof response === 'object' && 'periodId' in response) return response as AccountingPeriod;
    if (response && typeof response === 'object' && 'data' in response) {
      const res = response as AccountingPeriodCreateResponse;
      if (!res.success || !res.data) throw new Error(res.message || 'فشل إنشاء الفترة المالية');
      return res.data;
    }
    throw new Error('استجابة غير متوقعة من الخادم أثناء إنشاء الفترة المالية');
  },

  async update(id: number, data: CreateAccountingPeriodData): Promise<AccountingPeriod> {
    if (id === undefined || id === null) throw new Error('معرف الفترة المالية مطلوب للتحديث');
    const payload = {
      periodId: id,
      periodName: data.periodName.trim(),
      startDate: data.startDate,
      endDate: data.endDate,
      isClosed: data.isClosed !== undefined ? data.isClosed : false,
      fiscalYear: Number(data.fiscalYear),
    };
    const response = await apiRequest<AccountingPeriod | AccountingPeriodUpdateResponse>(`/AccountingPeriods/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    if (response && typeof response === 'object' && 'periodId' in response) return response as AccountingPeriod;
    if (response && typeof response === 'object' && 'data' in response) {
      const res = response as AccountingPeriodUpdateResponse;
      if (!res.success || !res.data) throw new Error(res.message || 'فشل تحديث الفترة المالية');
      return res.data;
    }
    throw new Error('استجابة غير متوقعة من الخادم أثناء تحديث الفترة المالية');
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف الفترة المالية مطلوب للحذف');
    const response = await apiRequest<AccountingPeriodDeleteResponse | { success?: boolean; message?: string } | null | void>(`/AccountingPeriods/${id}`, { method: 'DELETE' });
    if (response && typeof response === 'object' && 'success' in response && (response as { success: boolean }).success === false) {
      throw new Error((response as { message?: string }).message || 'فشل حذف الفترة المالية');
    }
  },

  async getOpen(): Promise<AccountingPeriod[]> {
    const all = await this.getAll();
    return all.filter(p => !p.isClosed);
  },
};
