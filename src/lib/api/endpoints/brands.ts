/**
 * API البراندات - GET/POST/PUT/DELETE /Brands
 */
import { apiRequest } from '../client';

export interface Brand {
  brandId: number;
  brandArName: string;
  brandEnName: string;
  details: string;
  companyId: number;
  status: boolean;
  userId: number;
  factoryInsertId: number;
  createdAt: string;
}

export interface CreateBrandData {
  brandArName: string;
  brandEnName: string;
  details?: string;
  companyId: number;
  status: boolean;
  userId: number;
  factoryInsertId?: number;
}

interface BrandListResponse {
  success: boolean;
  message: string;
  data: Brand[];
}

interface BrandCreateResponse {
  success: boolean;
  message: string;
  data: Brand;
}

interface BrandUpdateResponse {
  success: boolean;
  message: string;
  data: Brand;
}

export const brandsApi = {
  async getAll(): Promise<Brand[]> {
    const response = await apiRequest<Brand[] | BrandListResponse>('/Brands');
    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      const listResponse = response as BrandListResponse;
      if (!listResponse.success) throw new Error(listResponse.message || 'فشل جلب البراندات');
      if (!listResponse.data) return [];
      return listResponse.data;
    }
    return [];
  },

  async create(data: CreateBrandData): Promise<Brand> {
    const brandArName = (data.brandArName?.trim() || '').toString();
    const brandEnName = (data.brandEnName?.trim() || '').toString();
    if (!brandArName) throw new Error('اسم البراند بالعربية مطلوب');
    if (!brandEnName) throw new Error('اسم البراند بالإنجليزية مطلوب');
    const payload = {
      BrandArName: brandArName,
      BrandEnName: brandEnName,
      Details: (data.details?.trim() || '').toString(),
      CompanyId: data.companyId !== undefined && data.companyId !== null ? Number(data.companyId) : 0,
      Status: data.status !== undefined ? Boolean(data.status) : true,
      UserId: data.userId !== undefined && data.userId !== null ? Number(data.userId) : 0,
      FactoryInsertId: data.factoryInsertId !== undefined && data.factoryInsertId !== null ? Number(data.factoryInsertId) : 0,
    };
    const response = await apiRequest<BrandCreateResponse>('/Brands', { method: 'POST', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل إنشاء البراند');
    return response.data;
  },

  async update(id: number, data: CreateBrandData): Promise<Brand> {
    if (id === undefined || id === null) throw new Error('معرف البراند مطلوب للتحديث');
    const brandArName = (data.brandArName?.trim() || '').toString();
    const brandEnName = (data.brandEnName?.trim() || '').toString();
    if (!brandArName) throw new Error('اسم البراند بالعربية مطلوب');
    if (!brandEnName) throw new Error('اسم البراند بالإنجليزية مطلوب');
    const payload = {
      BrandArName: brandArName,
      BrandEnName: brandEnName,
      Details: (data.details?.trim() || '').toString(),
      CompanyId: data.companyId !== undefined && data.companyId !== null ? Number(data.companyId) : 0,
      Status: data.status !== undefined ? Boolean(data.status) : true,
      UserId: data.userId !== undefined && data.userId !== null ? Number(data.userId) : 0,
      FactoryInsertId: data.factoryInsertId !== undefined && data.factoryInsertId !== null ? Number(data.factoryInsertId) : 0,
    };
    const response = await apiRequest<BrandUpdateResponse>(`/Brands/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل تحديث البراند');
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف البراند مطلوب للحذف');
    const response = await apiRequest<{ success: boolean; message: string }>(`/Brands/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل حذف البراند');
  },
};
