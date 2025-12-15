/**
 * API Client للاتصال بالخادم الخلفي
 * يستبدل Supabase بالاتصال المباشر بـ SQL Server عبر API
 */

// العنوان الافتراضي للـ API (يمكن تغييره من ملف env)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7209/api';

/**
 * تنفيذ طلب API
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // إضافة التوكن إذا كان موجوداً
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers = {
      ...config.headers,
      'Authorization': `Bearer ${token}`,
    };
  }

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'حدث خطأ' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}

// ============================================
// Authentication API
// ============================================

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
  /**
   * تسجيل الدخول
   */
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

    // حفظ التوكن
    localStorage.setItem('auth_token', auth.token);
    localStorage.setItem('user', JSON.stringify(auth.user));

    return auth;
  },

  /**
   * تسجيل مستخدم جديد
   */
  async register(_data: RegisterData): Promise<AuthResponse> {
    // مسار التسجيل غير متاح حاليًا في الـ API الجديد
    throw new Error('التسجيل غير متاح عبر الواجهة حالياً');
  },

  /**
   * تسجيل الخروج
   */
  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  },

  /**
   * الحصول على المستخدم الحالي
   */
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};

// ============================================
// Invoices API
// ============================================

export interface Invoice {
  id: string;
  invoice_number: string;
  type: 'sale' | 'purchase';
  customer_id?: string;
  supplier_id?: string;
  total: number;
  status: string;
  created_at: string;
  items?: any[];
}

export interface CreateInvoiceData {
  organization_id: string;
  customer_id?: string;
  supplier_id?: string;
  type: 'sale' | 'purchase';
  total: number;
  items: any[];
}

export const invoicesApi = {
  /**
   * الحصول على جميع الفواتير
   */
  async getAll(type?: string, organization_id?: string): Promise<Invoice[]> {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (organization_id) params.append('organization_id', organization_id);
    
    const query = params.toString();
    return apiRequest<Invoice[]>(`/invoices${query ? `?${query}` : ''}`);
  },

  /**
   * الحصول على فاتورة واحدة
   */
  async getById(id: string): Promise<Invoice> {
    return apiRequest<Invoice>(`/invoices/${id}`);
  },

  /**
   * إنشاء فاتورة جديدة
   */
  async create(data: CreateInvoiceData): Promise<{ message: string; invoice: Invoice }> {
    return apiRequest<{ message: string; invoice: Invoice }>('/invoices', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ============================================
// Products API
// ============================================

export interface Product {
  id: string;
  name: string;
  sku?: string;
  price: number;
  stock: number;
  category_id?: string;
  organization_id: string;
}

export const productsApi = {
  /**
   * الحصول على جميع المنتجات
   */
  async getAll(organization_id?: string, category_id?: string): Promise<Product[]> {
    const params = new URLSearchParams();
    if (organization_id) params.append('organization_id', organization_id);
    if (category_id) params.append('category_id', category_id);
    
    const query = params.toString();
    return apiRequest<Product[]>(`/products${query ? `?${query}` : ''}`);
  },
};

// ============================================
// Customers API
// ============================================

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  organization_id: string;
}

export const customersApi = {
  /**
   * الحصول على جميع العملاء
   */
  async getAll(organization_id?: string): Promise<Customer[]> {
    const params = new URLSearchParams();
    if (organization_id) params.append('organization_id', organization_id);
    
    const query = params.toString();
    return apiRequest<Customer[]>(`/customers${query ? `?${query}` : ''}`);
  },
};


