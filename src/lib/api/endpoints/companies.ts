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
}

export interface CreateCompanyData {
  companyArName: string;
  companyEnName?: string;
  websiteAddress?: string;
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
    const payload = {
      companyArName: data.companyArName.trim(),
      companyEnName: data.companyEnName?.trim() || '',
      websiteAddress: data.websiteAddress?.trim() || '',
    };
    if (!payload.companyArName.trim()) throw new Error('اسم الشركة (عربي) مطلوب');
    const response = await apiRequest<CompanyCreateResponse>('/Companies', { method: 'POST', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل إنشاء الشركة');
    return response.data;
  },

  async update(id: number, data: CreateCompanyData): Promise<Company> {
    if (id === undefined || id === null) throw new Error('معرف الشركة مطلوب للتحديث');
    const payload = {
      companyId: id,
      companyArName: data.companyArName.trim(),
      companyEnName: data.companyEnName?.trim() || '',
      websiteAddress: data.websiteAddress?.trim() || '',
    };
    if (!payload.companyArName.trim()) throw new Error('اسم الشركة (عربي) مطلوب');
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
