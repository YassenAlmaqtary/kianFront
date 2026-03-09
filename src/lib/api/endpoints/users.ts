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

/** تطبيع بيانات المستخدم من الـ API (قد يأتي branchId باسم آخر أو ككائن) */
function normalizeUser(raw: Record<string, unknown>): ApiUser {
  const branchId =
    Number((raw.branchId as number) ?? (raw as { branch?: { id?: number } }).branch?.id ?? (raw.defaultBranchId as number) ?? 0) ||
    0;
  return {
    userId: Number(raw.userId),
    userName: String(raw.userName ?? ''),
    typeId: Number(raw.typeId ?? 0),
    stockId: Number(raw.stockId ?? 0),
    rb7h: Number(raw.rb7h ?? 0),
    branchId,
    roleId: raw.roleId != null ? Number(raw.roleId) : null,
    employeeId: raw.employeeId != null ? Number(raw.employeeId) : null,
  };
}

export const usersApi = {
  async getAll(): Promise<ApiUser[]> {
    const response = await apiRequest<UserListResponse>('/Users');
    if (!response.success || !response.data) throw new Error(response.message || 'فشل جلب المستخدمين');
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map((u) => normalizeUser(u as Record<string, unknown>));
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
