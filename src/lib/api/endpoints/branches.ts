/**
 * API الفروع - GET/POST/PUT/DELETE /Branches
 */
import { apiRequest } from '../client';

export interface Branch {
  id: number;
  branchId: number;
  branchName: string;
  brandId: number;
  location?: string;
  phone?: string;
  numberof?: string;
  numberDF?: string;
  numberOFF?: string;
  status: boolean;
  series?: number;
  branchCode?: string;
  createdAt?: string;
}

export interface CreateBranchData {
  branchId?: number;
  branchName: string;
  brandId: number;
  location?: string;
  phone?: string;
  numberof?: string;
  numberDF?: string;
  numberOFF?: string;
  status?: boolean;
  series?: number;
  branchCode?: string;
}

export interface UpdateBranchData extends CreateBranchData {
  id: number;
}

interface BranchListResponse {
  success: boolean;
  message: string;
  data: Branch[];
}

interface BranchCreateResponse {
  success: boolean;
  message: string;
  data: Branch;
}

interface BranchUpdateResponse {
  success: boolean;
  message: string;
  data: Branch;
  errors?: string[];
}

interface BranchDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const branchesApi = {
  async getAll(): Promise<Branch[]> {
    const response = await apiRequest<BranchListResponse>('/Branches');
    return response.data || [];
  },

  async create(data: CreateBranchData): Promise<Branch> {
    const payload: Record<string, unknown> = {
      branchId: data.branchId !== undefined ? data.branchId : 0,
      status: data.status !== undefined ? data.status : true,
      series: data.series !== undefined ? data.series : 0,
      branchName: data.branchName,
      brandId: data.brandId,
      ...(data.location && { location: data.location }),
      ...(data.phone && { phone: data.phone }),
      ...(data.branchCode && { branchCode: data.branchCode }),
    };
    if (data.numberDF) payload.numberof = data.numberDF;
    delete payload.numberDF;
    delete payload.numberOFF;

    const response = await apiRequest<BranchCreateResponse>('/Branches', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء الفرع');
    }
    return response.data;
  },

  async update(id: number, data: CreateBranchData): Promise<Branch> {
    const payload: Record<string, unknown> = {
      id,
      branchId: data.branchId !== undefined ? data.branchId : 0,
      status: data.status !== undefined ? data.status : true,
      series: data.series !== undefined ? data.series : 0,
      branchName: data.branchName,
      brandId: data.brandId,
      ...(data.location && { location: data.location }),
      ...(data.phone && { phone: data.phone }),
      ...(data.branchCode && { branchCode: data.branchCode }),
    };
    if (data.numberDF) payload.numberOf = data.numberDF;
    else if (data.numberof) payload.numberOf = data.numberof;
    delete payload.numberDF;
    delete payload.numberOFF;

    const response = await apiRequest<BranchUpdateResponse>(`/Branches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث الفرع');
    }
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (!id) throw new Error('معرف الفرع مطلوب للحذف');
    const response = await apiRequest<BranchDeleteResponse>(`/Branches/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل حذف الفرع');
    }
  },
};
