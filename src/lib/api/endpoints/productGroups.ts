/**
 * API مجموعات المنتجات (الأصناف) - GET/POST/PUT/DELETE /ProductsGroups
 */
import { apiRequest } from '../client';

export interface ProductGroup {
  groupId: number;
  groupName: string;
  status: boolean;
  arrayShow: number;
}

export interface CreateProductGroupData {
  groupName: string;
  status?: boolean;
  arrayShow?: number;
}

interface ProductGroupListResponse {
  success: boolean;
  message: string;
  data: ProductGroup[];
}

interface ProductGroupSingleResponse {
  success: boolean;
  message: string;
  data: ProductGroup;
  errors?: string[];
}

export const productGroupsApi = {
  async getAll(): Promise<ProductGroup[]> {
    const response = await apiRequest<ProductGroup[] | ProductGroupListResponse>('/ProductsGroups');

    if (Array.isArray(response)) return response;

    if (response && typeof response === 'object' && 'data' in response) {
      const listResponse = response as ProductGroupListResponse;
      if (!listResponse.success) {
        throw new Error(listResponse.message || 'فشل جلب مجموعات المنتجات');
      }
      if (!listResponse.data) return [];
      return listResponse.data;
    }

    return [];
  },

  async getById(id: number): Promise<ProductGroup> {
    const response = await apiRequest<ProductGroup | ProductGroupSingleResponse>(`/ProductsGroups/${id}`);

    if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
      const singleResponse = response as ProductGroupSingleResponse;
      if (!singleResponse.success) {
        throw new Error(singleResponse.message || 'فشل جلب مجموعة المنتجات');
      }
      return singleResponse.data;
    }

    return response as ProductGroup;
  },

  async create(data: CreateProductGroupData): Promise<ProductGroup> {
    const response = await apiRequest<ProductGroup | ProductGroupSingleResponse>('/ProductsGroups', {
      method: 'POST',
      body: JSON.stringify({
        groupName: data.groupName,
        status: data.status !== undefined ? data.status : true,
        arrayShow: data.arrayShow || 0,
      }),
    });

    if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
      const singleResponse = response as ProductGroupSingleResponse;
      if (!singleResponse.success) {
        throw new Error(singleResponse.message || 'فشل إنشاء مجموعة المنتجات');
      }
      return singleResponse.data;
    }

    return response as ProductGroup;
  },

  async update(id: number, data: CreateProductGroupData): Promise<ProductGroup> {
    const response = await apiRequest<ProductGroup | ProductGroupSingleResponse>(`/ProductsGroups/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        groupId: id,
        groupName: data.groupName,
        status: data.status !== undefined ? data.status : true,
        arrayShow: data.arrayShow || 0,
      }),
    });

    if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
      const singleResponse = response as ProductGroupSingleResponse;
      if (!singleResponse.success) {
        throw new Error(singleResponse.message || 'فشل تحديث مجموعة المنتجات');
      }
      return singleResponse.data;
    }

    return response as ProductGroup;
  },

  async delete(id: number): Promise<void> {
    await apiRequest<void>(`/ProductsGroups/${id}`, {
      method: 'DELETE',
    });
  },
};
