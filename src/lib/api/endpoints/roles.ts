/**
 * API الأدوار - Roles
 * GET /api/Roles
 * GET /api/Roles/{id}
 * POST /api/Roles
 * PUT /api/Roles/{id}
 * DELETE /api/Roles/{id}
 */
import { apiRequest } from '../client';
import type { ApiResponse } from '../client';

/** عنصر دور من الـ API */
export interface ApiRole {
  roleId: number;
  roleName: string;
  description: string;
  isSystem: boolean;
}

interface RolesListResponse {
  success: boolean;
  message: string;
  data: ApiRole[];
}

interface RoleSingleResponse {
  success: boolean;
  message: string;
  data: ApiRole;
  errors?: string[];
}

/** بيانات إنشاء دور */
export interface CreateRoleData {
  roleName: string;
  description: string;
}

/** بيانات تحديث دور */
export interface UpdateRoleData {
  roleName: string;
  description: string;
}

export const rolesApi = {
  /**
   * جلب جميع الأدوار
   * GET /api/Roles
   */
  async getAll(): Promise<ApiRole[]> {
    const response = await apiRequest<RolesListResponse>('/Roles');
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل جلب الأدوار');
    }
    return response.data;
  },

  /**
   * جلب دور بالمعرّف
   * GET /api/Roles/{id}
   */
  async getById(id: number): Promise<ApiRole> {
    const response = await apiRequest<RoleSingleResponse>(`/Roles/${id}`);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل جلب الدور');
    }
    return response.data;
  },

  /**
   * إنشاء دور جديد
   * POST /api/Roles
   */
  async create(data: CreateRoleData): Promise<ApiRole> {
    const response = await apiRequest<RoleSingleResponse>('/Roles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء الدور');
    }
    return response.data;
  },

  /**
   * تحديث دور
   * PUT /api/Roles/{id}
   */
  async update(id: number, data: UpdateRoleData): Promise<ApiRole> {
    const response = await apiRequest<RoleSingleResponse>(`/Roles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث الدور');
    }
    return response.data;
  },

  /**
   * حذف دور
   * DELETE /api/Roles/{id}
   */
  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<boolean | object>>(`/Roles/${id}`, {
      method: 'DELETE',
    });
    if (!(response as { success?: boolean }).success) {
      throw new Error((response as { message?: string }).message || 'فشل حذف الدور');
    }
  },
};
