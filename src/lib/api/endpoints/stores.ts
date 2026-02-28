/**
 * API المخازن - GET/POST/PUT/DELETE /Stores
 */
import { apiRequest } from '../client';

export interface Store {
  storeId: number;
  storeName: string;
  status: boolean;
  locationStore: string;
  branchId: number;
  userId: number;
  orderNumber: string;
  dateCreated?: string;
}

export interface CreateStoreData {
  storeName: string;
  status: boolean;
  locationStore: string;
  branchId: number;
  userId: number;
  orderNumber: string;
}

interface StoreListResponse {
  success: boolean;
  message: string;
  data: Store[];
}

interface StoreCreateResponse {
  success: boolean;
  message: string;
  data: Store;
}

interface StoreUpdateResponse {
  success: boolean;
  message: string;
  data: Store;
  errors?: string[];
}

interface StoreDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const storesApi = {
  async getAll(): Promise<Store[]> {
    const response = await apiRequest<StoreListResponse>('/Stores');
    if (!response.success || !response.data) throw new Error(response.message || 'فشل جلب المخازن');
    return response.data;
  },

  /** جلب المخازن المرتبطة بفرع معيّن */
  async getByBranchId(branchId: number): Promise<Store[]> {
    if (branchId == null || branchId === 0) return [];
    const response = await apiRequest<StoreListResponse>(`/Stores/branch/${branchId}`);
    if (!response.success || !response.data) return [];
    return response.data;
  },

  async create(data: CreateStoreData): Promise<Store> {
    const payload = {
      storeName: data.storeName.trim(),
      status: data.status !== undefined ? data.status : true,
      locationStore: data.locationStore.trim(),
      branchId: Number(data.branchId) || 0,
      userId: Number(data.userId) || 0,
      orderNumber: data.orderNumber.trim(),
    };
    const response = await apiRequest<StoreCreateResponse>('/Stores', { method: 'POST', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل إنشاء المخزن');
    return response.data;
  },

  async update(id: number, data: CreateStoreData): Promise<Store> {
    if (id === undefined || id === null) throw new Error('معرف المخزن مطلوب للتحديث');
    const payload = {
      storeId: id,
      storeName: data.storeName.trim(),
      status: data.status !== undefined ? data.status : true,
      locationStore: data.locationStore.trim(),
      branchId: Number(data.branchId) || 0,
      userId: Number(data.userId) || 0,
      orderNumber: data.orderNumber.trim(),
    };
    const response = await apiRequest<StoreUpdateResponse>(`/Stores/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل تحديث المخزن');
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف المخزن مطلوب للحذف');
    const response = await apiRequest<StoreDeleteResponse>(`/Stores/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل حذف المخزن');
  },
};
