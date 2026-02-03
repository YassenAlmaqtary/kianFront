/**
 * API المستخدمين - GET/POST/PUT/DELETE /Users
 */
import { apiRequest } from '../client';

export interface ApiUser {
  userId: number;
  userName: string;
  typeId: number;
  stockId: number;
  rb7h: number;
  branchId: number;
  roleId: number | null;
  employeeId: number | null;
}

export interface CreateUserData {
  userName: string;
  userPassword: string;
  typeId: number;
  stockId: number;
  rb7h: number;
  branchId: number;
  roleId?: number | null;
  employeeId?: number | null;
}

interface UserListResponse {
  success: boolean;
  message: string;
  data: ApiUser[];
}

interface UserCreateResponse {
  success: boolean;
  message: string;
  data: ApiUser;
}

interface UserUpdateResponse {
  success: boolean;
  message: string;
  data: ApiUser;
  errors?: string[];
}

interface UserDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const usersApi = {
  async getAll(): Promise<ApiUser[]> {
    const response = await apiRequest<UserListResponse>('/Users');
    if (!response.success || !response.data) throw new Error(response.message || 'فشل جلب المستخدمين');
    return response.data;
  },

  async create(data: CreateUserData): Promise<ApiUser> {
    const payload = {
      userName: data.userName.trim(),
      userPassword: data.userPassword,
      typeId: Number(data.typeId) || 0,
      stockId: Number(data.stockId) || 0,
      rb7h: Number(data.rb7h) || 0,
      branchId: Number(data.branchId) || 0,
      roleId: data.roleId !== undefined ? (data.roleId === null ? null : Number(data.roleId)) : null,
      employeeId: data.employeeId !== undefined ? (data.employeeId === null ? null : Number(data.employeeId)) : null,
    };
    const response = await apiRequest<UserCreateResponse>('/Users', { method: 'POST', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل إنشاء المستخدم');
    return response.data;
  },

  async update(id: number, data: CreateUserData): Promise<ApiUser> {
    if (id === undefined || id === null) throw new Error('معرف المستخدم مطلوب للتحديث');
    const payload = {
      userId: id,
      userName: data.userName.trim(),
      userPassword: data.userPassword,
      typeId: Number(data.typeId) || 0,
      stockId: Number(data.stockId) || 0,
      rb7h: Number(data.rb7h) || 0,
      branchId: Number(data.branchId) || 0,
      roleId: data.roleId !== undefined ? (data.roleId === null ? null : Number(data.roleId)) : null,
      employeeId: data.employeeId !== undefined ? (data.employeeId === null ? null : Number(data.employeeId)) : null,
    };
    const response = await apiRequest<UserUpdateResponse>(`/Users/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل تحديث المستخدم');
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف المستخدم مطلوب للحذف');
    const response = await apiRequest<UserDeleteResponse>(`/Users/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل حذف المستخدم');
  },
};
