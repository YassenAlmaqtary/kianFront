/**
 * API الشركات - GET/POST/PUT/DELETE /Companies
 */
import { apiRequest } from '../client';

export interface Company {
  companyId: number;
  companyArName: string;
  companyEnName?: string;
  websiteAddress?: string;
  createdAt?: string;
  /** الحقول الجديدة من API الشركات */
  companyCode?: string | null;
  commercialRegister?: string | null;
  taxNumber?: string | null;
  baseCurrencyId?: number | null;
  fiscalYearStart?: string | null;
  fiscalYearEnd?: string | null;
  createdBy?: number | null;
  updatedBy?: number | null;
  updatedAt?: string | null;
  chartOfAccountsId?: number | null;
}

export interface CreateCompanyData {
  companyArName: string;
  companyEnName?: string;
  websiteAddress?: string;
  companyCode?: string | null;
  commercialRegister?: string | null;
  taxNumber?: string | null;
  baseCurrencyId?: number | null;
  fiscalYearStart?: string | null;
  fiscalYearEnd?: string | null;
  chartOfAccountsId?: number | null;
}

interface CompanyListResponse {
  success: boolean;
  message: string;
  data: Company[];
  errors?: string[];
}

interface CompanyCreateResponse {
  success: boolean;
  message: string;
  data: Company;
  errors?: string[];
}

interface CompanyUpdateResponse {
  success: boolean;
  message: string;
  data: Company;
  errors?: string[];
}

interface CompanyDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const companiesApi = {
  async getAll(): Promise<Company[]> {
    const response = await apiRequest<CompanyListResponse>('/Companies');
    if (!response.success || !response.data) throw new Error(response.message || 'فشل جلب الشركات');
    return response.data;
  },

  async create(data: CreateCompanyData): Promise<Company> {
    const payload: Record<string, unknown> = {
      companyArName: data.companyArName.trim(),
      companyEnName: data.companyEnName?.trim() || '',
      websiteAddress: data.websiteAddress?.trim() || '',
    };
    if (data.companyCode != null && data.companyCode !== '') payload.companyCode = data.companyCode;
    if (data.commercialRegister != null && data.commercialRegister !== '') payload.commercialRegister = data.commercialRegister;
    if (data.taxNumber != null && data.taxNumber !== '') payload.taxNumber = data.taxNumber;
    if (data.baseCurrencyId != null) payload.baseCurrencyId = data.baseCurrencyId;
    if (data.fiscalYearStart != null && data.fiscalYearStart !== '') payload.fiscalYearStart = data.fiscalYearStart;
    if (data.fiscalYearEnd != null && data.fiscalYearEnd !== '') payload.fiscalYearEnd = data.fiscalYearEnd;
    if (data.chartOfAccountsId != null) payload.chartOfAccountsId = data.chartOfAccountsId;
    if (!(payload.companyArName as string).trim()) throw new Error('اسم الشركة (عربي) مطلوب');
    const response = await apiRequest<CompanyCreateResponse>('/Companies', { method: 'POST', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل إنشاء الشركة');
    return response.data;
  },

  async update(id: number, data: CreateCompanyData): Promise<Company> {
    if (id === undefined || id === null) throw new Error('معرف الشركة مطلوب للتحديث');
    const payload: Record<string, unknown> = {
      companyId: id,
      companyArName: data.companyArName.trim(),
      companyEnName: data.companyEnName?.trim() || '',
      websiteAddress: data.websiteAddress?.trim() || '',
    };
    if (data.companyCode != null && data.companyCode !== '') payload.companyCode = data.companyCode;
    if (data.commercialRegister != null && data.commercialRegister !== '') payload.commercialRegister = data.commercialRegister;
    if (data.taxNumber != null && data.taxNumber !== '') payload.taxNumber = data.taxNumber;
    if (data.baseCurrencyId != null) payload.baseCurrencyId = data.baseCurrencyId;
    if (data.fiscalYearStart != null && data.fiscalYearStart !== '') payload.fiscalYearStart = data.fiscalYearStart;
    if (data.fiscalYearEnd != null && data.fiscalYearEnd !== '') payload.fiscalYearEnd = data.fiscalYearEnd;
    if (data.chartOfAccountsId != null) payload.chartOfAccountsId = data.chartOfAccountsId;
    if (!(payload.companyArName as string).trim()) throw new Error('اسم الشركة (عربي) مطلوب');
    const response = await apiRequest<CompanyUpdateResponse>(`/Companies/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل تحديث الشركة');
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف الشركة مطلوب للحذف');
    const response = await apiRequest<CompanyDeleteResponse>(`/Companies/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل حذف الشركة');
  },
};
