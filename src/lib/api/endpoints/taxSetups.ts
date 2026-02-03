/**
 * API إعدادات الضرائب - GET/POST/PUT/DELETE /TaxSetups
 */
import { apiRequest } from '../client';

export interface TaxSetup {
  taxSetupId: number;
  taxCode: string;
  taxType: 'Sales' | 'Purchases';
  accountId: number;
  taxRate: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
  createdBy: string;
  createdDate?: string;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  notes: string;
}

export interface CreateTaxSetupData {
  taxCode: string;
  taxType: 'Sales' | 'Purchases';
  accountId: number;
  taxRate: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
  createdBy: string;
  notes?: string;
}

export interface UpdateTaxSetupData {
  taxCode: string;
  taxType: 'Sales' | 'Purchases';
  accountId: number;
  taxRate: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
  lastModifiedBy?: string;
  notes?: string;
}

export const taxSetupsApi = {
  async getAll(): Promise<TaxSetup[]> {
    const response = await apiRequest<TaxSetup[] | { data: TaxSetup[] }>('/TaxSetups');
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const data = (response as { data: TaxSetup[] }).data;
      return Array.isArray(data) ? data : [];
    }
    return [];
  },

  async create(data: CreateTaxSetupData): Promise<TaxSetup> {
    if (!data.taxCode?.trim()) throw new Error('رمز الضريبة مطلوب');
    if (!data.taxType) throw new Error('نوع الضريبة مطلوب');
    if (!data.accountId || data.accountId === 0) throw new Error('الحساب مطلوب');
    if (data.taxRate === undefined || data.taxRate === null) throw new Error('معدل الضريبة مطلوب');
    if (!data.startDate?.trim()) throw new Error('تاريخ البداية مطلوب');
    if (!data.endDate?.trim()) throw new Error('تاريخ النهاية مطلوب');
    if (new Date(data.endDate) <= new Date(data.startDate)) throw new Error('تاريخ النهاية يجب أن يكون بعد تاريخ البداية');
    const payload = {
      taxCode: data.taxCode.trim(),
      taxType: data.taxType,
      accountId: Number(data.accountId),
      taxRate: Number(data.taxRate),
      isActive: data.isActive !== undefined ? data.isActive : true,
      startDate: data.startDate,
      endDate: data.endDate,
      createdBy: data.createdBy || '',
      notes: data.notes || '',
    };
    const response = await apiRequest<TaxSetup>('/TaxSetups', { method: 'POST', body: JSON.stringify(payload) });
    if (response && typeof response === 'object' && 'taxSetupId' in response) return response;
    throw new Error('استجابة غير متوقعة من الخادم أثناء إنشاء إعداد الضريبة');
  },

  async update(id: number, data: UpdateTaxSetupData): Promise<TaxSetup> {
    if (!data.taxCode?.trim()) throw new Error('رمز الضريبة مطلوب');
    if (!data.taxType) throw new Error('نوع الضريبة مطلوب');
    if (!data.accountId || data.accountId === 0) throw new Error('الحساب مطلوب');
    if (data.taxRate === undefined || data.taxRate === null) throw new Error('معدل الضريبة مطلوب');
    if (!data.startDate?.trim()) throw new Error('تاريخ البداية مطلوب');
    if (!data.endDate?.trim()) throw new Error('تاريخ النهاية مطلوب');
    if (new Date(data.endDate) <= new Date(data.startDate)) throw new Error('تاريخ النهاية يجب أن يكون بعد تاريخ البداية');
    const payload = {
      taxCode: data.taxCode.trim(),
      taxType: data.taxType,
      accountId: Number(data.accountId),
      taxRate: Number(data.taxRate),
      isActive: data.isActive !== undefined ? data.isActive : true,
      startDate: data.startDate,
      endDate: data.endDate,
      lastModifiedBy: data.lastModifiedBy || '',
      notes: data.notes || '',
    };
    const response = await apiRequest<TaxSetup>(`/TaxSetups/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    if (response && typeof response === 'object' && 'taxSetupId' in response) return response;
    throw new Error('استجابة غير متوقعة من الخادم أثناء تحديث إعداد الضريبة');
  },

  async delete(id: number): Promise<void> {
    await apiRequest(`/TaxSetups/${id}`, { method: 'DELETE' });
  },
};
