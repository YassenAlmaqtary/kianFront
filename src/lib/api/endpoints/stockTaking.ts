/**
 * API جرد الأصناف - StockTaking
 * POST /StockTaking/search - البحث في مستندات الجرد حسب التاريخ/الفرع/المستودع/الحالة
 */
import { apiRequest } from '../client';

export interface StockTakingSearchRequest {
  fromDate?: string | null;
  toDate?: string | null;
  branchId?: number | null;
  storeId?: number | null;
  statusId?: number | null;
}

export interface StockTakingDto {
  takingId: number;
  takingNo: string;
  storeName: string | null;
  takingDate: string;
  takingTypeName: string | null;
  branchName: string | null;
  statusName: string | null;
  responsibleUserId?: number | null;
  responsibleName: string | null;
  createdByUserId?: number | null;
  createdByUserName: string | null;
  notes: string | null;
}

interface StockTakingResponse {
  success?: boolean;
  message?: string;
  data?: StockTakingDto[];
  errors?: string[];
}

/** صنف من مستودع للجرد - GET /StockTaking/store-items/{storeId} */
export interface StockTakingStoreItemDto {
  itemId: number;
  itemName: string;
  barcode: string;
  unitId: number;
  unitName: string;
  batchNumber: string;
  expiryDate?: string;
  systemQty?: number;
  averageCost?: number;
}

interface StoreItemsResponse {
  success?: boolean;
  message?: string;
  data?: StockTakingStoreItemDto[];
  errors?: string[];
}

/** تفصيلة بند جرد للطلب POST /StockTaking (كما في Swagger - بدون detailId في الطلب) */
export interface StockTakingDetailDto {
  itemId: number;
  unitId: number;
  batchNumber: string;
  expiryDate?: string | null;
  systemQty: number;
  countedQty: number;
  differenceQty: number;
  averageCost: number;
  differenceValue: number;
  notes?: string;
}

/** طلب إنشاء/تحديث مستند جرد - POST /StockTaking */
export interface StockTakingCreateRequest {
  takingId?: number;
  branchId?: number | null;
  storeId: number;
  takingDate: string;
  takingType: number;
  responsibleUserId: number;
  notes?: string;
  createdBy: number;
  details: StockTakingDetailDto[];
}

interface StockTakingCreateResponse {
  success?: boolean;
  message?: string;
  data?: unknown;
  errors?: string[];
}

/** تفصيلة بند من استجابة GET /StockTaking/{id} */
export interface StockTakingDetailResponseDto {
  detailId: number;
  itemId: number;
  itemName?: string | null;
  barcode?: string | null;
  unitId: number;
  unitName?: string | null;
  batchNumber?: string | null;
  expiryDate?: string | null;
  systemQty: number;
  countedQty: number;
  differenceQty: number;
  averageCost: number;
  differenceValue: number;
  notes?: string | null;
}

/** رأس وتفاصيل مستند جرد - استجابة GET /StockTaking/{id} */
export interface StockTakingByIdDto {
  takingId: number;
  takingNo: string;
  storeId: number;
  storeName?: string | null;
  branchId?: number | null;
  branchName?: string | null;
  takingDate: string;
  takingType: number;
  takingTypeName?: string | null;
  statusId: number;
  statusName?: string | null;
  responsibleUserId?: number | null;
  responsibleUserName?: string | null;
  notes?: string | null;
  createdBy?: number | null;
  createdDate?: string | null;
  postedBy?: number | null;
  postedDate?: string | null;
  totalDifferenceValue?: number;
  itemsWithDifference?: number;
  details: StockTakingDetailResponseDto[];
}

interface StockTakingByIdResponse {
  success?: boolean;
  message?: string;
  data?: StockTakingByIdDto;
  errors?: string[];
}

