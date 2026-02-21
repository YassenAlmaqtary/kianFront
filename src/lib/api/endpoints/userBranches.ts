/**
 * API ربط المستخدم بالفرع والدور - UserBranches
 * GET  /api/UserBranches/users/{userId}
 * POST /api/UserBranches (body: userId, branchId, roleId, isDefault)
 * POST /api/UserBranches/assign (بديل لإنشاء الربط)
 * DELETE /api/UserBranches/{id}
 */
import { apiRequest } from '../client';

export interface UserBranchDto {
  userBranchId: number;
  userId: number;
  userName: string;
  branchId: number;
  branchName: string;
  roleId: number;
  roleName: string;
  isDefault: boolean;
  createdDate?: string;
}

export interface CreateUserBranchData {
  userId: number;
  branchId: number;
  roleId: number;
  isDefault: boolean;
}

interface UserBranchesListResponse {
  message?: string;
  data: UserBranchDto[];
  errors?: string[];
}

interface UserBranchSingleResponse {
  success?: boolean;
  message?: string;
  data: UserBranchDto;
  errors?: string[];
}

export const userBranchesApi = {
  /**
   * جلب فروع المستخدم والأدوار المرتبطة - GET /api/UserBranches/users/{userId}
   */
  async getByUserId(userId: number): Promise<UserBranchDto[]> {
    const response = await apiRequest<UserBranchesListResponse>(`/UserBranches/users/${userId}`);
    const data = response.data ?? (response as { data?: UserBranchDto[] }).data;
    return Array.isArray(data) ? data : [];
  },

  /**
   * إنشاء ربط مستخدم-فرع-دور - POST /api/UserBranches
   */
  async create(payload: CreateUserBranchData): Promise<UserBranchDto> {
    const response = await apiRequest<UserBranchSingleResponse>('/UserBranches', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const data = (response as { data?: UserBranchDto }).data;
    if (!data) throw new Error((response as { message?: string }).message || 'فشل إنشاء الربط');
    return data;
  },

  /**
   * إنشاء ربط عبر assign - POST /api/UserBranches/assign
   */
  async assign(payload: CreateUserBranchData): Promise<UserBranchDto> {
    const response = await apiRequest<UserBranchSingleResponse>('/UserBranches/assign', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const data = (response as { data?: UserBranchDto }).data;
    if (!data) throw new Error((response as { message?: string }).message || 'فشل تعيين الربط');
    return data;
  },

  /**
   * حذف ربط - DELETE /api/UserBranches/{id}
   */
  async delete(userBranchId: number): Promise<void> {
    const response = await apiRequest<{ success?: boolean; message?: string }>(
      `/UserBranches/${userBranchId}`,
      { method: 'DELETE' }
    );
    if ((response as { success?: boolean }).success === false) {
      throw new Error((response as { message?: string }).message || 'فشل حذف الربط');
    }
  },
};
