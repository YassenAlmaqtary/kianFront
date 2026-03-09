/**
 * API المصادقة - تسجيل الدخول والخروج
 */
import { apiRequest } from '../client';

export interface LoginCredentials {
  userName: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  role?: string;
}

/** عنصر من مصفوفة branches في استجابة تسجيل الدخول (دور + فرع للمستخدم) */
export interface LoginUserBranchRole {
  userBranchId: number;
  userId: number;
  userName?: string;
  branchId: number;
  branchName: string;
  roleId: number;
  roleName: string;
  isDefault: boolean;
  createdDate?: string;
}

export interface ApiLoginResponse {
  success: boolean;
  message: string;
  data: {
    userId: number;
    userName: string;
    token: string;
    refreshToken?: string;
    tokenExpiration?: string;
    roleId?: number | string | null;
    branches?: LoginUserBranchRole[];
  };
  errors?: string[];
}

export interface User {
  id: string;
  userName?: string;
  email?: string;
  full_name: string;
  role?: string | null;
}

export interface AuthResponse {
  user: User;
  token: string;
}

/** نتيجة تسجيل الدخول عندما يكون للمستخدم أكثر من دور ويجب اختيار دور للدخول */
export interface LoginRequiresRoleSelection {
  requiresRoleSelection: true;
  token: string;
  branches: LoginUserBranchRole[];
  userInfo: { userId: number; userName: string };
}

export type LoginResult = AuthResponse | LoginRequiresRoleSelection;

const SELECTED_BRANCH_KEY = 'selected_user_branch';

function buildUser(data: ApiLoginResponse['data'], selectedBranch?: LoginUserBranchRole | null): User {
  const role = selectedBranch
    ? String(selectedBranch.roleId)
    : (data.roleId != null ? String(data.roleId) : null);
  return {
    id: String(data.userId),
    userName: data.userName,
    full_name: data.userName,
    role,
  };
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<LoginResult> {
    const response = await apiRequest<ApiLoginResponse>('/Auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (!response.success || !response.data?.token) {
      throw new Error(response.message || 'فشل تسجيل الدخول');
    }
    const data = response.data;
    const branches = data.branches ?? [];
    const token = data.token;

    localStorage.setItem('auth_token', token);

    if (branches.length > 1) {
      return {
        requiresRoleSelection: true,
        token,
        branches,
        userInfo: { userId: data.userId, userName: data.userName },
      };
    }

    const selectedBranch = branches.length === 1 ? branches[0] : null;
    const user = buildUser(data, selectedBranch);
    localStorage.setItem('user', JSON.stringify(user));
    if (selectedBranch) {
      localStorage.setItem(SELECTED_BRANCH_KEY, JSON.stringify(selectedBranch));
    } else {
      localStorage.removeItem(SELECTED_BRANCH_KEY);
    }
    return { user, token };
  },

  /** إكمال تسجيل الدخول بعد اختيار الدور (عند وجود أكثر من دور) */
  completeLoginWithRole(selectedBranch: LoginUserBranchRole, userInfo: { userId: number; userName: string }): AuthResponse {
    const user: User = {
      id: String(userInfo.userId),
      userName: userInfo.userName,
      full_name: userInfo.userName,
      role: String(selectedBranch.roleId),
    };
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem(SELECTED_BRANCH_KEY, JSON.stringify(selectedBranch));
    const token = localStorage.getItem('auth_token') || '';
    return { user, token };
  },

  getSelectedBranch(): LoginUserBranchRole | null {
    const raw = localStorage.getItem(SELECTED_BRANCH_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  async register(_data: RegisterData): Promise<AuthResponse> {
    throw new Error('التسجيل غير متاح عبر الواجهة حالياً');
  },

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem(SELECTED_BRANCH_KEY);
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};