export const stockTakingApi = {
  /** جلب كل مستندات الجرد بدون فلاتر - GET /StockTaking */
  async getAll(): Promise<StockTakingDto[]> {
    const response = await apiRequest<StockTakingResponse>('/StockTaking');
    if (!response) return [];
    if (Array.isArray((response as StockTakingResponse).data)) {
      return (response as StockTakingResponse).data ?? [];
    }
    return [];
  },

  /** البحث في مستندات الجرد مع فلاتر - POST /StockTaking/search */
  async search(payload: StockTakingSearchRequest): Promise<StockTakingDto[]> {
    const body: StockTakingSearchRequest = {
      fromDate: payload.fromDate ?? null,
      toDate: payload.toDate ?? null,
      branchId: payload.branchId ?? null,
      storeId: payload.storeId ?? null,
      statusId: payload.statusId ?? null,
    };
    const response = await apiRequest<StockTakingResponse>('/StockTaking/search', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    if (!response) return [];
    if (Array.isArray((response as StockTakingResponse).data)) {
      return (response as StockTakingResponse).data ?? [];
    }
    return [];
  },

  /** جلب تفاصيل مستند جرد - GET /StockTaking/{id} */
  async getById(id: number): Promise<StockTakingByIdDto | null> {
    const response = await apiRequest<StockTakingByIdResponse>(`/StockTaking/${id}`);
    const res = response as StockTakingByIdResponse;
    if (res?.errors?.length) return null;
    return res?.data ?? null;
  },

  /** اعتماد مستند الجرد - POST /StockTaking/{id}/post */
  async post(id: number, userId: number): Promise<void> {
    const res = await apiRequest<{ success?: boolean; message?: string; errors?: string[] }>(
      `/StockTaking/${id}/post`,
      { method: 'POST', body: JSON.stringify({ userId }) },
    );
    if (res?.errors?.length) throw new Error(res.errors.join(', ') || (res as { message?: string }).message || 'Post failed');
    if ((res as { success?: boolean }).success === false)
      throw new Error((res as { message?: string }).message || 'Post failed');
  },

  /** إلغاء مستند الجرد - POST /StockTaking/{id}/cancel */
  async cancel(id: number, userId: number): Promise<void> {
    const res = await apiRequest<{ success?: boolean; message?: string; errors?: string[] }>(
      `/StockTaking/${id}/cancel`,
      { method: 'POST', body: JSON.stringify({ userId }) },
    );
    if (res?.errors?.length) throw new Error(res.errors.join(', ') || (res as { message?: string }).message || 'Cancel failed');
    if ((res as { success?: boolean }).success === false)
      throw new Error((res as { message?: string }).message || 'Cancel failed');
  },

  /** جلب أصناف المستودع للجرد الكلي - GET /StockTaking/store-items/{storeId} */
  async getStoreItems(storeId: number): Promise<StockTakingStoreItemDto[]> {
    const response = await apiRequest<StoreItemsResponse | StockTakingStoreItemDto[]>(
      `/StockTaking/store-items/${storeId}`,
    );
    if (!response) return [];
    if (Array.isArray(response)) return response as StockTakingStoreItemDto[];
    if (Array.isArray((response as StoreItemsResponse).data)) {
      return (response as StoreItemsResponse).data ?? [];
    }
    return [];
  },

  /** جلب الأصناف المتاحة للتسوية (نفس شكل الاستجابة) - GET /StockTaking/available-for-adjustment */
  async getAvailableForAdjustment(storeId: number): Promise<StockTakingStoreItemDto[]> {
    const response = await apiRequest<StoreItemsResponse | StockTakingStoreItemDto[]>(
      `/StockTaking/available-for-adjustment?storeId=${storeId}`,
    );
    if (!response) return [];
    if (Array.isArray(response)) return response as StockTakingStoreItemDto[];
    if (Array.isArray((response as StoreItemsResponse).data)) {
      return (response as StoreItemsResponse).data ?? [];
    }
    return [];
  },

  /** إنشاء أو تحديث مستند جرد (حفظ كمسودة) - POST /StockTaking - body مطابق لـ Swagger (بدون detailId في الطلب) */
  async create(payload: StockTakingCreateRequest): Promise<void> {
    const details = (payload.details ?? []).map((d) => {
      const row: Record<string, unknown> = {
        itemId: Number(d.itemId),
        unitId: Number(d.unitId),
        batchNumber: String(d.batchNumber ?? ''),
        systemQty: Math.round(Number(d.systemQty)),
        countedQty: Math.round(Number(d.countedQty)),
        differenceQty: Math.round(Number(d.differenceQty)),
        averageCost: Math.round(Number(d.averageCost)),
        differenceValue: Math.round(Number(d.differenceValue)),
        notes: String(d.notes ?? ''),
      };
      if (d.expiryDate != null && d.expiryDate !== '') {
        const ex = String(d.expiryDate).trim();
        row.expiryDate = ex.endsWith('Z') ? ex : `${ex}Z`;
      }
      return row;
    });
    const takingId = payload.takingId ?? 0;
    let takingDate = payload.takingDate;
    if (takingDate && !takingDate.endsWith('Z')) {
      takingDate = `${takingDate}Z`;
    }
    const body: Record<string, unknown> = {
      takingId: takingId,
      storeId: payload.storeId,
      takingDate: takingDate ?? payload.takingDate,
      takingType: payload.takingType,
      responsibleUserId: payload.responsibleUserId,
      notes: payload.notes ?? '',
      createdBy: payload.createdBy,
      details,
    };
    if (payload.branchId != null && payload.branchId > 0) {
      body.branchId = payload.branchId;
    }
    const bodyStr = JSON.stringify(body);
    const response = await apiRequest<StockTakingCreateResponse>('/StockTaking', {
      method: 'POST',
      body: bodyStr,
    });
    const res = response as StockTakingCreateResponse;
    if (res?.errors?.length) {
      throw new Error(res.errors.join(', ') || res.message || 'StockTaking create failed');
    }
    if (res?.success === false) {
      throw new Error(res.message || 'StockTaking create failed');
    }
  },
};


