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

export interface ApiLoginResponse {
  success: boolean;
  message: string;
  data: {
    userId: number;
    userName: string;
    token: string;
    refreshToken?: string;
    tokenExpiration?: string;
    roleId?: string | null;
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

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiRequest<ApiLoginResponse>('/Auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (!response.success || !response.data?.token) {
      throw new Error(response.message || 'فشل تسجيل الدخول');
    }
    const user: User = {
      id: String(response.data.userId),
      userName: response.data.userName,
      full_name: response.data.userName,
      role: response.data.roleId ?? null,
    };
    const auth: AuthResponse = { user, token: response.data.token };
    localStorage.setItem('auth_token', auth.token);
    localStorage.setItem('user', JSON.stringify(auth.user));
    return auth;
  },

  async register(_data: RegisterData): Promise<AuthResponse> {
    throw new Error('التسجيل غير متاح عبر الواجهة حالياً');
  },

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};
