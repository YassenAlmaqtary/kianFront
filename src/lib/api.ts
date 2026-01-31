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
      let errorDetails: any = null;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
        errorDetails = errorData;
      } catch {
        // إذا لم يكن JSON، استخدم نص الخطأ
        const text = await response.text().catch(() => '');
        errorMessage = text || errorMessage;
      }

      console.error(`❌ API Error [${response.status}]:`, errorMessage);
      console.error('❌ Error Details:', errorDetails);
      console.error('❌ Request URL:', url);
      if (config.body && typeof config.body === 'string') {
        try {
          console.error('❌ Request Body:', JSON.parse(config.body));
        } catch {
          console.error('❌ Request Body:', config.body);
        }
      }
      throw new Error(errorMessage);
    }

    // Check if response has content (status 204 means No Content)
    if (response.status === 204) {
      return {} as T;
    }

    const text = await response.text();
    return text ? JSON.parse(text) : ({} as T);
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

/**
 * Common API Response Wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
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
// Products API (Inventory Module)
// ============================================

export interface InventoryProduct {
  productId: number;
  productName: string;
  qty?: number;
  barcode: string;
  minQty: number;
  maxDiscount: number;
  isTax: string;
  groupId: number;
  groupName?: string;
  mainUnitName?: string;
  mainUnitId: number;
  saleUnitName?: string;
  saleUnitId: number;
  buyUnitName?: string;
  buyUnitId: number;
  hasExpiry: boolean;
  warningExpiry: number;
  shelfsName?: string;
  productNameScientific?: string;
  brandId: number;
  brandName?: string;
  status: boolean;
  typeId: number;
  createdUserId: number;
  productImage?: string | null;
}

export interface CreateInventoryProductData {
  productName: string;
  barcode: string;
  minQty: number;
  maxDiscount: number;
  isTax: string;
  groupId: number;
  mainUnitId: number;
  saleUnitId: number;
  buyUnitId: number;
  hasExpiry: boolean;
  warningExpiry: number;
  shelfsName?: string;
  productNameScientific?: string;
  brandId: number;
  status: boolean;
  typeId: number;
  createdUserId: number;
  productImage?: string;
}

interface ProductListResponse {
  success?: boolean;
  message?: string;
  data: InventoryProduct[];
}

interface ProductSingleResponse {
  success?: boolean;
  message?: string;
  data: InventoryProduct;
}

export const inventoryProductsApi = {
  /**
   * جلب جميع المنتجات من API
   * GET https://localhost:7209/api/Products
   */
  async getAll(): Promise<InventoryProduct[]> {
    console.log('📡 جلب المنتجات من API: /Products');
    try {
      const response = await apiRequest<InventoryProduct[] | ProductListResponse>('/Products');

      // التحقق من نوع الاستجابة
      if (Array.isArray(response)) {
        console.log('✅ استجابة API للمنتجات (مصفوفة):', response.length, 'عنصر');
        return response;
      }

      // إذا كانت الاستجابة كائن مع success و data
      if (response && typeof response === 'object' && 'data' in response) {
        const listResponse = response as ProductListResponse;
        console.log('📦 استجابة API (كائن):', { success: listResponse.success, message: listResponse.message, dataLength: listResponse.data?.length });

        if (listResponse.success === false) {
          const errorMsg = listResponse.message || 'فشل جلب المنتجات';
          console.error('❌ API returned success=false:', errorMsg);
          throw new Error(errorMsg);
        }

        if (!listResponse.data) {
          console.warn('⚠️ API returned success=true but data is null/undefined');
          return [];
        }

        console.log('✅ استجابة API للمنتجات (كائن):', listResponse.data.length, 'عنصر');
        return listResponse.data;
      }

      console.warn('⚠️ استجابة API غير متوقعة:', response);
      return [];
    } catch (error: any) {
      console.error('❌ خطأ في جلب المنتجات:', error);
      throw error;
    }
  },

  /**
   * جلب منتج محدد بالمعرف
   * GET https://localhost:7209/api/Products/{id}
   */
  async getById(id: number): Promise<InventoryProduct> {
    console.log(`📡 جلب المنتج من API: /Products/${id}`);
    try {
      const response = await apiRequest<InventoryProduct | ProductSingleResponse>(`/Products/${id}`);

      if (response && typeof response === 'object' && 'data' in response) {
        const singleResponse = response as ProductSingleResponse;
        if (!singleResponse.success || !singleResponse.data) {
          throw new Error(singleResponse.message || 'فشل جلب المنتج');
        }
        return singleResponse.data;
      }

      return response as InventoryProduct;
    } catch (error: any) {
      console.error('❌ خطأ في جلب المنتج:', error);
      throw error;
    }
  },

  /**
   * إنشاء منتج جديد عبر API
   * POST https://localhost:7209/api/Products
   */
  async create(data: CreateInventoryProductData): Promise<InventoryProduct> {
    const payload: any = {
      productName: (data.productName?.trim() || '').toString(),
      barcode: (data.barcode?.trim() || '').toString(),
      minQty: data.minQty !== undefined ? Number(data.minQty) : 0,
      maxDiscount: data.maxDiscount !== undefined ? Number(data.maxDiscount) : 0,
      isTax: (data.isTax || 'غير خاضع للضريبة').toString(),
      groupId: data.groupId !== undefined ? Number(data.groupId) : 0,
      mainUnitId: data.mainUnitId !== undefined ? Number(data.mainUnitId) : 0,
      saleUnitId: data.saleUnitId !== undefined ? Number(data.saleUnitId) : 0,
      buyUnitId: data.buyUnitId !== undefined ? Number(data.buyUnitId) : 0,
      hasExpiry: data.hasExpiry !== undefined ? Boolean(data.hasExpiry) : false,
      warningExpiry: data.warningExpiry !== undefined ? Number(data.warningExpiry) : 0,
      shelfsName: (data.shelfsName?.trim() || '').toString(),
      productNameScientific: (data.productNameScientific?.trim() || '').toString(),
      brandId: data.brandId !== undefined ? Number(data.brandId) : 0,
      status: data.status !== undefined ? Boolean(data.status) : true,
      typeId: data.typeId !== undefined ? Number(data.typeId) : 0,
      createdUserId: data.createdUserId !== undefined ? Number(data.createdUserId) : 0,
      productImage: data.productImage || null,
    };

    // التحقق من الحقول المطلوبة
    if (!payload.productName || payload.productName.trim() === '') {
      throw new Error('اسم المنتج مطلوب');
    }

    console.log('📤 Sending product create payload:', JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<ProductSingleResponse>('/Products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (response.success === false || !response.data) {
        const errorMsg = response.message || 'فشل إنشاء المنتج';
        console.error('❌ Product create failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Product created successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Product create error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * تحديث منتج موجود عبر API
   * PUT https://localhost:7209/api/Products/{id}
   */
  async update(id: number, data: CreateInventoryProductData): Promise<InventoryProduct> {
    if (id === undefined || id === null) {
      throw new Error('معرف المنتج مطلوب للتحديث');
    }

    const payload: any = {
      productName: (data.productName?.trim() || '').toString(),
      barcode: (data.barcode?.trim() || '').toString(),
      minQty: data.minQty !== undefined ? Number(data.minQty) : 0,
      maxDiscount: data.maxDiscount !== undefined ? Number(data.maxDiscount) : 0,
      isTax: (data.isTax || 'غير خاضع للضريبة').toString(),
      groupId: data.groupId !== undefined ? Number(data.groupId) : 0,
      mainUnitId: data.mainUnitId !== undefined ? Number(data.mainUnitId) : 0,
      saleUnitId: data.saleUnitId !== undefined ? Number(data.saleUnitId) : 0,
      buyUnitId: data.buyUnitId !== undefined ? Number(data.buyUnitId) : 0,
      hasExpiry: data.hasExpiry !== undefined ? Boolean(data.hasExpiry) : false,
      warningExpiry: data.warningExpiry !== undefined ? Number(data.warningExpiry) : 0,
      shelfsName: (data.shelfsName?.trim() || '').toString(),
      productNameScientific: (data.productNameScientific?.trim() || '').toString(),
      brandId: data.brandId !== undefined ? Number(data.brandId) : 0,
      status: data.status !== undefined ? Boolean(data.status) : true,
      typeId: data.typeId !== undefined ? Number(data.typeId) : 0,
      createdUserId: data.createdUserId !== undefined ? Number(data.createdUserId) : 0,
      productImage: data.productImage || null,
    };

    if (!payload.productName || payload.productName.trim() === '') {
      throw new Error('اسم المنتج مطلوب');
    }

    console.log(`📝 Updating product with ID ${id}:`, JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<ProductSingleResponse>(`/Products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      if (response.success === false || !response.data) {
        const errorMsg = response.message || 'فشل تحديث المنتج';
        console.error('❌ Product update failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Product updated successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Product update error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * حذف منتج عبر API
   * DELETE https://localhost:7209/api/Products/{id}
   */
  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف المنتج مطلوب للحذف');
    }

    console.log('🗑️ Deleting product with ID:', id);

    const response = await apiRequest<{ success: boolean; message: string }>(`/Products/${id}`, {
      method: 'DELETE',
    });

    if (response.success === false) {
      const errorMsg = response.message || 'فشل حذف المنتج';
      console.error('❌ Product delete failed:', errorMsg, response);
      throw new Error(errorMsg);
    }

    console.log('✅ Product deleted successfully');
  },
};

// ============================================
// Legacy Products API (for backward compatibility)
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

interface BranchDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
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

  /**
   * حذف فرع عبر API
   * DELETE https://localhost:7209/api/Branches/{id}
   */
  async delete(id: number): Promise<void> {
    if (!id) {
      throw new Error('معرف الفرع مطلوب للحذف');
    }

    console.log('🗑️ Deleting branch with ID:', id);

    try {
      const response = await apiRequest<BranchDeleteResponse>(`/Branches/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        const errorMsg = response.message || 'فشل حذف الفرع';
        console.error('❌ Branch delete failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Branch deleted successfully');
    } catch (error: any) {
      // إعادة رمي الخطأ مع رسالة واضحة
      if (error?.message?.includes('404') || error?.message?.includes('not found')) {
        throw new Error(`branch with ID ${id} was not found.`);
      }
      throw error;
    }
  },
};

// ============================================
// Currencies API
// ============================================

export interface Currency {
  id: number;
  currencyName: string;
  currencyShorcut: string;
  fakhName: string;
  valuesCurr: number;
  isActive: boolean;
  isBaseCurrency: boolean;
  effectiveDate: string;
  lastUpdatedBy?: number;
  lastUpdatedDate?: string;
}

export interface CreateCurrencyData {
  currencyName: string;
  currencyShorcut: string;
  fakhName: string;
  valuesCurr?: number;
  isActive?: boolean;
  isBaseCurrency?: boolean;
  effectiveDate: string;
  lastUpdatedBy?: number;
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
    console.log('📡 جلب العملات من API: /Currencies');
    try {
      const response = await apiRequest<Currency[] | CurrencyListResponse>('/Currencies');

      // التحقق من نوع الاستجابة
      if (Array.isArray(response)) {
        console.log('✅ استجابة API للعملات (مصفوفة):', response.length, 'عنصر');
        return response;
      }

      // إذا كانت الاستجابة كائن مع success و data
      if (response && typeof response === 'object' && 'data' in response) {
        const listResponse = response as CurrencyListResponse;
        console.log('📦 استجابة API (كائن):', { success: listResponse.success, message: listResponse.message, dataLength: listResponse.data?.length });

        if (!listResponse.success) {
          const errorMsg = listResponse.message || 'فشل جلب العملات';
          console.error('❌ API returned success=false:', errorMsg);
          throw new Error(errorMsg);
        }

        if (!listResponse.data) {
          console.warn('⚠️ API returned success=true but data is null/undefined');
          return [];
        }

        console.log('✅ استجابة API للعملات (كائن):', listResponse.data.length, 'عنصر');
        return listResponse.data;
      }

      console.warn('⚠️ استجابة API غير متوقعة:', response);
      return [];
    } catch (error: any) {
      console.error('❌ خطأ في جلب العملات:', error);
      throw error;
    }
  },

  /**
   * إنشاء عملة جديدة عبر API
   * POST https://localhost:7209/api/Currencies
   */
  async create(data: CreateCurrencyData): Promise<Currency> {
    // تنظيف البيانات والتأكد من أن جميع الحقول المطلوبة موجودة
    // تنسيق التاريخ: يجب أن يكون YYYY-MM-DD
    let effectiveDate = data.effectiveDate || new Date().toISOString().split('T')[0];
    // إذا كان التاريخ بتنسيق آخر، نحوله
    if (effectiveDate.includes('/')) {
      const parts = effectiveDate.split('/');
      if (parts.length === 3) {
        // تنسيق DD/MM/YYYY أو MM/DD/YYYY
        effectiveDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
    }

    const payload: any = {
      currencyName: (data.currencyName?.trim() || '').toString(),
      currencyShorcut: (data.currencyShorcut?.trim().toUpperCase() || '').toString(),
      fakhName: (data.fakhName?.trim() || '').toString(),
      valuesCurr: data.valuesCurr !== undefined && data.valuesCurr !== null ? Number(data.valuesCurr) : 0,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      isBaseCurrency: data.isBaseCurrency !== undefined ? Boolean(data.isBaseCurrency) : false,
      effectiveDate: effectiveDate,
      lastUpdatedBy: data.lastUpdatedBy !== undefined && data.lastUpdatedBy !== null ? Number(data.lastUpdatedBy) : 0,
    };

    // التحقق من الحقول المطلوبة
    if (!payload.currencyName || payload.currencyName.trim() === '') {
      throw new Error('اسم العملة مطلوب');
    }
    if (!payload.currencyShorcut || payload.currencyShorcut.trim() === '') {
      throw new Error('اختصار العملة مطلوب');
    }
    if (!payload.effectiveDate || payload.effectiveDate.trim() === '') {
      throw new Error('تاريخ السريان مطلوب');
    }

    console.log('📤 Sending currency create payload:', JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<CurrencyCreateResponse>('/Currencies', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!response.success || !response.data) {
        const errorMsg = response.message || 'فشل إنشاء العملة';
        console.error('❌ Currency create failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Currency created successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Currency create error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * تحديث عملة موجودة عبر API
   * PUT https://localhost:7209/api/Currencies/{id}
   */
  async update(id: number, data: CreateCurrencyData): Promise<Currency> {
    // التحقق من أن ID موجود (يمكن أن يكون 0، لذا نتحقق من undefined/null فقط)
    if (id === undefined || id === null) {
      throw new Error('معرف العملة مطلوب للتحديث');
    }

    // تنظيف البيانات والتأكد من أن جميع الحقول المطلوبة موجودة
    // تنسيق التاريخ: يجب أن يكون YYYY-MM-DD
    let effectiveDate = data.effectiveDate || new Date().toISOString().split('T')[0];
    // إذا كان التاريخ بتنسيق آخر، نحوله
    if (effectiveDate.includes('/')) {
      const parts = effectiveDate.split('/');
      if (parts.length === 3) {
        // تنسيق DD/MM/YYYY أو MM/DD/YYYY
        effectiveDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
    }

    const payload: any = {
      currencyName: (data.currencyName?.trim() || '').toString(),
      currencyShorcut: (data.currencyShorcut?.trim().toUpperCase() || '').toString(),
      fakhName: (data.fakhName?.trim() || '').toString(),
      valuesCurr: data.valuesCurr !== undefined && data.valuesCurr !== null ? Number(data.valuesCurr) : 0,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      isBaseCurrency: data.isBaseCurrency !== undefined ? Boolean(data.isBaseCurrency) : false,
      effectiveDate: effectiveDate,
      lastUpdatedBy: data.lastUpdatedBy !== undefined && data.lastUpdatedBy !== null ? Number(data.lastUpdatedBy) : 0,
    };

    // التحقق من الحقول المطلوبة
    if (!payload.currencyName || payload.currencyName.trim() === '') {
      throw new Error('اسم العملة مطلوب');
    }
    if (!payload.currencyShorcut || payload.currencyShorcut.trim() === '') {
      throw new Error('اختصار العملة مطلوب');
    }
    if (!payload.effectiveDate || payload.effectiveDate.trim() === '') {
      throw new Error('تاريخ السريان مطلوب');
    }

    // لا نرسل id في الـ body لأنه موجود في URL
    delete payload.id;

    console.log(`📝 Updating currency with ID ${id}:`, JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<CurrencyUpdateResponse>(`/Currencies/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      if (!response.success || !response.data) {
        const errorMsg = response.message || 'فشل تحديث العملة';
        console.error('❌ Currency update failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Currency updated successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Currency update error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * حذف عملة عبر API
   * DELETE https://localhost:7209/api/Currencies/{id}
   */
  async delete(id: number): Promise<void> {
    // التحقق من أن ID موجود (يمكن أن يكون 0، لذا نتحقق من undefined/null فقط)
    if (id === undefined || id === null) {
      throw new Error('معرف العملة مطلوب للحذف');
    }

    console.log('🗑️ Deleting currency with ID:', id);

    const response = await apiRequest<{ success: boolean; message: string }>(`/Currencies/${id}`, {
      method: 'DELETE',
    });

    if (!response.success) {
      const errorMsg = response.message || 'فشل حذف العملة';
      console.error('❌ Currency delete failed:', errorMsg, response);
      throw new Error(errorMsg);
    }

    console.log('✅ Currency deleted successfully');
  },
};

// ============================================
// Brands API
// ============================================

export interface Brand {
  brandId: number;
  brandArName: string;
  brandEnName: string;
  details: string;
  companyId: number;
  status: boolean;
  userId: number;
  factoryInsertId: number;
  createdAt: string;
}

export interface CreateBrandData {
  brandArName: string;
  brandEnName: string;
  details?: string;
  companyId: number;
  status: boolean;
  userId: number;
  factoryInsertId?: number;
}

interface BrandListResponse {
  success: boolean;
  message: string;
  data: Brand[];
}

interface BrandCreateResponse {
  success: boolean;
  message: string;
  data: Brand;
}

interface BrandUpdateResponse {
  success: boolean;
  message: string;
  data: Brand;
}

export const brandsApi = {
  /**
   * جلب جميع البراندات من API
   * GET https://localhost:7209/api/Brands
   */
  async getAll(): Promise<Brand[]> {
    console.log('📡 جلب البراندات من API: /Brands');
    try {
      const response = await apiRequest<Brand[] | BrandListResponse>('/Brands');

      // التحقق من نوع الاستجابة
      if (Array.isArray(response)) {
        console.log('✅ استجابة API للبراندات (مصفوفة):', response.length, 'عنصر');
        return response;
      }

      // إذا كانت الاستجابة كائن مع success و data
      if (response && typeof response === 'object' && 'data' in response) {
        const listResponse = response as BrandListResponse;
        console.log('📦 استجابة API (كائن):', { success: listResponse.success, message: listResponse.message, dataLength: listResponse.data?.length });

        if (!listResponse.success) {
          const errorMsg = listResponse.message || 'فشل جلب البراندات';
          console.error('❌ API returned success=false:', errorMsg);
          throw new Error(errorMsg);
        }

        if (!listResponse.data) {
          console.warn('⚠️ API returned success=true but data is null/undefined');
          return [];
        }

        console.log('✅ استجابة API للبراندات (كائن):', listResponse.data.length, 'عنصر');
        return listResponse.data;
      }

      console.warn('⚠️ استجابة API غير متوقعة:', response);
      return [];
    } catch (error: any) {
      console.error('❌ خطأ في جلب البراندات:', error);
      throw error;
    }
  },

  /**
   * إنشاء براند جديد عبر API
   * POST https://localhost:7209/api/Brands
   */
  async create(data: CreateBrandData): Promise<Brand> {
    const payload: any = {
      brandArName: (data.brandArName?.trim() || '').toString(),
      brandEnName: (data.brandEnName?.trim() || '').toString(),
      details: (data.details?.trim() || '').toString(),
      companyId: data.companyId !== undefined && data.companyId !== null ? Number(data.companyId) : 0,
      status: data.status !== undefined ? Boolean(data.status) : true,
      userId: data.userId !== undefined && data.userId !== null ? Number(data.userId) : 0,
      factoryInsertId: data.factoryInsertId !== undefined && data.factoryInsertId !== null ? Number(data.factoryInsertId) : 0,
    };

    // التحقق من الحقول المطلوبة
    if (!payload.brandArName || payload.brandArName.trim() === '') {
      throw new Error('اسم البراند بالعربية مطلوب');
    }
    if (!payload.brandEnName || payload.brandEnName.trim() === '') {
      throw new Error('اسم البراند بالإنجليزية مطلوب');
    }

    console.log('📤 Sending brand create payload:', JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<BrandCreateResponse>('/Brands', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!response.success || !response.data) {
        const errorMsg = response.message || 'فشل إنشاء البراند';
        console.error('❌ Brand create failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Brand created successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Brand create error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * تحديث براند موجود عبر API
   * PUT https://localhost:7209/api/Brands/{id}
   */
  async update(id: number, data: CreateBrandData): Promise<Brand> {
    // التحقق من أن ID موجود
    if (id === undefined || id === null) {
      throw new Error('معرف البراند مطلوب للتحديث');
    }

    const payload: any = {
      brandArName: (data.brandArName?.trim() || '').toString(),
      brandEnName: (data.brandEnName?.trim() || '').toString(),
      details: (data.details?.trim() || '').toString(),
      companyId: data.companyId !== undefined && data.companyId !== null ? Number(data.companyId) : 0,
      status: data.status !== undefined ? Boolean(data.status) : true,
      userId: data.userId !== undefined && data.userId !== null ? Number(data.userId) : 0,
      factoryInsertId: data.factoryInsertId !== undefined && data.factoryInsertId !== null ? Number(data.factoryInsertId) : 0,
    };

    // التحقق من الحقول المطلوبة
    if (!payload.brandArName || payload.brandArName.trim() === '') {
      throw new Error('اسم البراند بالعربية مطلوب');
    }
    if (!payload.brandEnName || payload.brandEnName.trim() === '') {
      throw new Error('اسم البراند بالإنجليزية مطلوب');
    }

    // لا نرسل id في الـ body لأنه موجود في URL
    delete payload.brandId;

    console.log(`📝 Updating brand with ID ${id}:`, JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<BrandUpdateResponse>(`/Brands/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      if (!response.success || !response.data) {
        const errorMsg = response.message || 'فشل تحديث البراند';
        console.error('❌ Brand update failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Brand updated successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Brand update error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * حذف براند عبر API
   * DELETE https://localhost:7209/api/Brands/{id}
   */
  async delete(id: number): Promise<void> {
    // التحقق من أن ID موجود
    if (id === undefined || id === null) {
      throw new Error('معرف البراند مطلوب للحذف');
    }

    console.log('🗑️ Deleting brand with ID:', id);

    const response = await apiRequest<{ success: boolean; message: string }>(`/Brands/${id}`, {
      method: 'DELETE',
    });

    if (!response.success) {
      const errorMsg = response.message || 'فشل حذف البراند';
      console.error('❌ Brand delete failed:', errorMsg, response);
      throw new Error(errorMsg);
    }

    console.log('✅ Brand deleted successfully');
  },
};

// ============================================
// Companies API (SQL Server)
// ============================================

export interface Company {
  companyId: number;
  companyArName: string;
  companyEnName?: string;
  websiteAddress?: string;
  createdAt?: string;
}

export interface CreateCompanyData {
  companyArName: string;
  companyEnName?: string;
  websiteAddress?: string;
}

interface CompanyListResponse {
  success: boolean;
  message: string;
  data: Company[];
  errors?: string[];
}

interface CompanyCreateResponse {
  success: boolean;
  message: string;
  data: Company;
  errors?: string[];
}

interface CompanyUpdateResponse {
  success: boolean;
  message: string;
  data: Company;
  errors?: string[];
}

interface CompanyDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const companiesApi = {
  /**
   * جلب جميع الشركات من API
   * GET https://localhost:7209/api/Companies
   */
  async getAll(): Promise<Company[]> {
    const response = await apiRequest<CompanyListResponse>('/Companies');
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل جلب الشركات');
    }
    return response.data;
  },

  /**
   * إنشاء شركة جديدة عبر API
   * POST https://localhost:7209/api/Companies
   */
  async create(data: CreateCompanyData): Promise<Company> {
    // تنظيف البيانات والتأكد من أن جميع الحقول المطلوبة موجودة
    const payload = {
      companyArName: data.companyArName.trim(),
      companyEnName: data.companyEnName?.trim() || '',
      websiteAddress: data.websiteAddress?.trim() || '',
    };

    if (!payload.companyArName || payload.companyArName.trim() === '') {
      throw new Error('اسم الشركة (عربي) مطلوب');
    }

    console.log('📤 Sending company create payload:', JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<CompanyCreateResponse>('/Companies', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!response.success || !response.data) {
        const errorMsg = response.message || 'فشل إنشاء الشركة';
        console.error('❌ Company create failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Company created successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Company create error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * تحديث شركة موجودة عبر API
   * PUT https://localhost:7209/api/Companies/{id}
   */
  async update(id: number, data: CreateCompanyData): Promise<Company> {
    // التحقق من أن ID موجود (يمكن أن يكون 0، لذا نتحقق من undefined/null فقط)
    if (id === undefined || id === null) {
      throw new Error('معرف الشركة مطلوب للتحديث');
    }

    // تنظيف البيانات والتأكد من أن جميع الحقول المطلوبة موجودة
    const payload = {
      companyId: id, // Ensure ID is in payload for PUT as per Swagger
      companyArName: data.companyArName.trim(),
      companyEnName: data.companyEnName?.trim() || '',
      websiteAddress: data.websiteAddress?.trim() || '',
    };

    if (!payload.companyArName || payload.companyArName.trim() === '') {
      throw new Error('اسم الشركة (عربي) مطلوب');
    }

    console.log('📤 Sending company update payload:', JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<CompanyUpdateResponse>(`/Companies/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      if (!response.success || !response.data) {
        const errorMsg = response.message || 'فشل تحديث الشركة';
        console.error('❌ Company update failed:', errorMsg, response);
        throw new Error(errorMsg);
      }

      console.log('✅ Company updated successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Company update error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * حذف شركة عبر API
   * DELETE https://localhost:7209/api/Companies/{id}
   */
  async delete(id: number): Promise<void> {
    // التحقق من أن ID موجود (يمكن أن يكون 0، لذا نتحقق من undefined/null فقط)
    if (id === undefined || id === null) {
      throw new Error('معرف الشركة مطلوب للحذف');
    }

    console.log('🗑️ Deleting company with ID:', id);

    const response = await apiRequest<CompanyDeleteResponse>(`/Companies/${id}`, {
      method: 'DELETE',
    });

    if (!response.success) {
      const errorMsg = response.message || 'فشل حذف الشركة';
      console.error('❌ Company delete failed:', errorMsg, response);
      throw new Error(errorMsg);
    }

    console.log('✅ Company deleted successfully');
  },
};

// ============================================
// Units API
// ============================================

export interface Unit {
  unitId: number;
  unitName: string;
  statusUnit: boolean;
  arrayShow: number;
}

export interface CreateUnitData {
  unitName: string;
  statusUnit?: boolean;
  arrayShow?: number;
}

interface UnitListResponse {
  success: boolean;
  message: string;
  data: Unit[];
}

interface UnitCreateResponse {
  success: boolean;
  message: string;
  data: Unit;
}

interface UnitUpdateResponse {
  success: boolean;
  message: string;
  data: Unit;
  errors?: string[];
}

interface UnitDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const unitsApi = {
  async getAll(): Promise<Unit[]> {
    const response = await apiRequest<UnitListResponse>('/Units');
    return response.data || [];
  },

  async create(data: CreateUnitData): Promise<Unit> {
    const payload = {
      unitName: data.unitName.trim(),
      statusUnit: data.statusUnit !== undefined ? data.statusUnit : true,
      arrayShow: data.arrayShow !== undefined ? data.arrayShow : 0,
    };
    console.log('📤 Sending unit create payload:', JSON.stringify(payload, null, 2));
    const response = await apiRequest<UnitCreateResponse>('/Units', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء الوحدة');
    }
    console.log('✅ Unit created successfully:', response.data);
    return response.data;
  },

  async update(id: number, data: CreateUnitData): Promise<Unit> {
    if (id === undefined || id === null) {
      throw new Error('معرف الوحدة مطلوب للتحديث');
    }
    const payload = {
      unitId: id,
      unitName: data.unitName.trim(),
      statusUnit: data.statusUnit !== undefined ? data.statusUnit : true,
      arrayShow: data.arrayShow !== undefined ? data.arrayShow : 0,
    };
    console.log(`📝 Sending unit update payload for ID ${id}:`, JSON.stringify(payload, null, 2));
    const response = await apiRequest<UnitUpdateResponse>(`/Units/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث الوحدة');
    }
    console.log('✅ Unit updated successfully:', response.data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف الوحدة مطلوب للحذف');
    }
    console.log('🗑️ Deleting unit with ID:', id);
    const response = await apiRequest<UnitDeleteResponse>(`/Units/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل حذف الوحدة');
    }
    console.log('✅ Unit deleted successfully');
  },
};

// ============================================
// Users API
// ============================================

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
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل جلب المستخدمين');
    }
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

    console.log('📤 Sending user create payload:', JSON.stringify(payload, null, 2));

    const response = await apiRequest<UserCreateResponse>('/Users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء المستخدم');
    }

    console.log('✅ User created successfully:', response.data);
    return response.data;
  },

  async update(id: number, data: CreateUserData): Promise<ApiUser> {
    if (id === undefined || id === null) {
      throw new Error('معرف المستخدم مطلوب للتحديث');
    }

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

    console.log(`📝 Sending user update payload for ID ${id}:`, JSON.stringify(payload, null, 2));

    const response = await apiRequest<UserUpdateResponse>(`/Users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث المستخدم');
    }

    console.log('✅ User updated successfully:', response.data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف المستخدم مطلوب للحذف');
    }

    console.log('🗑️ Deleting user with ID:', id);

    const response = await apiRequest<UserDeleteResponse>(`/Users/${id}`, {
      method: 'DELETE',
    });

    if (!response.success) {
      throw new Error(response.message || 'فشل حذف المستخدم');
    }

    console.log('✅ User deleted successfully');
  },
};

// ============================================
// Stores API
// ============================================

export interface Store {
  storeId: number;
  storeName: string;
  status: boolean;
  locationStore: string;
  branchId: number;
  userId: number;
  orderNumber: string;
  dateCreated?: string;
}

export interface CreateStoreData {
  storeName: string;
  status: boolean;
  locationStore: string;
  branchId: number;
  userId: number;
  orderNumber: string;
}

interface StoreListResponse {
  success: boolean;
  message: string;
  data: Store[];
}

interface StoreCreateResponse {
  success: boolean;
  message: string;
  data: Store;
}

interface StoreUpdateResponse {
  success: boolean;
  message: string;
  data: Store;
  errors?: string[];
}

interface StoreDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const storesApi = {
  async getAll(): Promise<Store[]> {
    const response = await apiRequest<StoreListResponse>('/Stores');
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل جلب المخازن');
    }
    return response.data;
  },

  async create(data: CreateStoreData): Promise<Store> {
    const payload = {
      storeName: data.storeName.trim(),
      status: data.status !== undefined ? data.status : true,
      locationStore: data.locationStore.trim(),
      branchId: Number(data.branchId) || 0,
      userId: Number(data.userId) || 0,
      orderNumber: data.orderNumber.trim(),
    };

    console.log('📤 Sending store create payload:', JSON.stringify(payload, null, 2));

    const response = await apiRequest<StoreCreateResponse>('/Stores', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء المخزن');
    }

    console.log('✅ Store created successfully:', response.data);
    return response.data;
  },

  async update(id: number, data: CreateStoreData): Promise<Store> {
    if (id === undefined || id === null) {
      throw new Error('معرف المخزن مطلوب للتحديث');
    }

    const payload = {
      storeId: id,
      storeName: data.storeName.trim(),
      status: data.status !== undefined ? data.status : true,
      locationStore: data.locationStore.trim(),
      branchId: Number(data.branchId) || 0,
      userId: Number(data.userId) || 0,
      orderNumber: data.orderNumber.trim(),
    };

    console.log(`📝 Sending store update payload for ID ${id}:`, JSON.stringify(payload, null, 2));

    const response = await apiRequest<StoreUpdateResponse>(`/Stores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث المخزن');
    }

    console.log('✅ Store updated successfully:', response.data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف المخزن مطلوب للحذف');
    }

    console.log('🗑️ Deleting store with ID:', id);

    const response = await apiRequest<StoreDeleteResponse>(`/Stores/${id}`, {
      method: 'DELETE',
    });

    if (!response.success) {
      throw new Error(response.message || 'فشل حذف المخزن');
    }

    console.log('✅ Store deleted successfully');
  },
};

export interface Currency {
  currencyId: number;
  currencyName: string;
  currencySymbol: string;
  exchangeRate: number;
  isActive: boolean;
  isDefault: boolean;
}

interface CurrencyListResponse {
  success: boolean;
  message: string;
  data: Currency[];
}

// export const currenciesApi = {
//   async getAll(): Promise<Currency[]> {
//     const response = await apiRequest<CurrencyListResponse>('/Currencies');
//     if (response && response.success) return response.data;
//     return Array.isArray(response) ? response : [];
//   }
// };

// ============================================
// Cost Centers API
// ============================================

export interface CostCenter {
  costCenterId: number;
  costCenterCode: string;
  costCenterName: string;
  branchId: number;
  isActive: boolean;
  notes?: string | null;
  parentId?: number | null;
  level?: number;
  fullPath?: string;
}

export interface CreateCostCenterData {
  costCenterCode: string;
  costCenterName: string;
  branchId: number;
  isActive?: boolean;
  notes?: string | null;
  parentId?: number | null;
  level?: number | null;
  fullPath?: string | null;
}

interface CostCenterListResponse {
  success: boolean;
  message: string;
  data: CostCenter[];
}

interface CostCenterCreateResponse {
  success: boolean;
  message: string;
  data: CostCenter;
  errors?: string[];
}

interface CostCenterUpdateResponse {
  success: boolean;
  message: string;
  data: CostCenter;
  errors?: string[];
}

interface CostCenterDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const costCentersApi = {
  /**
   * جلب جميع مراكز التكلفة من API
   * GET https://localhost:7209/api/CostCenters
   */
  async getAll(): Promise<CostCenter[]> {
    console.log('📡 جلب مراكز التكلفة من API: /CostCenters');
    try {
      const response = await apiRequest<CostCenter[] | CostCenterListResponse>('/CostCenters');

      // التحقق من نوع الاستجابة
      if (Array.isArray(response)) {
        console.log('✅ استجابة API لمراكز التكلفة (مصفوفة):', response.length, 'عنصر');
        return response;
      }

      // إذا كانت الاستجابة كائن مع success و data
      if (response && typeof response === 'object' && 'data' in response) {
        const listResponse = response as CostCenterListResponse;
        console.log('📦 استجابة API (كائن):', { success: listResponse.success, message: listResponse.message, dataLength: listResponse.data?.length });

        if (!listResponse.success) {
          const errorMsg = listResponse.message || 'فشل جلب مراكز التكلفة';
          console.error('❌ API returned success=false:', errorMsg);
          throw new Error(errorMsg);
        }

        if (!listResponse.data) {
          console.warn('⚠️ API returned success=true but data is null/undefined');
          return [];
        }

        console.log('✅ استجابة API لمراكز التكلفة (كائن):', listResponse.data.length, 'عنصر');
        return listResponse.data;
      }

      console.warn('⚠️ استجابة API لمراكز التكلفة ليست مصفوفة أو كائن صحيح:', response);
      return [];
    } catch (error: any) {
      console.error('❌ خطأ في جلب مراكز التكلفة:', error);
      throw error;
    }
  },

  /**
   * إنشاء مركز تكلفة جديد عبر API
   * POST https://localhost:7209/api/CostCenters
   */
  async create(data: CreateCostCenterData): Promise<CostCenter> {
    // التحقق من الحقول المطلوبة
    if (!data.costCenterCode || data.costCenterCode.trim() === '') {
      throw new Error('كود مركز التكلفة مطلوب');
    }
    if (!data.costCenterName || data.costCenterName.trim() === '') {
      throw new Error('اسم مركز التكلفة مطلوب');
    }
    if (!data.branchId || data.branchId === 0) {
      throw new Error('الفرع مطلوب');
    }

    // بناء payload كما في الصورة من Swagger
    const payload: Record<string, any> = {
      costCenterCode: data.costCenterCode.trim(),
      costCenterName: data.costCenterName.trim(),
      branchId: Number(data.branchId),
      isActive: data.isActive !== undefined ? data.isActive : true,
    };

    // الحقول الاختيارية - إرسالها حسب API
    // notes: يمكن أن يكون string أو null
    if (data.notes !== undefined && data.notes !== null && data.notes.trim() !== '') {
      payload.notes = data.notes.trim();
    } else {
      payload.notes = null;
    }

    // parentId: يمكن أن يكون number أو null
    if (data.parentId !== undefined && data.parentId !== null) {
      payload.parentId = Number(data.parentId);
    } else {
      payload.parentId = null;
    }

    // level: يمكن أن يكون number أو null (اختياري)
    if (data.level !== undefined && data.level !== null) {
      payload.level = Number(data.level);
    }
    // لا نرسل level إذا كان null/undefined

    // fullPath: يمكن أن يكون string أو null (اختياري)
    if (data.fullPath !== undefined && data.fullPath !== null && data.fullPath.trim() !== '') {
      payload.fullPath = data.fullPath.trim();
    }
    // لا نرسل fullPath إذا كان null/undefined

    console.log('📤 إرسال بيانات مركز التكلفة:', payload);

    try {
      const response = await apiRequest<CostCenter | CostCenterCreateResponse>('/CostCenters', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      console.log('📥 استجابة API لإنشاء مركز التكلفة:', response);

      // إذا رجع الـ API كائن مركز تكلفة مباشرة (201 Created)
      if (response && typeof response === 'object' && 'costCenterId' in response) {
        console.log('✅ مركز التكلفة تم إنشاؤه بنجاح:', response);
        return response as CostCenter;
      }

      // إذا رجع بشكل { success, data }
      if (response && typeof response === 'object' && 'data' in response) {
        const res = response as CostCenterCreateResponse;
        if (!res.success || !res.data) {
          const errorMsg = res.message || 'فشل إنشاء مركز التكلفة';
          console.error('❌ Cost center create failed:', errorMsg, res);
          throw new Error(errorMsg);
        }
        console.log('✅ مركز التكلفة تم إنشاؤه بنجاح:', res.data);
        return res.data;
      }

      // أي شكل آخر غير متوقع
      console.error('❌ استجابة غير متوقعة:', response);
      throw new Error('استجابة غير متوقعة من الخادم أثناء إنشاء مركز التكلفة');
    } catch (error: any) {
      console.error('❌ Cost center create error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * تحديث مركز تكلفة موجود عبر API
   * PUT https://localhost:7209/api/CostCenters/{id}
   */
  async update(id: number, data: CreateCostCenterData): Promise<CostCenter> {
    if (id === undefined || id === null) {
      throw new Error('معرف مركز التكلفة مطلوب للتحديث');
    }

    const payload: Record<string, any> = {
      costCenterId: id,
      costCenterCode: data.costCenterCode.trim(),
      costCenterName: data.costCenterName.trim(),
      branchId: Number(data.branchId) || 0,
      isActive: data.isActive !== undefined ? data.isActive : true,
      notes: data.notes || null,
      parentId: data.parentId !== undefined ? (data.parentId === null ? null : Number(data.parentId)) : null,
    };

    if (data.level !== undefined && data.level !== null) {
      payload.level = Number(data.level);
    }
    if (data.fullPath !== undefined && data.fullPath !== null) {
      payload.fullPath = data.fullPath;
    }

    if (!payload.costCenterCode || payload.costCenterCode.trim() === '') {
      throw new Error('كود مركز التكلفة مطلوب');
    }
    if (!payload.costCenterName || payload.costCenterName.trim() === '') {
      throw new Error('اسم مركز التكلفة مطلوب');
    }

    console.log(`📝 Sending cost center update payload for ID ${id}:`, JSON.stringify(payload, null, 2));

    try {
      const response = await apiRequest<CostCenter | CostCenterUpdateResponse>(`/CostCenters/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      if (response && typeof response === 'object' && 'costCenterId' in response) {
        console.log('✅ Cost center updated successfully (raw object):', response);
        return response as CostCenter;
      }

      if (response && typeof response === 'object' && 'data' in response) {
        const res = response as CostCenterUpdateResponse;
        if (!res.success || !res.data) {
          const errorMsg = res.message || 'فشل تحديث مركز التكلفة';
          console.error('❌ Cost center update failed:', errorMsg, res);
          throw new Error(errorMsg);
        }
        console.log('✅ Cost center updated successfully:', res.data);
        return res.data;
      }

      throw new Error('استجابة غير متوقعة من الخادم أثناء تحديث مركز التكلفة');
    } catch (error: any) {
      console.error('❌ Cost center update error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * حذف مركز تكلفة عبر API
   * DELETE https://localhost:7209/api/CostCenters/{id}
   */
  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف مركز التكلفة مطلوب للحذف');
    }

    console.log('🗑️ Deleting cost center with ID:', id);

    const response = await apiRequest<CostCenterDeleteResponse | { success?: boolean; message?: string } | null | void>(`/CostCenters/${id}`, {
      method: 'DELETE',
    });

    if (response && typeof response === 'object') {
      if ('success' in response && response.success === false) {
        const errorMsg = (response as any).message || 'فشل حذف مركز التكلفة';
        console.error('❌ Cost center delete failed:', errorMsg, response);
        throw new Error(errorMsg);
      }
    }

    console.log('✅ Cost center deleted successfully');
  },
};

// ============================================
// Fiscal Years API
// ============================================

export interface FiscalYear {
  fiscalYearId: number;
  year: number;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  isClosed: boolean;
  description?: string | null;
}

export interface CreateFiscalYearData {
  year: number;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  isClosed?: boolean;
  description?: string | null;
}

interface FiscalYearListResponse {
  success: boolean;
  message: string;
  data: FiscalYear[];
}

interface FiscalYearDetailResponse {
  success: boolean;
  message: string;
  data: FiscalYear;
  errors?: string[];
}

export const fiscalYearsApi = {
  /**
   * جلب جميع السنوات المالية
   */
  async getAll(): Promise<FiscalYear[]> {
    console.log('📡 جلب السنوات المالية من API: /FiscalYears');
    const response = await apiRequest<FiscalYear[] | FiscalYearListResponse>('/FiscalYears');

    if (Array.isArray(response)) {
      return response;
    }

    if (response && typeof response === 'object' && 'data' in response) {
      if (!response.success && response.message) {
        throw new Error(response.message);
      }
      return response.data || [];
    }

    return [];
  },

  /**
   * الحصول على السنة بموجب ID
   */
  async getById(id: number): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>(`/FiscalYears/${id}`);
    if (response && typeof response === 'object' && 'data' in response) {
      return response.data;
    }
    return response as FiscalYear;
  },

  /**
   * إنشاء سنة مالية جديدة
   */
  async create(data: CreateFiscalYearData): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>('/FiscalYears', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (response && typeof response === 'object' && 'data' in response) {
      if (!response.success) {
        throw new Error(response.message || 'فشل إنشاء السنة المالية');
      }
      return response.data;
    }
    return response as FiscalYear;
  },

  /**
   * تحديث سنة مالية موجودة
   */
  async update(id: number, data: CreateFiscalYearData): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>(`/FiscalYears/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, fiscalYearId: id }),
    });

    if (response && typeof response === 'object' && 'data' in response) {
      if (!response.success) {
        throw new Error(response.message || 'فشل تحديث السنة المالية');
      }
      return response.data;
    }
    return response as FiscalYear;
  },

  /**
   * حذف سنة مالية
   */
  async delete(id: number): Promise<void> {
    await apiRequest(`/FiscalYears/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * إغلاق سنة مالية
   */
  async close(id: number): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>(`/FiscalYears/${id}/close`, {
      method: 'POST',
    });
    if (response && typeof response === 'object' && 'data' in response) {
      return response.data;
    }
    return response as FiscalYear;
  },

  /**
   * إعادة فتح سنة مالية
   */
  async reopen(id: number): Promise<FiscalYear> {
    const response = await apiRequest<FiscalYear | FiscalYearDetailResponse>(`/FiscalYears/${id}/reopen`, {
      method: 'POST',
    });
    if (response && typeof response === 'object' && 'data' in response) {
      return response.data;
    }
    return response as FiscalYear;
  }
};

// ============================================
// Accounting Periods API
// ============================================

export interface AccountingPeriod {
  periodId: number;
  periodName: string;
  periodNameAr?: string;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  isClosed: boolean;
  closedBy?: number | null;
  closedAt?: string | null; // ISO date string
  fiscalYear: number;
  createdAt?: string; // ISO date string
}

export interface CreateAccountingPeriodData {
  periodName: string;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  isClosed?: boolean;
  fiscalYear: number;
}

interface AccountingPeriodListResponse {
  success: boolean;
  message: string;
  data: AccountingPeriod[];
}

interface AccountingPeriodCreateResponse {
  success: boolean;
  message: string;
  data: AccountingPeriod;
  errors?: string[];
}

interface AccountingPeriodUpdateResponse {
  success: boolean;
  message: string;
  data: AccountingPeriod;
  errors?: string[];
}

interface AccountingPeriodDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const accountingPeriodsApi = {
  /**
   * جلب جميع الفترات المالية من API
   * GET https://localhost:7209/api/AccountingPeriods
   */
  async getAll(): Promise<AccountingPeriod[]> {
    console.log('📡 جلب الفترات المالية من API: /AccountingPeriods');
    try {
      const response = await apiRequest<AccountingPeriod[] | AccountingPeriodListResponse>('/AccountingPeriods');
      console.log('📦 استجابة API الخام للفترات المالية:', response);

      // التحقق من نوع الاستجابة
      if (Array.isArray(response)) {
        console.log('✅ استجابة API للفترات المالية (مصفوفة):', response.length, 'عنصر');
        return response;
      }

      // إذا كانت الاستجابة كائن مع success و data
      if (response && typeof response === 'object' && 'data' in response) {
        const listResponse = response as AccountingPeriodListResponse;
        console.log('📦 استجابة API (كائن):', { success: listResponse.success, message: listResponse.message, dataLength: listResponse.data?.length });

        if (!listResponse.success) {
          const errorMsg = listResponse.message || 'فشل جلب الفترات المالية';
          console.error('❌ API returned success=false:', errorMsg);
          throw new Error(errorMsg);
        }

        if (!listResponse.data) {
          console.warn('⚠️ API returned success=true but data is null/undefined');
          return [];
        }

        console.log('✅ استجابة API للفترات المالية (كائن):', listResponse.data.length, 'عنصر');
        return listResponse.data;
      }

      console.warn('⚠️ استجابة API للفترات المالية ليست مصفوفة أو كائن صحيح:', response);
      return [];
    } catch (error: any) {
      console.error('❌ خطأ في جلب الفترات المالية:', error);
      throw error;
    }
  },

  /**
   * إنشاء فترة مالية جديدة عبر API
   * POST https://localhost:7209/api/AccountingPeriods
   */
  async create(data: CreateAccountingPeriodData): Promise<AccountingPeriod> {
    // التحقق من الحقول المطلوبة
    if (!data.periodName || data.periodName.trim() === '') {
      throw new Error('اسم الفترة المالية مطلوب');
    }
    if (!data.startDate) {
      throw new Error('تاريخ البداية مطلوب');
    }
    if (!data.endDate) {
      throw new Error('تاريخ النهاية مطلوب');
    }
    if (data.fiscalYear === undefined || data.fiscalYear === null) {
      throw new Error('السنة المالية مطلوبة');
    }

    // بناء payload كما في الصورة من Swagger
    const payload: Record<string, any> = {
      periodName: data.periodName.trim(),
      startDate: data.startDate,
      endDate: data.endDate,
      isClosed: data.isClosed !== undefined ? data.isClosed : false,
      fiscalYear: Number(data.fiscalYear),
    };

    console.log('📤 إرسال بيانات الفترة المالية:', payload);

    try {
      const response = await apiRequest<AccountingPeriod | AccountingPeriodCreateResponse>('/AccountingPeriods', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      console.log('📥 استجابة API لإنشاء الفترة المالية:', response);

      // إذا رجع الـ API كائن فترة مالية مباشرة (201 Created)
      if (response && typeof response === 'object' && 'periodId' in response) {
        console.log('✅ الفترة المالية تم إنشاؤها بنجاح:', response);
        return response as AccountingPeriod;
      }

      // إذا رجع بشكل { success, data }
      if (response && typeof response === 'object' && 'data' in response) {
        const res = response as AccountingPeriodCreateResponse;
        if (!res.success || !res.data) {
          const errorMsg = res.message || 'فشل إنشاء الفترة المالية';
          console.error('❌ Accounting period create failed:', errorMsg, res);
          throw new Error(errorMsg);
        }
        console.log('✅ الفترة المالية تم إنشاؤها بنجاح:', res.data);
        return res.data;
      }

      // أي شكل آخر غير متوقع
      console.error('❌ استجابة غير متوقعة:', response);
      throw new Error('استجابة غير متوقعة من الخادم أثناء إنشاء الفترة المالية');
    } catch (error: any) {
      console.error('❌ Accounting period create error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * تحديث فترة مالية موجودة عبر API
   * PUT https://localhost:7209/api/AccountingPeriods/{id}
   */
  async update(id: number, data: CreateAccountingPeriodData): Promise<AccountingPeriod> {
    if (id === undefined || id === null) {
      throw new Error('معرف الفترة المالية مطلوب للتحديث');
    }

    const payload: Record<string, any> = {
      periodId: id,
      periodName: data.periodName.trim(),
      startDate: data.startDate,
      endDate: data.endDate,
      isClosed: data.isClosed !== undefined ? data.isClosed : false,
      fiscalYear: Number(data.fiscalYear),
    };

    console.log('📤 تحديث الفترة المالية:', payload);

    try {
      const response = await apiRequest<AccountingPeriod | AccountingPeriodUpdateResponse>(`/AccountingPeriods/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      // إذا رجع الـ API كائن فترة مالية مباشرة
      if (response && typeof response === 'object' && 'periodId' in response) {
        console.log('✅ Accounting period updated successfully:', response);
        return response as AccountingPeriod;
      }

      // إذا رجع بشكل { success, data }
      if (response && typeof response === 'object' && 'data' in response) {
        const res = response as AccountingPeriodUpdateResponse;
        if (!res.success || !res.data) {
          const errorMsg = res.message || 'فشل تحديث الفترة المالية';
          console.error('❌ Accounting period update failed:', errorMsg, res);
          throw new Error(errorMsg);
        }
        console.log('✅ Accounting period updated successfully:', res.data);
        return res.data;
      }

      throw new Error('استجابة غير متوقعة من الخادم أثناء تحديث الفترة المالية');
    } catch (error: any) {
      console.error('❌ Accounting period update error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * حذف فترة مالية عبر API
   * DELETE https://localhost:7209/api/AccountingPeriods/{id}
   */
  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف الفترة المالية مطلوب للحذف');
    }

    console.log('🗑️ Deleting accounting period with ID:', id);

    const response = await apiRequest<AccountingPeriodDeleteResponse | { success?: boolean; message?: string } | null | void>(`/AccountingPeriods/${id}`, {
      method: 'DELETE',
    });

    if (response && typeof response === 'object') {
      if ('success' in response && response.success === false) {
        const errorMsg = (response as any).message || 'فشل حذف الفترة المالية';
        console.error('❌ Accounting period delete failed:', errorMsg, response);
        throw new Error(errorMsg);
      }
    }

    console.log('✅ Accounting period deleted successfully');
  },

  /**
   * جلب الفترات المالية المفتوحة فقط
   */
  async getOpen(): Promise<AccountingPeriod[]> {
    const all = await this.getAll();
    return all.filter(p => !p.isClosed);
  },
};

// ============================================
// SystemLog API
// ============================================

export interface SystemLog {
  logID: number;
  userName?: string;
  actionType?: string;
  tableName?: string;
  recordID?: string;
  description?: string;
  actionDate?: string;
  machineName?: string;
  ipAddress?: string;
}

export interface CreateSystemLogData {
  userName?: string;
  actionType?: string;
  tableName?: string;
  recordID?: string;
  description?: string;
  ipAddress?: string;
  machineName?: string;
}

export const systemLogApi = {
  /**
   * جلب جميع سجلات النظام
   * GET /api/SystemLog
   */
  async getAll(): Promise<SystemLog[]> {
    return apiRequest<SystemLog[]>('/SystemLog');
  },

  /**
   * إنشاء سجل جديد
   * POST /api/SystemLog
   */
  async create(data: CreateSystemLogData): Promise<SystemLog> {
    return apiRequest<SystemLog>('/SystemLog', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
};

// ============================================
// SystemAuditLog API (Comprehensive Audit Trail)
// ============================================

export interface PagedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface SystemAuditLogDto {
  auditId: number;
  tableName: string;
  tableDisplayName?: string;
  recordId: string;
  actionType: string;
  oldValues?: string;
  newValues?: string;
  performedAt: string;
  performedByUserId: number;
  performedByUserName?: string;
  sourcePlatform: number;
  performedFromIP?: string;
  performedFromDevice?: string;
}

export interface SystemAuditLogResponse {
  success: boolean;
  message: string;
  data: PagedResponse<SystemAuditLogDto>;
  errors?: string[];
}

export interface SystemAuditLogDetailResponse {
  success: boolean;
  message: string;
  data: SystemAuditLogDto;
  errors?: string[];
}

export const systemAuditLogApi = {
  /**
   * Get paginated system audit logs
   * GET /api/SystemAuditLog
   */
  async getPaged(
    pageNumber: number = 1,
    pageSize: number = 10,
    searchTerm?: string,
    tableName?: string,
    actionType?: string
  ): Promise<PagedResponse<SystemAuditLogDto>> {
    const params = new URLSearchParams();
    params.append('pageNumber', pageNumber.toString());
    params.append('pageSize', pageSize.toString());
    if (searchTerm) params.append('searchTerm', searchTerm);
    if (tableName) params.append('tableName', tableName);
    if (actionType) params.append('actionType', actionType);

    const response = await apiRequest<SystemAuditLogResponse>(`/SystemAuditLog?${params.toString()}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'فشل جلب سجلات التدقيق');
  },

  /**
   * Get single audit log detail
   * GET /api/SystemAuditLog/{id}
   */
  async getById(id: number): Promise<SystemAuditLogDto> {
    const response = await apiRequest<SystemAuditLogDetailResponse>(`/SystemAuditLog/${id}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'فشل جلب تفاصيل السجل');
  }
};

// ============================================
// Accounts API (الدليل المالي)
// ============================================


export interface Account {
  accId: number;
  accCode: number;
  accName: string; // الاسم بالعربية
  accName2: string; // الاسم بالإنجليزية
  accType: number; // 0 = رئيسي، 1 = فرعي
  accParent: number; // معرف الحساب الأب
  accDmType: number; // 0 = مدين، 1 = دائن
  accNote: string | null;
  addUser: number;
  addDate: string; // تاريخ الإضافة
  editUser: number | null;
  editDate: string | null;
  numOfEdit: number | null;
  accStopped: boolean;
  accStoppedType: number | null;
  accountCategory: number;
  reasonsStop: string | null;
  dtpFrom: string | null;
  dtpTo: string | null;
  isLinkWithGroup: boolean | null;
  groupId: number | null;
  currencyId: number;
  isMultiCurrency: boolean;
  taxType: string | null;
  isTaxable: boolean | null;
  isBranchRequired: boolean | null;
}

// Type alias for backward compatibility
export type ApiAccount = Account;

export interface CreateAccountData {
  accCode: number;
  accName: string;
  accName2: string;
  accType: number;
  accParent?: number;
  accDmType: number;
  accNote?: string | null;
  accStopped?: boolean;
  accStoppedType?: number;
  reasonsStop?: string | null;
  accountCategory?: number;
  isBranchRequired?: boolean;
  isCostCenterRequired?: boolean;
  costCenterId?: number;
  dtpFrom?: string | null;
  dtpTo?: string | null;
  isLinkWithGroup?: boolean;
  groupId?: number | null;
  currencyId?: number;
  isMultiCurrency?: boolean;
  isTaxable?: boolean;
  taxType?: string | null;
}

export interface AccountListResponse {
  success: boolean;
  data: Account[];
  message?: string;
}

export interface AccountCreateResponse {
  success: boolean;
  data: Account;
  message?: string;
}

export interface AccountUpdateResponse {
  success: boolean;
  data: Account;
  message?: string;
}

export interface AccountDeleteResponse {
  success: boolean;
  message?: string;
}

export const accountsApi = {
  /**
   * جلب جميع الحسابات
   * GET /api/Accounts
   */
  async getAll(): Promise<Account[]> {
    const response = await apiRequest<Account[] | AccountListResponse>('/Accounts');

    // التحقق من نوع الاستجابة
    if (Array.isArray(response)) {
      return response;
    }

    if (response && typeof response === 'object' && 'data' in response) {
      return (response as AccountListResponse).data || [];
    }

    return [];
  },

  /**
   * جلب حساب واحد
   * GET /api/Accounts/{id}
   */
  async getById(id: number): Promise<Account> {
    return apiRequest<Account>(`/Accounts/${id}`);
  },

  /**
   * إنشاء حساب جديد
   * POST /api/Accounts
   */
  async create(data: CreateAccountData): Promise<Account> {
    const payload = {
      accCode: data.accCode,
      accName: data.accName.trim(),
      accName2: (data.accName2 || '').trim(),
      accType: data.accType,
      accParent: data.accParent || 0,
      accDmType: data.accDmType,
      accNote: data.accNote || null,
      accStopped: data.accStopped || false,
      accStoppedType: data.accStoppedType || 0,
      reasonsStop: data.reasonsStop || null,
      accountCategory: data.accountCategory || 0,
      isBranchRequired: data.isBranchRequired || false,
      isCostCenterRequired: data.isCostCenterRequired || false,
      costCenterId: data.costCenterId || null,
      dtpFrom: data.dtpFrom || null,
      dtpTo: data.dtpTo || null,
      isLinkWithGroup: data.isLinkWithGroup || false,
      groupId: data.groupId || null,
      currencyId: data.currencyId || 1,
      isMultiCurrency: data.isMultiCurrency || false,
      isTaxable: data.isTaxable || false,
      taxType: data.taxType || null,
    };

    const response = await apiRequest<Account | AccountCreateResponse>('/Accounts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (response && typeof response === 'object' && 'data' in response) {
      return (response as AccountCreateResponse).data;
    }

    return response as Account;
  },

  /**
   * تحديث حساب موجود
   * PUT /api/Accounts/{id}
   */
  async update(id: number, data: Partial<CreateAccountData>): Promise<Account> {
    if (id === undefined || id === null) {
      throw new Error('معرف الحساب مطلوب للتحديث');
    }

    const payload: any = {};

    if (data.accCode !== undefined) payload.accCode = data.accCode;
    if (data.accName !== undefined) payload.accName = data.accName.trim();
    if (data.accName2 !== undefined) payload.accName2 = data.accName2.trim();
    if (data.accType !== undefined) payload.accType = data.accType;
    if (data.accParent !== undefined) payload.accParent = data.accParent;
    if (data.accDmType !== undefined) payload.accDmType = data.accDmType;
    if (data.accNote !== undefined) payload.accNote = data.accNote || null;
    if (data.accStopped !== undefined) payload.accStopped = data.accStopped;
    if (data.accStoppedType !== undefined) payload.accStoppedType = data.accStoppedType;
    if (data.reasonsStop !== undefined) payload.reasonsStop = data.reasonsStop || null;
    if (data.accountCategory !== undefined) payload.accountCategory = data.accountCategory;
    if (data.isBranchRequired !== undefined) payload.isBranchRequired = data.isBranchRequired;
    if (data.isCostCenterRequired !== undefined) payload.isCostCenterRequired = data.isCostCenterRequired;
    if (data.costCenterId !== undefined) payload.costCenterId = data.costCenterId;
    if (data.dtpFrom !== undefined) payload.dtpFrom = data.dtpFrom || null;
    if (data.dtpTo !== undefined) payload.dtpTo = data.dtpTo || null;
    if (data.isLinkWithGroup !== undefined) payload.isLinkWithGroup = data.isLinkWithGroup;
    if (data.groupId !== undefined) payload.groupId = data.groupId;
    if (data.currencyId !== undefined) payload.currencyId = data.currencyId;
    if (data.isMultiCurrency !== undefined) payload.isMultiCurrency = data.isMultiCurrency;
    if (data.isTaxable !== undefined) payload.isTaxable = data.isTaxable;
    if (data.taxType !== undefined) payload.taxType = data.taxType || null;

    console.log('📤 API Update Payload:', JSON.stringify(payload, null, 2));
    console.log('📤 API Update URL:', `/Accounts/${id}`);

    const response = await apiRequest<Account | AccountUpdateResponse>(`/Accounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    if (response && typeof response === 'object' && 'data' in response) {
      return (response as AccountUpdateResponse).data;
    }

    return response as Account;
  },

  /**
   * جلب الكود التالي للحساب بناءً على الأب والنوع
   */
  async getNextCode(parentCode: number | null, accType: number): Promise<number> {
    const query = new URLSearchParams({
      accType: accType.toString()
    });
    if (parentCode !== null && parentCode !== undefined) {
      query.append('parentCode', parentCode.toString());
    }

    const response = await apiRequest<ApiResponse<number>>(`/Accounts/next-code?${query.toString()}`);
    return response.data;
  },

  /**
   * حذف حساب
   * DELETE /api/Accounts/{id}
   */
  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف الحساب مطلوب للحذف');
    }

    const response = await apiRequest<AccountDeleteResponse>(`/Accounts/${id}`, {
      method: 'DELETE',
    });

    if (!response.success) {
      throw new Error(response.message || 'فشل حذف الحساب');
    }
  },

  /**
   * جلب الحسابات الفرعية فقط (Leaf Accounts)
   */
  async getLeafAccounts(): Promise<Account[]> {
    const all = await this.getAll();
    // Assuming 'accType === 1' means secondary/leaf account based on interface comments
    // Or we can rely on accType or filtering logic. The duplicate used 'isLeaf' property but ApiAccount has 'accType' (0=Main, 1=Sub).
    // Let's use accType === 1 for now as per comment: accType: number; // 0 = رئيسي، 1 = فرعي
    return all.filter(a => a.accType === 1);
  },
};

// ============================================
// Account Groups API
// ============================================

export interface AccountGroup {
  groupId: number;
  groupName: string;
  description: string;
}

export interface CreateAccountGroupData {
  groupName: string;
  description: string;
}

export interface UpdateAccountGroupData {
  groupName: string;
  description: string;
}

export const accountGroupsApi = {
  /**
   * جلب جميع مجموعات الحسابات من API
   * GET https://localhost:7209/api/AccountGroups
   */
  async getAll(): Promise<AccountGroup[]> {
    try {
      const response = await apiRequest<AccountGroup[]>('/AccountGroups', {
        method: 'GET',
      });

      console.log('📥 Account groups fetched:', response);

      // إذا رجع الـ API array مباشرة
      if (Array.isArray(response)) {
        return response;
      }

      // إذا رجع الـ API object مع data
      if (response && typeof response === 'object' && 'data' in response) {
        const data = (response as any).data;
        if (Array.isArray(data)) {
          return data;
        }
      }

      console.warn('⚠️ Unexpected response format for account groups:', response);
      return [];
    } catch (error: any) {
      console.error('❌ Error fetching account groups:', error);
      throw new Error(error?.message || 'فشل جلب مجموعات الحسابات');
    }
  },

  /**
   * إنشاء مجموعة حسابات جديدة عبر API
   * POST https://localhost:7209/api/AccountGroups
   */
  async create(data: CreateAccountGroupData): Promise<AccountGroup> {
    if (!data.groupName || data.groupName.trim() === '') {
      throw new Error('اسم المجموعة مطلوب');
    }

    const payload: Record<string, any> = {
      groupName: data.groupName.trim(),
      description: data.description || '',
    };

    console.log('📤 إرسال بيانات مجموعة الحسابات:', payload);

    try {
      const response = await apiRequest<AccountGroup>('/AccountGroups', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      console.log('📥 استجابة API لإنشاء مجموعة الحسابات:', response);

      if (response && typeof response === 'object' && 'groupId' in response) {
        console.log('✅ مجموعة الحسابات تم إنشاؤها بنجاح:', response);
        return response;
      }

      console.error('❌ استجابة غير متوقعة:', response);
      throw new Error('استجابة غير متوقعة من الخادم أثناء إنشاء مجموعة الحسابات');
    } catch (error: any) {
      console.error('❌ Account group create error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * تحديث مجموعة حسابات موجودة عبر API
   * PUT https://localhost:7209/api/AccountGroups/{id}
   */
  async update(id: number, data: UpdateAccountGroupData): Promise<AccountGroup> {
    if (!data.groupName || data.groupName.trim() === '') {
      throw new Error('اسم المجموعة مطلوب');
    }

    const payload: Record<string, any> = {
      groupName: data.groupName.trim(),
      description: data.description || '',
    };

    console.log(`📤 تحديث مجموعة الحسابات ${id}:`, payload);

    try {
      const response = await apiRequest<AccountGroup>(`/AccountGroups/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      console.log('📥 استجابة API لتحديث مجموعة الحسابات:', response);

      if (response && typeof response === 'object' && 'groupId' in response) {
        console.log('✅ مجموعة الحسابات تم تحديثها بنجاح:', response);
        return response;
      }

      console.error('❌ استجابة غير متوقعة:', response);
      throw new Error('استجابة غير متوقعة من الخادم أثناء تحديث مجموعة الحسابات');
    } catch (error: any) {
      console.error('❌ Account group update error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * حذف مجموعة حسابات عبر API
   * DELETE https://localhost:7209/api/AccountGroups/{id}
   */
  async delete(id: number): Promise<void> {
    console.log(`🗑️ حذف مجموعة الحسابات ${id}`);

    try {
      await apiRequest(`/AccountGroups/${id}`, {
        method: 'DELETE',
      });

      console.log('✅ مجموعة الحسابات تم حذفها بنجاح');
    } catch (error: any) {
      console.error('❌ Account group delete error:', error);
      throw new Error(error?.message || 'فشل حذف مجموعة الحسابات');
    }
  },
};

// ============================================
// Tax Setups API
// ============================================

export interface TaxSetup {
  taxSetupId: number;
  taxCode: string;
  taxType: 'Sales' | 'Purchases';
  accountId: number;
  taxRate: number;
  isActive: boolean;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  createdBy: string;
  createdDate?: string; // ISO date string
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null; // ISO date string
  notes: string;
}

export interface CreateTaxSetupData {
  taxCode: string;
  taxType: 'Sales' | 'Purchases';
  accountId: number;
  taxRate: number;
  isActive: boolean;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  createdBy: string;
  notes?: string;
}

export interface UpdateTaxSetupData {
  taxCode: string;
  taxType: 'Sales' | 'Purchases';
  accountId: number;
  taxRate: number;
  isActive: boolean;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  lastModifiedBy?: string;
  notes?: string;
}

export const taxSetupsApi = {
  /**
   * جلب جميع إعدادات الضرائب من API
   * GET https://localhost:7209/api/TaxSetups
   */
  async getAll(): Promise<TaxSetup[]> {
    try {
      const response = await apiRequest<TaxSetup[]>('/TaxSetups', {
        method: 'GET',
      });

      console.log('📥 Tax setups fetched:', response);

      // إذا رجع الـ API array مباشرة
      if (Array.isArray(response)) {
        return response;
      }

      // إذا رجع الـ API object مع data
      if (response && typeof response === 'object' && 'data' in response) {
        const data = (response as any).data;
        if (Array.isArray(data)) {
          return data;
        }
      }

      console.warn('⚠️ Unexpected response format for tax setups:', response);
      return [];
    } catch (error: any) {
      console.error('❌ Error fetching tax setups:', error);
      throw new Error(error?.message || 'فشل جلب إعدادات الضرائب');
    }
  },

  /**
   * إنشاء إعداد ضريبة جديد عبر API
   * POST https://localhost:7209/api/TaxSetups
   */
  async create(data: CreateTaxSetupData): Promise<TaxSetup> {
    if (!data.taxCode || data.taxCode.trim() === '') {
      throw new Error('رمز الضريبة مطلوب');
    }
    if (!data.taxType) {
      throw new Error('نوع الضريبة مطلوب');
    }
    if (!data.accountId || data.accountId === 0) {
      throw new Error('الحساب مطلوب');
    }
    if (data.taxRate === undefined || data.taxRate === null) {
      throw new Error('معدل الضريبة مطلوب');
    }
    if (!data.startDate || data.startDate.trim() === '') {
      throw new Error('تاريخ البداية مطلوب');
    }
    if (!data.endDate || data.endDate.trim() === '') {
      throw new Error('تاريخ النهاية مطلوب');
    }
    if (new Date(data.endDate) <= new Date(data.startDate)) {
      throw new Error('تاريخ النهاية يجب أن يكون بعد تاريخ البداية');
    }

    const payload: Record<string, any> = {
      taxCode: data.taxCode.trim(),
      taxType: data.taxType,
      accountId: Number(data.accountId),
      taxRate: Number(data.taxRate),
      isActive: data.isActive !== undefined ? data.isActive : true,
      startDate: data.startDate,
      endDate: data.endDate,
      createdBy: data.createdBy || '',
      notes: data.notes || '',
    };

    console.log('📤 إرسال بيانات إعداد الضريبة:', payload);

    try {
      const response = await apiRequest<TaxSetup>('/TaxSetups', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      console.log('📥 استجابة API لإنشاء إعداد الضريبة:', response);

      if (response && typeof response === 'object' && 'taxSetupId' in response) {
        console.log('✅ إعداد الضريبة تم إنشاؤه بنجاح:', response);
        return response;
      }

      console.error('❌ استجابة غير متوقعة:', response);
      throw new Error('استجابة غير متوقعة من الخادم أثناء إنشاء إعداد الضريبة');
    } catch (error: any) {
      console.error('❌ Tax setup create error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * تحديث إعداد ضريبة موجود عبر API
   * PUT https://localhost:7209/api/TaxSetups/{id}
   */
  async update(id: number, data: UpdateTaxSetupData): Promise<TaxSetup> {
    if (!data.taxCode || data.taxCode.trim() === '') {
      throw new Error('رمز الضريبة مطلوب');
    }
    if (!data.taxType) {
      throw new Error('نوع الضريبة مطلوب');
    }
    if (!data.accountId || data.accountId === 0) {
      throw new Error('الحساب مطلوب');
    }
    if (data.taxRate === undefined || data.taxRate === null) {
      throw new Error('معدل الضريبة مطلوب');
    }
    if (!data.startDate || data.startDate.trim() === '') {
      throw new Error('تاريخ البداية مطلوب');
    }
    if (!data.endDate || data.endDate.trim() === '') {
      throw new Error('تاريخ النهاية مطلوب');
    }
    if (new Date(data.endDate) <= new Date(data.startDate)) {
      throw new Error('تاريخ النهاية يجب أن يكون بعد تاريخ البداية');
    }

    const payload: Record<string, any> = {
      taxCode: data.taxCode.trim(),
      taxType: data.taxType,
      accountId: Number(data.accountId),
      taxRate: Number(data.taxRate),
      isActive: data.isActive !== undefined ? data.isActive : true,
      startDate: data.startDate,
      endDate: data.endDate,
      lastModifiedBy: data.lastModifiedBy || '',
      notes: data.notes || '',
    };

    console.log(`📤 تحديث إعداد الضريبة ${id}:`, payload);

    try {
      const response = await apiRequest<TaxSetup>(`/TaxSetups/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      console.log('📥 استجابة API لتحديث إعداد الضريبة:', response);

      if (response && typeof response === 'object' && 'taxSetupId' in response) {
        console.log('✅ إعداد الضريبة تم تحديثه بنجاح:', response);
        return response;
      }

      console.error('❌ استجابة غير متوقعة:', response);
      throw new Error('استجابة غير متوقعة من الخادم أثناء تحديث إعداد الضريبة');
    } catch (error: any) {
      console.error('❌ Tax setup update error details:', {
        error,
        payload,
        message: error?.message,
      });
      throw error;
    }
  },

  /**
   * حذف إعداد ضريبة عبر API
   * DELETE https://localhost:7209/api/TaxSetups/{id}
   */
  async delete(id: number): Promise<void> {
    console.log(`🗑️ حذف إعداد الضريبة ${id}`);

    try {
      await apiRequest(`/TaxSetups/${id}`, {
        method: 'DELETE',
      });

      console.log('✅ إعداد الضريبة تم حذفه بنجاح');
    } catch (error: any) {
      console.error('❌ Tax setup delete error:', error);
      throw new Error(error?.message || 'فشل حذف إعداد الضريبة');
    }
  },
};


// ============================================
// Journal Entries API
// ============================================

export interface JournalEntryDetail {
  id?: number;
  entryId?: number;
  accCode: number;
  debit?: number;
  credit?: number;
  description?: string;
  costCenterId?: number;
  branchId?: number;
  isTaxable?: boolean;
  accId?: number;
  currencyId?: number;
  amountInCurrency?: number;
  amountInLocalCurrency?: number;
  exchangeRate?: number;
  taxSetupId?: number;
}

export interface JournalEntryHeader {
  entryId: number;
  id?: number;
  entryDate?: string;
  status?: number;
  userId?: string;
  referenceId?: number;
  dateCreated?: string;
  branchId?: number;
  periodId?: number;
  isClosingEntry: boolean;
  isAdjusted: boolean;
  journalTypeId?: number;
  datePosted?: string;
  postedBy?: string;
  isReversingEntry: boolean;
  originalEntryId?: number;
  details: JournalEntryDetail[];
  totalDebit?: number;
  totalCredit?: number;
  isBalanced?: boolean;
}

export interface CreateJournalEntryData {
  entryId: number;
  entryDate?: string;
  status?: number;
  userId?: string;
  referenceId?: number;
  branchId?: number;
  periodId?: number;
  isClosingEntry?: boolean;
  isAdjusted?: boolean;
  journalTypeId?: number;
  isReversingEntry?: boolean;
  originalEntryId?: number;
  details: JournalEntryDetail[];
}

export const journalEntriesApi = {
  /**
   * Get all journal entries
   */
  async getAll(): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>('/JournalEntries');
  },

  /**
   * Get journal entry by ID
   */
  async getById(id: number): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}`);
  },

  /**
   * Get entries by Period
   */
  async getByPeriod(periodId: number): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>(`/JournalEntries/period/${periodId}`);
  },

  /**
   * Get entries by Branch
   */
  async getByBranch(branchId: number): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>(`/JournalEntries/branch/${branchId}`);
  },

  /**
   * Get posted entries
   */
  async getPosted(): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>('/JournalEntries/posted');
  },

  /**
   * Get unposted entries
   */
  async getUnposted(): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>('/JournalEntries/unposted');
  },

  /**
   * Create a new journal entry
   */
  async create(data: CreateJournalEntryData): Promise<JournalEntryHeader> {
    const payload = {
      ...data,
      // Ensure details are valid
      details: data.details.map(d => ({
        ...d,
        debit: d.debit || 0,
        credit: d.credit || 0
      }))
    };
    return apiRequest<JournalEntryHeader>('/JournalEntries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Update a journal entry
   */
  async update(id: number, data: CreateJournalEntryData): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a journal entry
   */
  async delete(id: number): Promise<void> {
    return apiRequest<void>(`/JournalEntries/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Post a journal entry
   */
  async post(id: number, postedBy: string): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}/post`, {
      method: 'POST',
      body: JSON.stringify(postedBy), // Sending string directly as body
      headers: { 'Content-Type': 'application/json' }
    });
  },

  /**
   * Reverse a journal entry
   */
  async reverse(id: number, userId: string): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}/reverse`, {
      method: 'POST',
      body: JSON.stringify(userId),
      headers: { 'Content-Type': 'application/json' }
    });
  },

  /**
   * Unpost a journal entry (return to draft)
   */
  async unpost(id: number): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}/unpost`, {
      method: 'POST',
    });
  },

  /**
   * Bulk post multiple journal entries
   */
  async bulkPost(entryIds: number[]): Promise<{
    totalRequested: number;
    successCount: number;
    failedCount: number;
    results: { entryId: number; success: boolean; message?: string }[];
  }> {
    return apiRequest(`/JournalEntries/post-bulk`, {
      method: 'POST',
      body: JSON.stringify({ entryIds }),
    });
  },

  /**
   * Get unposted entries with filters
   */
  async getUnpostedWithFilter(fromDate?: string, toDate?: string, branchId?: number): Promise<JournalEntryHeader[]> {
    let url = '/JournalEntries/unposted?';
    const params: string[] = [];
    if (fromDate) params.push(`fromDate=${fromDate}`);
    if (toDate) params.push(`toDate=${toDate}`);
    if (branchId) params.push(`branchId=${branchId}`);
    return apiRequest<JournalEntryHeader[]>(url + params.join('&'));
  },

  async getNextNumber(): Promise<number> {
    return apiRequest<number>('/JournalEntries/next-number');
  },
};



// ============================================
// Journal Types API
// ============================================

export interface JournalType {
  journalTypeId: number;
  code: string;
  name: string;
  isSystem: boolean;
  isActive: boolean;
}

export const journalTypesApi = {
  async getAll(): Promise<JournalType[]> {
    return apiRequest<JournalType[]>('/JournalTypes');
  },
  async getActive(): Promise<JournalType[]> {
    return apiRequest<JournalType[]>('/JournalTypes/active');
  }
};

// ============================================
// Reference Types API
// ============================================

export interface ReferenceType {
  referenceId: number;
  referenceName: string;
}

export const referenceTypesApi = {
  async getAll(): Promise<ReferenceType[]> {
    return apiRequest<ReferenceType[]>('/ReferenceTypes');
  }
};

export interface PaymentType {
  paymentTypeId: number;
  paymentTypeName: string;
  defaultAccountId?: number;
}

export interface CreatePaymentTypeData {
  paymentTypeName: string;
  defaultAccountId?: number;
}

export interface UpdatePaymentTypeData extends CreatePaymentTypeData {
  paymentTypeId: number;
}

export interface PaymentTypeListResponse {
  success: boolean;
  message: string;
  data: PaymentType[];
  errors: string[];
}

export interface PaymentTypeCreateResponse {
  success: boolean;
  message: string;
  data: PaymentType;
  errors: string[];
}

export interface PaymentTypeUpdateResponse {
  success: boolean;
  message: string;
  data: PaymentType;
  errors: string[];
}

export const paymentTypesApi = {
  async getAll(): Promise<PaymentType[]> {
    try {
      const response = await apiRequest<ApiResponse<PaymentType[]> | PaymentTypeListResponse>('/PaymentTypes');
      console.log('PaymentTypes API Response:', response);

      // Handle different response formats
      if (response && 'data' in response) {
        if (Array.isArray(response.data)) {
          return response.data;
        }
      }

      // Fallback: if response is directly an array
      if (Array.isArray(response)) {
        return response;
      }

      return [];
    } catch (error) {
      console.error('Error fetching payment types:', error);
      throw error;
    }
  },

  async getById(id: number): Promise<PaymentType> {
    const response = await apiRequest<ApiResponse<PaymentType>>(`/PaymentTypes/${id}`);
    if (response && response.data) {
      return response.data;
    }
    throw new Error('Payment type not found');
  },

  async create(data: CreatePaymentTypeData): Promise<PaymentType> {
    const response = await apiRequest<ApiResponse<PaymentType> | PaymentTypeCreateResponse>('/PaymentTypes', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (response && 'data' in response) {
      return response.data;
    }
    throw new Error('Failed to create payment type');
  },

  async update(id: number, data: CreatePaymentTypeData): Promise<PaymentType> {
    const response = await apiRequest<ApiResponse<PaymentType> | PaymentTypeUpdateResponse>(`/PaymentTypes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    if (response && 'data' in response) {
      return response.data;
    }
    throw new Error('Failed to update payment type');
  },

  async delete(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/PaymentTypes/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================
// Payment Vouchers API
// ============================================

export interface PaymentVoucherLine {
  lineId?: number;
  voucherId?: number;
  debitAccountId: number;
  debitAccountName?: string;
  costCenterId?: number;
  costCenterName?: string;
  description?: string;
  amount: number;
  amountLc: number;
  isTaxable: boolean;
  taxSetupId?: number;
  taxSetupName?: string;
  branchId?: number;
}

export interface PaymentVoucher {
  voucherId: number;
  voucherNumber: string;
  voucherDate: string;
  description?: string;
  beneficiaryName: string;
  beneficiaryId?: number;
  paymentTypeId: number;
  paymentTypeName?: string;
  defaultAccountId?: number;
  creditAccountId: number;
  creditAccountName?: string;
  branchId?: number;
  branchName?: string;
  currencyId: number;
  currencyName?: string;
  exchangeRate?: number;
  totalAmount: number;
  totalAmountLc: number;
  preparedBy: number;
  preparedByName?: string;
  approvedBy?: number;
  approvedByName?: string;
  isApproved: boolean;
  reference?: string;
  createdDate: string;
  lines: PaymentVoucherLine[];
}

export interface CreatePaymentVoucherData {
  voucherNumber: string;
  voucherDate: string;
  description?: string;
  beneficiaryName: string;
  beneficiaryId?: number;
  paymentTypeId: number; // نوع الدفع
  creditAccountId: number; // الحساب الدائن
  branchId?: number;
  currencyId: number;
  exchangeRate?: number;
  totalAmount: number;
  totalAmountLc: number;
  reference?: string;
  lines: {
    debitAccountId: number;
    costCenterId?: number;
    description?: string;
    amount: number;
    amountLc: number;
    isTaxable: boolean;
    taxSetupId?: number;
    branchId?: number;
  }[];
}

export const paymentVouchersApi = {
  /**
   * جلب جميع سندات الصرف
   */
  async getAll(): Promise<PaymentVoucher[]> {
    try {
      const response = await apiRequest<PaymentVoucher[] | { success: boolean; data: PaymentVoucher[]; message?: string }>('/PaymentVouchers');

      // التحقق من نوع الاستجابة
      if (Array.isArray(response)) {
        return response;
      }

      // إذا كانت الاستجابة كائن مع success و data
      if (response && typeof response === 'object' && 'data' in response) {
        const listResponse = response as { success: boolean; data: PaymentVoucher[]; message?: string };

        if (!listResponse.success) {
          const errorMsg = listResponse.message || 'فشل جلب سندات الصرف';
          throw new Error(errorMsg);
        }

        if (!listResponse.data) {
          return [];
        }

        return Array.isArray(listResponse.data) ? listResponse.data : [];
      }

      // إذا كانت الاستجابة كائن غير متوقع
      console.warn('⚠️ استجابة API غير متوقعة:', response);
      return [];
    } catch (error: any) {
      console.error('❌ Error fetching payment vouchers:', error);
      throw error;
    }
  },

  /**
   * جلب سند صرف بالمعرف
   */
  async getById(id: number): Promise<PaymentVoucher> {
    const response = await apiRequest<ApiResponse<PaymentVoucher>>(`/PaymentVouchers/${id}`);
    return response.data;
  },

  /**
   * إنشاء سند صرف جديد
   */
  async create(data: CreatePaymentVoucherData): Promise<PaymentVoucher> {
    const response = await apiRequest<ApiResponse<PaymentVoucher>>('/PaymentVouchers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * تحديث سند صرف
   */
  async update(id: number, data: CreatePaymentVoucherData): Promise<PaymentVoucher> {
    const response = await apiRequest<ApiResponse<PaymentVoucher>>(`/PaymentVouchers/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, voucherId: id }),
    });
    return response.data;
  },

  /**
   * حذف سند صرف
   */
  async delete(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/PaymentVouchers/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * ترحيل سند صرف (اعتماد)
   */
  async approve(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/PaymentVouchers/${id}/approve`, {
      method: 'POST',
    });
  },

  /**
   * الحصول على رقم السند التالي
   */
  async getNextNumber(): Promise<string> {
    const response = await apiRequest<ApiResponse<string>>('/PaymentVouchers/next-number');
    return response.data || `PV-${Date.now()}`;
  }
};

// ============================================
// 🔧 دوال اختبار API - يمكن استدعاؤها من console المتصفح
// ============================================
/**
 * اختبار جلب حساب مباشرة من console
 * 
 * استخدام:
 * testAccountGet(58)
 */
// export async function testAccountGet(accountId: number) {
//   console.log('🧪 ===== بدء اختبار API لجلب الحساب =====');
//   console.log('📋 Account ID:', accountId);

//   try {
//     const token = localStorage.getItem('auth_token');
//     console.log('🔑 Token موجود:', token ? 'نعم' : 'لا');

//     const response = await fetch(`${API_BASE_URL}/Accounts/${accountId}`, {
//       method: 'GET',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${token}`,
//       },
//     });

//     console.log('📥 Status:', response.status, response.statusText);

//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error('❌ خطأ في الاستجابة:', errorText);
//       return { success: false, status: response.status, error: errorText };
//     }

//     const result = await response.json();
//     console.log('✅ نجح الطلب!', result);
//     return { success: true, data: result };
//   } catch (error: any) {
//     console.error('❌ خطأ في الطلب:', error);
//     return { success: false, error: error.message };
//   }
// }

// /**
//  * اختبار تحديث حساب مباشرة من console
//  * 
//  * استخدام:
//  * window.testAccountUpdate(58, { accName: "test2", accName2: "test2", ... })
//  * 
//  * أو استخدم:
//  * testAccountUpdate(58, { accName: "test2", accName2: "test2", ... })
//  */
// export async function testAccountUpdate(accountId: number, testData?: Partial<CreateAccountData>) {
//   console.log('🧪 ===== بدء اختبار API لتحديث الحساب =====');
//   console.log('📋 Account ID:', accountId);

//   // بيانات اختبار افتراضية (مطابقة لـ curl command)
//   const defaultTestData: CreateAccountData = {
//     accCode: 0,
//     accName: "test2",
//     accName2: "string",
//     accType: 0,
//     accParent: 0,
//     accDmType: 0,
//     accNote: "string",
//     isBranchRequired: true,
//     isCostCenterRequired: true,
//     costCenterId: 0,
//     accStopped: true,
//     accStoppedType: 0,
//     accountCategory: 0,
//     reasonsStop: "string",
//     dtpFrom: null,
//     dtpTo: null,
//     isLinkWithGroup: true,
//     groupId: 0,
//     currencyId: 0,
//     isMultiCurrency: true,
//     taxType: "string",
//     isTaxable: true,
//   };

//   const dataToSend = testData ? { ...defaultTestData, ...testData } : defaultTestData;

//   console.log('📤 البيانات المرسلة:', JSON.stringify(dataToSend, null, 2));
//   console.log('🔗 URL:', `${API_BASE_URL}/Accounts/${accountId}`);

//   try {
//     const token = localStorage.getItem('auth_token');
//     console.log('🔑 Token موجود:', token ? 'نعم' : 'لا');

//     const response = await fetch(`${API_BASE_URL}/Accounts/${accountId}`, {
//       method: 'PUT',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${token}`,
//       },
//       body: JSON.stringify(dataToSend),
//     });

//     console.log('📥 Status:', response.status, response.statusText);

//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error('❌ خطأ في الاستجابة:', errorText);
//       try {
//         const errorJson = JSON.parse(errorText);
//         console.error('❌ تفاصيل الخطأ:', errorJson);
//       } catch {
//         console.error('❌ نص الخطأ:', errorText);
//       }
//       return { success: false, status: response.status, error: errorText };
//     }

//     const result = await response.json();
//     console.log('✅ نجح الطلب!', result);
//     return { success: true, data: result };
//   } catch (error: any) {
//     console.error('❌ خطأ في الطلب:', error);
//     return { success: false, error: error.message };
//   }
// }

// // جعل الدوال متاحة في window للوصول من console
// if (typeof window !== 'undefined') {
//   (window as any).testAccountGet = testAccountGet;
//   (window as any).testAccountUpdate = testAccountUpdate;
//   (window as any).accountsApi = accountsApi;
//   console.log('✅ دوال الاختبار متاحة الآن!');
//   console.log('💡 استخدم: testAccountGet(58) لاختبار جلب الحساب');
//   console.log('💡 استخدم: testAccountUpdate(58) لاختبار تحديث الحساب');
//   console.log('💡 أو: accountsApi.update(58, {...}) لاستخدام الدالة الأصلية');
// }


// ============================================
// Receipt Vouchers API
// ============================================

export interface ReceiptVoucherLine {
  lineId?: number;
  voucherId?: number;
  creditAccountId: number;
  creditAccountName?: string; // Corrected: was using debitAccountName in DTO-to-Dto mapping earlier, but interface should follow logic
  costCenterId?: number;
  costCenterName?: string;
  description?: string;
  amount: number;
  amountLc: number;
  isTaxable: boolean;
  taxSetupId?: number;
  taxSetupName?: string;
  branchId?: number;
}

export interface ReceiptVoucher {
  voucherId: number;
  voucherNumber: string;
  voucherDate: string;
  description?: string;
  payerName: string;
  paymentTypeId: number;
  paymentTypeName?: string;
  defaultAccountId?: number;
  debitAccountId: number;
  debitAccountName?: string;
  branchId?: number;
  branchName?: string;
  currencyId: number;
  currencyName?: string;
  exchangeRate?: number;
  totalAmount: number;
  totalAmountLc: number;
  preparedBy: number;
  preparedByName?: string;
  approvedBy?: number;
  approvedByName?: string;
  isApproved: boolean;
  reference?: string;
  createdDate: string;
  lines: ReceiptVoucherLine[];
}

export const receiptVouchersApi = {
  async getAll(): Promise<ReceiptVoucher[]> {
    const response = await apiRequest<ApiResponse<ReceiptVoucher[]>>('/ReceiptVouchers');
    if (response && response.data) {
      return response.data;
    }
    return [];
  },
  async getById(id: number): Promise<ReceiptVoucher> {
    const response = await apiRequest<ApiResponse<ReceiptVoucher>>(`/ReceiptVouchers/${id}`);
    return response.data;
  },
  async create(voucher: Omit<ReceiptVoucher, 'voucherId' | 'createdDate' | 'isApproved' | 'preparedBy'>): Promise<ReceiptVoucher> {
    const response = await apiRequest<ApiResponse<ReceiptVoucher>>('/ReceiptVouchers', {
      method: 'POST',
      body: JSON.stringify(voucher),
    });
    return response.data;
  },
  async update(id: number, voucher: Partial<ReceiptVoucher>): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/ReceiptVouchers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(voucher),
    });
  },
  async delete(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/ReceiptVouchers/${id}`, {
      method: 'DELETE',
    });
  },
  async approve(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/ReceiptVouchers/${id}/approve`, {
      method: 'POST',
    });
  },
  async getNextNumber(): Promise<{ nextNumber: string }> {
    const response = await apiRequest<ApiResponse<string>>('/ReceiptVouchers/next-number');
    return { nextNumber: response.data || `RV-${Date.now()}` };
  },
};

// ============================================
// Opening Balances API
// ============================================

export interface OpeningBalanceAccountDto {
  id: number;
  accId: number;
  accCode?: string;
  accName?: string;
  debit: number;
  credit: number;
  notes?: string;
}

export interface OpeningBalancePartnerDto {
  id: number;
  partnerType: number; // 1: Customer, 2: Supplier
  partnerId: number;
  partnerName?: string;
  accId: number;
  accName?: string;
  debit: number;
  credit: number;
  dueDate?: string;
  reference?: string;
}

export interface OpeningBalanceInventoryDto {
  id: number;
  itemId: number;
  itemName?: string;
  barcode?: string;
  warehouseId: number;
  warehouseName?: string;
  quantity: number;
  unitCost: number;
  totalValue: number;
}

export interface OpeningBalanceDto {
  openingId: number;
  periodId: number;
  periodName?: string;
  fiscalYearId: number;
  year?: number;
  branchId?: number;
  branchName?: string;
  costCenterId?: number;
  costCenterName?: string;
  openingDate: string;
  currencyId: number;
  currencyName?: string;
  exchangeRate: number;
  isPosted: boolean;
  postedEntryId?: number;
  createdBy: number;
  createdByName?: string;
  createdAt: string;
  accounts: OpeningBalanceAccountDto[];
  partners: OpeningBalancePartnerDto[];
  inventoryItems: OpeningBalanceInventoryDto[];
}

export interface CreateOpeningBalanceData {
  periodId: number;
  fiscalYearId: number;
  branchId?: number;
  costCenterId?: number;
  openingDate: string;
  currencyId: number;
  exchangeRate: number;
  accounts: {
    accId: number;
    debit: number;
    credit: number;
    notes?: string;
  }[];
  partners: {
    partnerType: number;
    partnerId: number;
    accId: number;
    debit: number;
    credit: number;
    dueDate?: string;
    reference?: string;
  }[];
  inventoryItems: {
    itemId: number;
    warehouseId: number;
    quantity: number;
    unitCost: number;
  }[];
}

export const openingBalancesApi = {
  async getAll(): Promise<OpeningBalanceDto[]> {
    return apiRequest<OpeningBalanceDto[]>('/OpeningBalances');
  },

  async getById(id: number): Promise<OpeningBalanceDto> {
    return apiRequest<OpeningBalanceDto>(`/OpeningBalances/${id}`);
  },

  async create(data: CreateOpeningBalanceData): Promise<OpeningBalanceDto> {
    return apiRequest<OpeningBalanceDto>('/OpeningBalances', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: number, data: CreateOpeningBalanceData): Promise<void> {
    return apiRequest<void>(`/OpeningBalances/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, openingId: id }),
    });
  },

  async delete(id: number): Promise<void> {
    return apiRequest<void>(`/OpeningBalances/${id}`, {
      method: 'DELETE',
    });
  },

  async post(id: number): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/OpeningBalances/${id}/post`, {
      method: 'POST',
    });
  },
};


// ============================================
// Lookups API
// ============================================

export interface LookupDto {
  id: number;
  name: string;
}

export interface ProductLookupDto extends LookupDto {
  barcode?: string;
}

export interface AccountLookupDto {
  accId: number;
  accCode: string;
  name: string;
  nameAr: string;
  nameEn: string;
}

export const lookupsApi = {
  async getCustomers(): Promise<LookupDto[]> {
    return apiRequest<LookupDto[]>('/Lookups/customers');
  },

  async getSuppliers(): Promise<LookupDto[]> {
    return apiRequest<LookupDto[]>('/Lookups/suppliers');
  },

  async getProducts(): Promise<ProductLookupDto[]> {
    return apiRequest<ProductLookupDto[]>('/Lookups/products');
  },

  async getAccounts(): Promise<AccountLookupDto[]> {
    return apiRequest<AccountLookupDto[]>('/accounts/lookup');
  },
};




export interface GeneralLedger {
  ledgerID: number;
  entryID: number;
  accId: number;
  accCode?: string;
  debit?: number;
  credit?: number;
  balance?: number;
  transactionDate: string;
  description?: string;
  branchID: number;
  costCenterID?: number;
  userID?: number;
  referenceNo?: string;
  currencyID?: number;
  amountInCurrency?: number;
  exchangeRate?: number;
  accName?: string;
  accName_2?: string;
}

export interface AccountLedgerReportDto {
  accId: number;
  accCode: string;
  accName: string;
  openingBalance: number;
  transactions: GeneralLedger[];
  netBalance: number;
}

export interface TrialBalanceDto {
  accCode: number;
  accName: string;
  accName2?: string;
  openingBalance: number;
  totalDebit: number;
  totalCredit: number;
  netBalance: number;
  branchId?: number;
}

export const generalLedgerApi = {
  getLedger: async (params: {
    accId: number;
    fromDate: string;
    toDate: string;
    branchId?: number;
    costCenterId?: number;
  }): Promise<AccountLedgerReportDto> => {
    const query = new URLSearchParams({
      accId: params.accId.toString(),
      fromDate: params.fromDate,
      toDate: params.toDate,
    });
    if (params.branchId) query.append('branchId', params.branchId.toString());
    if (params.costCenterId) query.append('costCenterId', params.costCenterId.toString());

    return apiRequest<AccountLedgerReportDto>(`/GeneralLedger/ledger?${query.toString()}`);
  },

  getTrialBalance: async (params: {
    fromDate: string;
    toDate: string;
    branchId?: number;
  }): Promise<TrialBalanceDto[]> => {
    const query = new URLSearchParams({
      fromDate: params.fromDate,
      toDate: params.toDate,
    });
    if (params.branchId) query.append('branchId', params.branchId.toString());
    return apiRequest<TrialBalanceDto[]>(`/GeneralLedger/trial-balance?${query.toString()}`);
  }
};

// ============================================
// Banks API
// ============================================

export interface Bank {
  bankID: number;
  bankName: string;
  bankCode?: string;
  swiftCode?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  website?: string;
  isActive: boolean;
  createdDate: string;
  createdBy?: number;
  modifiedDate?: string;
  modifiedBy?: number;
}

export interface BankAccount {
  bankAccountID: number;
  bankID: number;
  bankName?: string;
  branchID: number;
  accountName: string;
  accountNumber: string;
  iban?: string;
  accountType: number;
  accountStatus: number;
  gl_AccountID: number;
  currencyID: number;
  currencyName?: string;
  allowMultiCurrency: boolean;
  exchangeRatePolicy?: number;
  defaultCostCenter?: number;
  exchangeDiffAccountID?: number;
  openingBalance: number;
  openingBalanceDate: string; // ISO Date
  openingBalanceVoucher?: string;
  supportsChecks: boolean;
  supportsTransfers: boolean;
  supportsReconciliation: boolean;
  isHidden: boolean;
  notes?: string;
  lastReconciliationDate?: string;
  currentBalance: number;
  availableBalance: number;
  hasTransactions: boolean;
  createdBy: number;
  createdDate: string;
  modifiedBy?: number;
  modifiedDate?: string;
  swiftCode?: string;
  requireCheckApproval: boolean;
}

export interface CreateBankAccountData {
  bankID: number;
  branchID: number;
  accountName: string;
  accountNumber: string;
  iban?: string;
  accountType: number;
  accountStatus: number;
  gl_AccountID: number;
  currencyID: number;
  allowMultiCurrency?: boolean;
  exchangeRatePolicy?: number;
  defaultCostCenter?: number;
  exchangeDiffAccountID?: number;
  openingBalance?: number;
  openingBalanceDate: string;
  openingBalanceVoucher?: string;
  supportsChecks?: boolean;
  supportsTransfers?: boolean;
  supportsReconciliation?: boolean;
  isHidden?: boolean;
  notes?: string;
  createdBy: number;
  swiftCode?: string;
  requireCheckApproval?: boolean;
}

export interface UpdateBankAccountData {
  bankAccountID: number;
  bankID: number;
  branchID: number;
  accountName: string;
  accountNumber: string;
  iban?: string;
  accountType: number;
  accountStatus: number;
  gl_AccountID: number;
  currencyID: number;
  allowMultiCurrency?: boolean;
  exchangeRatePolicy?: number;
  defaultCostCenter?: number;
  exchangeDiffAccountID?: number;
  openingBalance?: number;
  openingBalanceDate: string;
  openingBalanceVoucher?: string;
  supportsChecks?: boolean;
  supportsTransfers?: boolean;
  supportsReconciliation?: boolean;
  isHidden?: boolean;
  notes?: string;
  modifiedBy: number;
  swiftCode?: string;
  requireCheckApproval?: boolean;
}

export const bankAccountsApi = {
  async getAll(bankId?: number): Promise<BankAccount[]> {
    const query = bankId ? `?bankId=${bankId}` : '';
    const response = await apiRequest<ApiResponse<BankAccount[]>>(`/BankAccounts${query}`);
    return response.data || [];
  },

  async getById(id: number): Promise<BankAccount> {
    const response = await apiRequest<ApiResponse<BankAccount>>(`/BankAccounts/${id}`);
    return response.data;
  },

  async create(data: CreateBankAccountData): Promise<BankAccount> {
    const response = await apiRequest<ApiResponse<BankAccount>>('/BankAccounts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async update(id: number, data: UpdateBankAccountData): Promise<BankAccount> {
    const response = await apiRequest<ApiResponse<BankAccount>>(`/BankAccounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<void>>(`/BankAccounts/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل الحذف');
    }
  },

  async toggleStatus(id: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/BankAccounts/${id}/toggle-status`, {
      method: 'POST',
    });
    return { message: response.message };
  },
};


export const banksApi = {
  async getAll(): Promise<Bank[]> {
    const response = await apiRequest<ApiResponse<Bank[]>>('/Banks');
    return response.data || [];
  },

  async getById(id: number): Promise<Bank> {
    const response = await apiRequest<ApiResponse<Bank>>(`/Banks/${id}`);
    return response.data;
  },

  async create(data: Partial<Bank>): Promise<Bank> {
    const response = await apiRequest<ApiResponse<Bank>>('/Banks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async update(id: number, data: Partial<Bank>): Promise<Bank> {
    const response = await apiRequest<ApiResponse<Bank>>(`/Banks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<void>>(`/Banks/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل الحذف');
    }
  },

  async toggleStatus(id: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/Banks/${id}/toggle-status`, {
      method: 'POST',
    });
    return { message: response.message };
  },

  async getAccountCount(id: number): Promise<number> {
    const response = await apiRequest<ApiResponse<number>>(`/Banks/${id}/account-count`);
    return response.data;
  },
};

// ============================================
// CheckBooks API
// ============================================

export interface CheckBook {
  checkBookID: number;
  bankAccountID: number;
  checkBookNumber: string;
  checkBookName?: string;
  startCheckNumber: number;
  endCheckNumber: number;
  currentCheckNumber: number;
  issueDate: string;
  status: number; // 1=Active, 2=Finished, 3=Cancelled, 4=Reserved
  alertBeforeEnd: number;
  createdBy?: number;
  createdDate: string;
  modifiedBy?: number;
  modifiedDate?: string;
  // Nested objects from backend
  bankAccount?: {
    accountName: string;
    accountNumber: string;
    bank?: {
      bankName: string;
    };
  };
  // Calculated field
  remainingChecks?: number;
}

export const checkBooksApi = {
  async getAll(): Promise<CheckBook[]> {
    const response = await apiRequest<ApiResponse<CheckBook[]>>('/CheckBooks');
    return response.data || [];
  },

  async getById(id: number): Promise<CheckBook> {
    const response = await apiRequest<ApiResponse<CheckBook>>(`/CheckBooks/${id}`);
    return response.data;
  },

  async getByBankAccount(bankAccountId: number): Promise<CheckBook[]> {
    const response = await apiRequest<ApiResponse<CheckBook[]>>(`/CheckBooks/bank-account/${bankAccountId}`);
    return response.data || [];
  },

  async getLowStock(): Promise<CheckBook[]> {
    const response = await apiRequest<ApiResponse<CheckBook[]>>('/CheckBooks/low-stock');
    return response.data || [];
  },

  async create(data: Partial<CheckBook>): Promise<CheckBook> {
    const response = await apiRequest<ApiResponse<CheckBook>>('/CheckBooks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async update(id: number, data: Partial<CheckBook>): Promise<CheckBook> {
    const response = await apiRequest<ApiResponse<CheckBook>>(`/CheckBooks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<void>>(`/CheckBooks/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل الحذف');
    }
  },

  async toggleStatus(id: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/CheckBooks/${id}/toggle-status`, {
      method: 'POST',
    });
    return { message: response.message };
  },
};

// ============================================
// Issued Checks API
// ============================================

export interface IssuedCheck {
  checkID: number;
  checkBookID: number;
  bankAccountID: number;
  checkNumber: number;
  checkDate: string;
  payeeName: string;
  payeeID?: string;
  amount: number;
  currencyID: number;
  exchangeRate: number;
  baseCurrencyAmount: number;
  checkAmountInWords?: string;
  purpose?: string;
  branchID: number;
  gl_AccountID: number;
  costCenterID?: number;
  notes?: string;
  status: number; // 1=Issued, 2=Paid, 3=Cancelled, 4=Bounced, 5=Reserved
  approvalStatus?: number; // 1=Pending, 2=Approved, 3=Rejected
  isPosted: boolean;
  postedDate?: string;
  postedBy?: number;
  isPrinted: boolean;
  printedDate?: string;
  printedBy?: number;
  paymentDate?: string;
  clearingDate?: string;
  createdBy?: number;
  createdDate: string;
  modifiedBy?: number;
  modifiedDate?: string;
  // Nested from backend
  checkBook?: {
    checkBookNumber: string;
    bankAccount?: {
      accountName: string;
      bank?: {
        bankName: string;
      };
    };
  };
  bankAccount?: {
    accountName: string;
  };
  currency?: {
    currency_Name: string;
  };
  transactions?: CheckTransaction[];
}

export interface CheckTransaction {
  transactionID: number;
  checkID: number;
  transactionType: number; // 1=Issue, 2=Payment, 3=Cancel, 4=Bounce, 5=Approval, 6=Posting, 7=Printing, 8=Modification
  amount?: number;
  oldStatus?: number;
  newStatus?: number;
  description?: string;
  createdBy?: number;
  createdDate: string;
}

export const issuedChecksApi = {
  async getAll(): Promise<IssuedCheck[]> {
    const response = await apiRequest<ApiResponse<IssuedCheck[]>>('/IssuedChecks');
    return response.data || [];
  },

  async getById(id: number): Promise<IssuedCheck> {
    const response = await apiRequest<ApiResponse<IssuedCheck>>(`/IssuedChecks/${id}`);
    return response.data;
  },

  async getByBankAccount(bankAccountId: number): Promise<IssuedCheck[]> {
    const response = await apiRequest<ApiResponse<IssuedCheck[]>>(`/IssuedChecks/by-bank-account/${bankAccountId}`);
    return response.data || [];
  },

  async getByStatus(status: number): Promise<IssuedCheck[]> {
    const response = await apiRequest<ApiResponse<IssuedCheck[]>>(`/IssuedChecks/by-status/${status}`);
    return response.data || [];
  },

  async getByDateRange(fromDate: string, toDate: string): Promise<IssuedCheck[]> {
    const response = await apiRequest<ApiResponse<IssuedCheck[]>>(`/IssuedChecks/by-date-range?fromDate=${fromDate}&toDate=${toDate}`);
    return response.data || [];
  },

  async create(data: Partial<IssuedCheck>): Promise<IssuedCheck> {
    const response = await apiRequest<ApiResponse<IssuedCheck>>('/IssuedChecks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async update(id: number, data: Partial<IssuedCheck>): Promise<IssuedCheck> {
    const response = await apiRequest<ApiResponse<IssuedCheck>>(`/IssuedChecks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<void>>(`/IssuedChecks/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل الحذف');
    }
  },

  async post(id: number, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/post`, {
      method: 'POST',
      body: JSON.stringify(userId),
    });
    return { message: response.message };
  },

  async pay(id: number, paymentDate: string, clearingDate: string | null, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/pay`, {
      method: 'POST',
      body: JSON.stringify({ paymentDate, clearingDate, userId }),
    });
    return { message: response.message };
  },

  async cancel(id: number, reason: string, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason, userId }),
    });
    return { message: response.message };
  },

  async bounce(id: number, reason: string, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/bounce`, {
      method: 'POST',
      body: JSON.stringify({ reason, userId }),
    });
    return { message: response.message };
  },

  async approve(id: number, userId: number): Promise<{ message: string }> {
    const response = await apiRequest<ApiResponse<null>>(`/IssuedChecks/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(userId),
    });
    return { message: response.message };
  },

  async reject(id: number, reason: string, userId: number): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/IssuedChecks/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason, userId }),
    });
  },
};


// ============================================
// Product Groups API (مجموعات المنتجات)
// ============================================

export interface ProductGroup {
  groupId: number;
  groupName: string;
  status: boolean;
  arrayShow: number;
}

export interface CreateProductGroupData {
  groupName: string;
  status?: boolean;
  arrayShow?: number;
}

interface ProductGroupListResponse {
  success: boolean;
  message: string;
  data: ProductGroup[];
}

interface ProductGroupSingleResponse {
  success: boolean;
  message: string;
  data: ProductGroup;
  errors: string[];
}

export const productGroupsApi = {
  /**
   * جلب جميع مجموعات المنتجات
   * GET https://localhost:7209/api/ProductsGroups
   */
  async getAll(): Promise<ProductGroup[]> {
    console.log('📡 جلب مجموعات المنتجات من API: /ProductsGroups');
    try {
      const response = await apiRequest<ProductGroup[] | ProductGroupListResponse>('/ProductsGroups');

      if (Array.isArray(response)) {
        console.log('✅ استجابة API لمجموعات المنتجات (مصفوفة):', response.length, 'عنصر');
        return response;
      }

      if (response && typeof response === 'object' && 'data' in response) {
        const listResponse = response as ProductGroupListResponse;
        console.log('📦 استجابة API (كائن):', { success: listResponse.success, message: listResponse.message, dataLength: listResponse.data?.length });

        if (!listResponse.success) {
          const errorMsg = listResponse.message || 'فشل جلب مجموعات المنتجات';
          console.error('❌ API returned success=false:', errorMsg);
          throw new Error(errorMsg);
        }

        if (!listResponse.data) {
          console.warn('⚠️ API returned success=true but data is null/undefined');
          return [];
        }

        return listResponse.data;
      }

      console.warn('⚠️ استجابة غير متوقعة من API:', response);
      return [];
    } catch (error) {
      console.error('❌ خطأ في جلب مجموعات المنتجات:', error);
      throw error;
    }
  },

  /**
   * جلب مجموعة منتجات بالمعرف
   * GET https://localhost:7209/api/ProductsGroups/{id}
   */
  async getById(id: number): Promise<ProductGroup> {
    const response = await apiRequest<ProductGroup | ProductGroupSingleResponse>(`/ProductsGroups/${id}`);

    if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
      const singleResponse = response as ProductGroupSingleResponse;
      if (!singleResponse.success) {
        throw new Error(singleResponse.message || 'فشل جلب مجموعة المنتجات');
      }
      return singleResponse.data;
    }

    return response as ProductGroup;
  },

  /**
   * إنشاء مجموعة منتجات جديدة
   * POST https://localhost:7209/api/ProductsGroups
   */
  async create(data: CreateProductGroupData): Promise<ProductGroup> {
    console.log('📝 إنشاء مجموعة منتجات جديدة:', data);
    const response = await apiRequest<ProductGroup | ProductGroupSingleResponse>('/ProductsGroups', {
      method: 'POST',
      body: JSON.stringify({
        groupName: data.groupName,
        status: data.status !== undefined ? data.status : true,
        arrayShow: data.arrayShow || 0,
      }),
    });

    if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
      const singleResponse = response as ProductGroupSingleResponse;
      if (!singleResponse.success) {
        throw new Error(singleResponse.message || 'فشل إنشاء مجموعة المنتجات');
      }
      return singleResponse.data;
    }

    return response as ProductGroup;
  },

  /**
   * تحديث مجموعة منتجات
   * PUT https://localhost:7209/api/ProductsGroups/{id}
   */
  async update(id: number, data: CreateProductGroupData): Promise<ProductGroup> {
    console.log(`📝 تحديث مجموعة المنتجات ${id}:`, data);
    const response = await apiRequest<ProductGroup | ProductGroupSingleResponse>(`/ProductsGroups/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        groupId: id,
        groupName: data.groupName,
        status: data.status !== undefined ? data.status : true,
        arrayShow: data.arrayShow || 0,
      }),
    });

    if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
      const singleResponse = response as ProductGroupSingleResponse;
      if (!singleResponse.success) {
        throw new Error(singleResponse.message || 'فشل تحديث مجموعة المنتجات');
      }
      return singleResponse.data;
    }

    return response as ProductGroup;
  },

  /**
   * حذف مجموعة منتجات
   * DELETE https://localhost:7209/api/ProductsGroups/{id}
   */
  async delete(id: number): Promise<void> {
    console.log(`🗑️ حذف مجموعة المنتجات ${id}`);
    return apiRequest<void>(`/ProductsGroups/${id}`, {
      method: 'DELETE',
    });
  },
};
