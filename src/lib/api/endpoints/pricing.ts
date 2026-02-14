/**
 * API قوائم الأسعار - GET/POST/PUT/DELETE /Pricing/price-lists
 */
import { apiRequest } from '../client';

/** استجابة API لقائمة أسعار */
export interface ApiPriceList {
  priceListId: number;
  listName: string;
  description: string;
  isActive: boolean;
}

interface PriceListListResponse {
  success: boolean;
  message: string;
  data: ApiPriceList[];
}

interface PriceListCreateResponse {
  success: boolean;
  message: string;
  data: ApiPriceList;
}

interface PriceListUpdateResponse {
  success: boolean;
  message: string;
  data: ApiPriceList;
}

interface PriceListDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
}

export interface CreatePriceListApiData {
  listName: string;
  description?: string;
  isActive: boolean;
}

export interface UpdatePriceListApiData extends CreatePriceListApiData {
  priceListId: number;
}

export const pricingApi = {
  /**
   * جلب جميع قوائم الأسعار من API
   * GET https://localhost:7209/api/Pricing/price-lists
   */
  async getAllPriceLists(): Promise<ApiPriceList[]> {
    const response = await apiRequest<PriceListListResponse>('/Pricing/price-lists');
    return response.data || [];
  },

  /**
   * إنشاء قائمة أسعار جديدة عبر API
   * POST https://localhost:7209/api/Pricing/price-lists
   */
  async createPriceList(data: CreatePriceListApiData): Promise<ApiPriceList> {
    const response = await apiRequest<PriceListCreateResponse>('/Pricing/price-lists', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء قائمة الأسعار');
    }

    return response.data;
  },

  /**
   * تحديث قائمة أسعار موجودة عبر API
   * PUT https://localhost:7209/api/Pricing/price-lists/{priceListId}
   */
  async updatePriceList(data: UpdatePriceListApiData): Promise<ApiPriceList> {
    const response = await apiRequest<PriceListUpdateResponse>(`/Pricing/price-lists/${data.priceListId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث قائمة الأسعار');
    }

    return response.data;
  },

  /**
   * حذف قائمة أسعار عبر API
   * DELETE https://localhost:7209/api/Pricing/price-lists/{priceListId}
   */
  async deletePriceList(priceListId: number): Promise<void> {
    const response = await apiRequest<PriceListDeleteResponse>(`/Pricing/price-lists/${priceListId}`, {
      method: 'DELETE',
    });

    if (!response.success) {
      throw new Error(response.message || 'فشل حذف قائمة الأسعار');
    }
  },
};

// ============================================
// Branch Assignments API
// ============================================

/** استجابة API لربط فرع بقائمة أسعار */
export interface ApiBranchAssignment {
  assignmentId: number;
  priceListId: number;
  listName: string;
  branchId: number;
  branchName: string;
  isDefault: boolean;
  priority: number;
}

interface BranchAssignmentListResponse {
  success: boolean;
  message: string;
  data: ApiBranchAssignment[];
}

interface BranchAssignmentSingleResponse {
  success: boolean;
  message: string;
  data: ApiBranchAssignment;
}

interface BranchAssignmentCreateResponse {
  success: boolean;
  message: string;
  data: ApiBranchAssignment;
}

interface BranchAssignmentUpdateResponse {
  success: boolean;
  message: string;
  data: ApiBranchAssignment;
}

interface BranchAssignmentDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
}

export interface CreateBranchAssignmentApiData {
  priceListId: number;
  branchId: number;
  isDefault: boolean;
  priority: number;
}

export interface UpdateBranchAssignmentApiData extends CreateBranchAssignmentApiData {
  assignmentId: number;
}

export const branchAssignmentsApi = {
  /**
   * جلب جميع ربط الفروع بقوائم الأسعار من API
   * GET https://localhost:7209/api/Pricing/branch-assignments
   */
  async getAll(): Promise<ApiBranchAssignment[]> {
    const response = await apiRequest<BranchAssignmentListResponse>('/Pricing/branch-assignments');
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل جلب ربط الفروع');
    }
    return response.data;
  },

  /**
   * جلب ربط محدد بالمعرف
   * GET https://localhost:7209/api/Pricing/branch-assignments/{id}
   */
  async getById(id: number): Promise<ApiBranchAssignment> {
    const response = await apiRequest<BranchAssignmentSingleResponse>(`/Pricing/branch-assignments/${id}`);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل جلب ربط الفرع');
    }
    return response.data;
  },

  /**
   * إنشاء ربط فرع جديد بقائمة أسعار عبر API
   * POST https://localhost:7209/api/Pricing/branch-assignments
   */
  async create(data: CreateBranchAssignmentApiData): Promise<ApiBranchAssignment> {
    const response = await apiRequest<BranchAssignmentCreateResponse>('/Pricing/branch-assignments', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء ربط الفرع');
    }

    return response.data;
  },

  /**
   * تحديث ربط فرع موجود عبر API
   * PUT https://localhost:7209/api/Pricing/branch-assignments/{id}
   */
  async update(id: number, data: CreateBranchAssignmentApiData): Promise<ApiBranchAssignment> {
    if (!id || id === 0) {
      throw new Error('معرف الربط مطلوب للتحديث');
    }

    // التأكد من أن جميع القيم صحيحة + إرسال assignmentId في الـ body (الخادم قد يتوقعه)
    const payload: UpdateBranchAssignmentApiData = {
      assignmentId: Number(id),
      priceListId: Number(data.priceListId) || 0,
      branchId: Number(data.branchId) || 0,
      isDefault: Boolean(data.isDefault),
      priority: Number(data.priority) || 1,
    };

    // التحقق من صحة البيانات قبل الإرسال
    if (!payload.priceListId || payload.priceListId === 0) {
      throw new Error('معرف قائمة الأسعار مطلوب');
    }
    if (!payload.branchId || payload.branchId === 0) {
      throw new Error('معرف الفرع مطلوب');
    }
    if (!payload.priority || payload.priority < 1) {
      throw new Error('الأولوية يجب أن تكون أكبر من 0');
    }

    const doRequest = () =>
      apiRequest<BranchAssignmentUpdateResponse>(`/Pricing/branch-assignments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

    try {
      const response = await doRequest();
      if (!response.success || !response.data) {
        throw new Error((response as { message?: string }).message || 'فشل تحديث ربط الفرع');
      }
      return response.data;
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message : String(firstErr);
      // إذا كان الخطأ 500 (NullReference في الخادم) نعيد المحاولة مرة واحدة
      if (msg.includes('Object reference not set') || msg.includes('500')) {
        await new Promise((r) => setTimeout(r, 400));
        const response = await doRequest();
        if (!response.success || !response.data) {
          throw new Error((response as { message?: string }).message || 'فشل تحديث ربط الفرع');
        }
        return response.data;
      }
      throw firstErr;
    }
  },

  /**
   * حذف ربط فرع عبر API
   * DELETE https://localhost:7209/api/Pricing/branch-assignments/{id}
   */
  async delete(id: number): Promise<void> {
    const response = await apiRequest<BranchAssignmentDeleteResponse>(`/Pricing/branch-assignments/${id}`, {
      method: 'DELETE',
    });

    if (!response.success) {
      throw new Error(response.message || 'فشل حذف ربط الفرع');
    }
  },
};

// ============================================
// Central Control (Dashboard & Update Price)
// ============================================

/** عنصر لوحة التحكم المركزي من API */
export interface ApiDashboardItem {
  productId: number;
  proName: string;
  groupId: number;
  uomId: number;
  unitName: string;
  unitCost: number;
  currentPrice: number;
  minPrice: number;
  priceId: number | null;
  startDate: string | null;
  endDate: string | null;
}

/** بيانات تحديث السعر */
export interface UpdatePriceApiData {
  productId: number;
  priceListId: number;
  uomId: number;
  newPrice: number;
  minPrice: number;
  startDate: string;
  endDate: string;    
}

interface DashboardResponse {
  success?: boolean;
  message?: string;
  data?: ApiDashboardItem[];
}

export interface GetDashboardParams {
  priceListId?: number;
  branchId?: number;
}

export const pricingCentralApi = {
  /**
   * جلب بيانات التحكم المركزي (أصناف وأسعار) مع فلترة اختيارية
   * GET /api/Pricing/dashboard?priceListId=...&branchId=...
   */
  async getDashboard(params?: GetDashboardParams): Promise<ApiDashboardItem[]> {
    const query = new URLSearchParams();
    const priceListId = params?.priceListId != null ? Number(params.priceListId) : undefined;
    const branchId = params?.branchId != null ? Number(params.branchId) : undefined;
    if (priceListId !== undefined && !Number.isNaN(priceListId)) {
      query.set('priceListId', String(priceListId));
    }
    if (branchId !== undefined && !Number.isNaN(branchId)) {
      query.set('branchId', String(branchId));
    }
    const qs = query.toString();
    const url = qs ? `/Pricing/dashboard?${qs}` : '/Pricing/dashboard';
    const response = await apiRequest<ApiDashboardItem[] | DashboardResponse>(url);
    if (Array.isArray(response)) {
      return response;
    }
    const res = response as DashboardResponse;
    if (res.data) return res.data;
    throw new Error(res.message || 'فشل جلب بيانات التحكم المركزي');
  },

  /**
   * تحديث سعر صنف (وتواريخ البداية/النهاية)
   * POST /api/Pricing/update-price?userId={userId}
   * Body: productId, priceListId, uomId, newPrice, minPrice, startDate (ISO), endDate (ISO)
   */
  async updatePrice(userId: number, data: UpdatePriceApiData): Promise<unknown> {
    const payload: UpdatePriceApiData = {
      productId: Number(data.productId),
      priceListId: Number(data.priceListId),
      uomId: Number(data.uomId),
      newPrice: Number(data.newPrice),
      minPrice: Number(data.minPrice),
      startDate: typeof data.startDate === 'string' && data.startDate ? data.startDate : new Date().toISOString(),
      endDate: typeof data.endDate === 'string' && data.endDate ? data.endDate : new Date().toISOString(),
    };
    const response = await apiRequest<{ success?: boolean; message?: string; errors?: string[] }>(
      `/Pricing/update-price?userId=${encodeURIComponent(userId)}`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    if (response && typeof response === 'object') {
      const res = response as { success?: boolean; message?: string; errors?: string[] };
      if (res.success === false) {
        const msg = res.message || (Array.isArray(res.errors) ? res.errors.join('; ') : '') || 'فشل تحديث السعر';
        throw new Error(msg);
      }
      if (Array.isArray(res.errors) && res.errors.length > 0) {
        throw new Error(res.errors.join('; '));
      }
    }
    return response;
  },
};
