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
  /** حقول إضافية من API الحديثة */
  fullName?: string;
  email?: string;
  phone?: string;
  isActive?: boolean;
}

export interface CreateUserData {
  userName: string;
  userPassword: string;
  fullName?: string;
  email?: string;
  phone?: string;
  employeeId?: number | null;
  isActive?: boolean;
  /** للربط عبر /UserBranches بعد إنشاء المستخدم — لا يُرسل في POST /Users */
  branchId?: number;
  roleId?: number | null;
  /** حقول قديمة قد تُعاد من GET — للعرض فقط */
  typeId?: number;
  stockId?: number;
  rb7h?: number;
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
    fullName: raw.fullName != null ? String(raw.fullName) : undefined,
    email: raw.email != null ? String(raw.email) : undefined,
    phone: raw.phone != null ? String(raw.phone) : undefined,
    isActive: raw.isActive !== undefined ? Boolean(raw.isActive) : undefined,
  };
}

export const usersApi = {
  async getAll(): Promise<ApiUser[]> {
    const response = await apiRequest<UserListResponse>('/Users');
    if (!response.success || !response.data) throw new Error(response.message || 'فشل جلب المستخدمين');
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map((u) => normalizeUser(u as unknown as Record<string, unknown>));
  },

  async create(data: CreateUserData): Promise<ApiUser> {
    const empId = data.employeeId != null && data.employeeId !== 0 ? Number(data.employeeId) : 0;
    const payload = {
      userName: data.userName.trim(),
      userPassword: data.userPassword,
      fullName: (data.fullName ?? '').trim(),
      email: (data.email ?? '').trim(),
      phone: (data.phone ?? '').trim(),
      employeeId: empId,
      isActive: data.isActive !== false,
    };
    const response = await apiRequest<UserCreateResponse>('/Users', { method: 'POST', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل إنشاء المستخدم');
    return normalizeUser(response.data as unknown as Record<string, unknown>);
  },

  async update(id: number, data: CreateUserData): Promise<ApiUser> {
    if (id === undefined || id === null) throw new Error('معرف المستخدم مطلوب للتحديث');
    const empId = data.employeeId != null && data.employeeId !== 0 ? Number(data.employeeId) : 0;
    const payload: Record<string, unknown> = {
      userId: id,
      userName: data.userName.trim(),
      fullName: (data.fullName ?? '').trim(),
      email: (data.email ?? '').trim(),
      phone: (data.phone ?? '').trim(),
      employeeId: empId,
      isActive: data.isActive !== false,
    };
    if (data.userPassword?.trim()) payload.userPassword = data.userPassword;
    const response = await apiRequest<UserUpdateResponse>(`/Users/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    if (!response.success || !response.data) throw new Error(response.message || 'فشل تحديث المستخدم');
    return normalizeUser(response.data as unknown as Record<string, unknown>);
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) throw new Error('معرف المستخدم مطلوب للحذف');
    const response = await apiRequest<UserDeleteResponse>(`/Users/${id}`, { method: 'DELETE' });
    if (!response.success) throw new Error(response.message || 'فشل حذف المستخدم');
  },
};
