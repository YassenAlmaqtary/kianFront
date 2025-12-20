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
    // تسجيل للتحقق (يمكن حذفه لاحقاً)
    console.log('🔑 Token found, sending request to:', url);
  } else {
    console.warn('⚠️ No auth token found in localStorage. API request may fail if authentication is required.');
  }

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch {
        // إذا لم يكن JSON، استخدم نص الخطأ
        const text = await response.text().catch(() => '');
        errorMessage = text || errorMessage;
      }
      
      console.error(`API Error [${response.status}]:`, errorMessage, 'URL:', url);
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error: any) {
    // إذا كان الخطأ من CORS أو network
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      console.error('Network/CORS Error:', error);
      throw new Error('فشل الاتصال بالخادم. تأكد من أن الـ API يعمل وأن CORS مفعّل.');
    }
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
 
// ============================================
// Branches / Companies API (SQL Server)
// ============================================

export interface Branch {
  id: number;
  branchId: number;
  branchName: string;
  brandId: number;
  location?: string;
  phone?: string;
  numberof?: string; // من Swagger: "numberof"
  numberDF?: string; // للتوافق مع البيانات القديمة
  numberOFF?: string; // للتوافق مع البيانات القديمة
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
  numberof?: string; // الحقل الصحيح من API
  numberDF?: string; // للتوافق
  numberOFF?: string; // للتوافق
  status?: boolean;
  series?: number;
  branchCode?: string;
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

export interface UpdateBranchData extends CreateBranchData {
  id: number;
}

export const branchesApi = {
  /**
   * جلب جميع الفروع من API
   * GET https://localhost:7209/api/Branches
   */
  async getAll(): Promise<Branch[]> {
    const response = await apiRequest<BranchListResponse>('/Branches');
    return response.data || [];
  },

  /**
   * إنشاء فرع جديد عبر API
   * POST https://localhost:7209/api/Branches
   */
  async create(data: CreateBranchData): Promise<Branch> {
    // تحويل numberDF إلى numberof إذا كان موجوداً (للتوافق مع API)
    const payload: any = {
      branchId: data.branchId !== undefined ? data.branchId : 0,
      status: data.status !== undefined ? data.status : true,
      series: data.series !== undefined ? data.series : 0,
      branchName: data.branchName,
      brandId: data.brandId,
      ...(data.location && { location: data.location }),
      ...(data.phone && { phone: data.phone }),
      ...(data.branchCode && { branchCode: data.branchCode }),
    };
    
    // إذا كان numberDF موجوداً، استخدمه كـ numberof
    if (data.numberDF) {
      payload.numberof = data.numberDF;
    }
    
    // حذف الحقول غير المطلوبة من API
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

  /**
   * تحديث فرع موجود عبر API
   * PUT https://localhost:7209/api/Branches/{id}
   */
  async update(id: number, data: CreateBranchData): Promise<Branch> {
    // تحويل numberDF إلى numberOf إذا كان موجوداً (للتوافق مع API)
    // من Swagger: PUT /api/Branches/{id} - id في URL و body يحتوي على جميع الحقول بما فيها id
    const payload: any = {
      id: id, // من Swagger: id موجود في body أيضاً
      branchId: data.branchId !== undefined ? data.branchId : 0,
      status: data.status !== undefined ? data.status : true,
      series: data.series !== undefined ? data.series : 0,
      branchName: data.branchName,
      brandId: data.brandId,
      ...(data.location && { location: data.location }),
      ...(data.phone && { phone: data.phone }),
      ...(data.branchCode && { branchCode: data.branchCode }),
    };
    
    // إذا كان numberDF موجوداً، استخدمه كـ numberOf (في PUT)
    if (data.numberDF) {
      payload.numberOf = data.numberDF;
    } else if (data.numberof) {
      payload.numberOf = data.numberof;
    }
    
    // حذف الحقول غير المطلوبة من API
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
};

// ============================================
// Currencies API
// ============================================

export interface Currency {
  id: number;
  code: string;
  name: string;
  nameEn?: string;
  symbol: string;
  exchangeRate: number;
  isBase: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCurrencyData {
  code: string;
  name: string;
  nameEn?: string;
  symbol: string;
  exchangeRate?: number;
  isBase?: boolean;
  isActive?: boolean;
}

interface CurrencyListResponse {
  success: boolean;
  message: string;
  data: Currency[];
}

interface CurrencyCreateResponse {
  success: boolean;
  message: string;
  data: Currency;
}

interface CurrencyUpdateResponse {
  success: boolean;
  message: string;
  data: Currency;
  errors?: string[];
}

export const currenciesApi = {
  /**
   * جلب جميع العملات من API
   * GET https://localhost:7209/api/Currencies
   */
  async getAll(): Promise<Currency[]> {
    const response = await apiRequest<CurrencyListResponse>('/Currencies');
    return response.data || [];
  },

  /**
   * إنشاء عملة جديدة عبر API
   * POST https://localhost:7209/api/Currencies
   */
  async create(data: CreateCurrencyData): Promise<Currency> {
    const payload: any = {
      code: data.code,
      name: data.name,
      symbol: data.symbol,
      exchangeRate: data.exchangeRate !== undefined ? data.exchangeRate : 1.0,
      isBase: data.isBase !== undefined ? data.isBase : false,
      isActive: data.isActive !== undefined ? data.isActive : true,
      ...(data.nameEn && { nameEn: data.nameEn }),
    };
    
    const response = await apiRequest<CurrencyCreateResponse>('/Currencies', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء العملة');
    }

    return response.data;
  },

  /**
   * تحديث عملة موجودة عبر API
   * PUT https://localhost:7209/api/Currencies/{id}
   */
  async update(id: number, data: CreateCurrencyData): Promise<Currency> {
    const payload: any = {
      id: id,
      code: data.code,
      name: data.name,
      symbol: data.symbol,
      exchangeRate: data.exchangeRate !== undefined ? data.exchangeRate : 1.0,
      isBase: data.isBase !== undefined ? data.isBase : false,
      isActive: data.isActive !== undefined ? data.isActive : true,
      ...(data.nameEn && { nameEn: data.nameEn }),
    };
    
    const response = await apiRequest<CurrencyUpdateResponse>(`/Currencies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث العملة');
    }

    return response.data;
  },
};

