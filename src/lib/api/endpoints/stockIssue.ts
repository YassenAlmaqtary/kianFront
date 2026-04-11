/**
 * API الصرف المخزني - StockIssue
 * GET /StockIssue - قائمة سندات الصرف
 * GET /StockIssue/{id} - سند واحد
 * POST /StockIssue - إنشاء سند
 * DELETE /StockIssue/{id} - حذف سند
 * POST /StockIssue/{id}/post - ترحيل السند
 * GET /StockIssue/next-number?branchId= - رقم السند التالي
 * GET /StockIssue/available-qty - الكمية المتاحة
 * GET /StockIssue/exchange-rate/{currencyId} - سعر الصرف
 * GET /StockIssue/item-units/{itemId} - وحدات الصنف
 */
import { apiRequest } from '../client';

/** تفصيلة سند صرف (استجابة API) */
export interface StockIssueDetailDto {
  detailId: number;
  itemId: number;
  itemName: string | null;
  barcode: string | null;
  unitId: number;
  unitName: string | null;
  quantity: number;
  price: number;
  total: number;
  batchNumber: string | null;
  expiryDate: string | null;
  locationName: string;
  note: string;
  isBatchManaged: boolean;
  hasExpiry: boolean;
  availableQty: number;
  conversionFactor?: number;
}

/** سند صرف مخزني (استجابة API) */
export interface StockIssueDto {
  issueId: number;
  issueNumber: string;
  issueDate: string;
  branchId: number;
  branchName: string | null;
  storeId: number;
  storeName: string | null;
  issueToName: string;
  currencyId: number;
  currencyName: string | null;
  exchangeRate: number;
  reference: string;
  issueTypeId: number;
  issueTypeName?: string | null;
  scheduleDate?: string | null;
  status: number;
  userId: number;
  responsibleName: string;
  dateCreated?: string | null;
  datePosted?: string | null;
  postedBy?: number | null;
  notes: string;
  totalAmount: number;
  details: StockIssueDetailDto[];
}

interface StockIssueListResponse {
  success?: boolean;
  message?: string;
  data?: StockIssueDto[];
}

/** جسم إنشاء سند صرف */
export interface StockIssueCreateDto {
  issueId?: number;
  issueNumber?: string;
  issueDate: string;
  branchId: number;
  storeId: number;
  issueToName: string;
  currencyId: number;
  exchangeRate: number;
  reference?: string;
  issueTypeId?: number;
  scheduleDate?: string | null;
  userId?: number;
  responsibleName?: string;
  notes?: string;
  totalAmount?: number;
  details: StockIssueDetailCreateDto[];
}

export interface StockIssueDetailCreateDto {
  detailId?: number;
  itemId: number;
  itemName?: string;
  barcode?: string;
  unitId: number;
  unitName?: string;
  quantity: number;
  price: number;
  total?: number;
  batchNumber?: string | null;
  expiryDate?: string | null;
  locationName?: string;
  note?: string;
  isBatchManaged?: boolean;
  hasExpiry?: boolean;
  availableQty?: number;
  conversionFactor?: number;
}

/** استجابة رقم السند التالي */
export interface NextVoucherNumberDto {
  voucherNumber: string;
}

/** استجابة سعر الصرف */
export interface StockIssueExchangeRateDto {
  currencyId?: number;
  currencyName?: string;
  exchangeRate: number;
}

/** استجابة الكمية المتاحة */
export interface AvailableQtyDto {
  itemId: number;
  storeId: number;
  branchId: number;
  batchNumber?: string | null;
  expiryDate?: string | null;
  baseQty: number;
  qtyInUnit: number;
  conversionFactor: number;
}

/** وحدة مرتبطة بالصنف */
export interface StockIssueItemUnitDto {
  unitId: number;
  unitName: string;
  conversionFactor: number;
  barcode: string | null;
  isPurchasingUnit: boolean;
  isBaseUnit: boolean;
}

/** نوع صرف مخزني - GET /StockIssueTypes */
export interface StockIssueTypeDto {
  issueTypeId: number;
  issueTypeName: string;
  debitAccountId?: number;
  debitAccountName?: string;
  creditAccountId?: number;
  creditAccountName?: string;
  debitAccountCode?: string;
  creditAccountCode?: string;
  description?: string;
  isActive?: boolean;
  createdDate?: string;
  modifiedDate?: string;
}

function isStockIssueDto(obj: unknown): obj is StockIssueDto {
  return typeof obj === 'object' && obj != null && 'issueId' in obj;
}

export const stockIssueApi = {
  /** جلب رقم السند التالي - GET /StockIssue/next-number?branchId= */
  async getNextNumber(branchId: number): Promise<string> {
    if (!branchId || branchId <= 0) return '';
    try {
      const res = await apiRequest<{ success?: boolean; data?: NextVoucherNumberDto }>(
        `/StockIssue/next-number?branchId=${branchId}`
      );
      const data = (res as { data?: NextVoucherNumberDto }).data;
      return data?.voucherNumber ?? '';
    } catch {
      return '';
    }
  },

  /** جلب سعر الصرف - GET /StockIssue/exchange-rate/{currencyId} */
  async getExchangeRate(currencyId: number): Promise<StockIssueExchangeRateDto | null> {
    if (!currencyId || currencyId <= 0) return null;
    try {
      const res = await apiRequest<{ success?: boolean; data?: StockIssueExchangeRateDto }>(
        `/StockIssue/exchange-rate/${currencyId}`
      );
      return (res as { data?: StockIssueExchangeRateDto }).data ?? null;
    } catch {
      return null;
    }
  },

  /** جلب وحدات الصنف - GET /StockIssue/item-units/{itemId} */
  async getItemUnits(itemId: number): Promise<StockIssueItemUnitDto[]> {
    if (!itemId || itemId <= 0) return [];
    try {
      const res = await apiRequest<StockIssueItemUnitDto[] | { data?: StockIssueItemUnitDto[] }>(
        `/StockIssue/item-units/${itemId}`
      );
      if (Array.isArray(res)) return res;
      return (res as { data?: StockIssueItemUnitDto[] }).data ?? [];
    } catch {
      return [];
    }
  },

  /** جلب الكمية المتاحة - GET /StockIssue/available-qty */
  async getAvailableQty(params: {
    itemId: number;
    storeId: number;
    branchId: number;
    batchNo?: string;
    expiryDate?: string;
    unitId?: number;
  }): Promise<AvailableQtyDto | null> {
    const q = new URLSearchParams();
    q.set('itemId', String(params.itemId));
    q.set('storeId', String(params.storeId));
    q.set('branchId', String(params.branchId));
    if (params.batchNo != null) q.set('batchNo', params.batchNo);
    if (params.expiryDate != null) q.set('expiryDate', params.expiryDate);
    if (params.unitId != null) q.set('unitId', String(params.unitId));
    try {
      const res = await apiRequest<{ success?: boolean; data?: AvailableQtyDto }>(
        `/StockIssue/available-qty?${q.toString()}`
      );
      return (res as { data?: AvailableQtyDto }).data ?? null;
    } catch {
      return null;
    }
  },

  /** جلب أنواع الصرف المخزني - GET /StockIssueTypes */
  async getIssueTypes(): Promise<StockIssueTypeDto[]> {
    try {
      const res = await apiRequest<StockIssueTypeDto[] | { data?: StockIssueTypeDto[] }>('/StockIssueTypes');
      if (Array.isArray(res)) return res;
      return (res as { data?: StockIssueTypeDto[] }).data ?? [];
    } catch {
      return [];
    }
  },

  /** جلب جميع سندات الصرف */
  async getAll(): Promise<StockIssueDto[]> {
    const response = await apiRequest<StockIssueDto[] | StockIssueDto | StockIssueListResponse>('/StockIssue');
    if (Array.isArray(response)) return response;
    const withData = response as { data?: StockIssueDto[] | StockIssueDto };
    if (withData.data !== undefined) {
      const data = withData.data;
      if (Array.isArray(data)) return data;
      if (isStockIssueDto(data)) return [data];
    }
    if (isStockIssueDto(response)) return [response];
    return [];
  },

  /** جلب سند صرف واحد بالمعرف */
  async getById(id: number): Promise<StockIssueDto | null> {
    try {
      const response = await apiRequest<StockIssueDto | { data: StockIssueDto }>(`/StockIssue/${id}`);
      if (response && typeof (response as { data?: StockIssueDto }).data !== 'undefined')
        return (response as { data: StockIssueDto }).data;
      return response as StockIssueDto;
    } catch {
      return null;
    }
  },

  /** إنشاء سند صرف جديد */
  async create(payload: StockIssueCreateDto): Promise<StockIssueDto> {
    const computedTotal =
      payload.totalAmount ??
      payload.details.reduce((sum, d) => sum + d.quantity * d.price, 0);
    const body = {
      issueId: payload.issueId ?? 0,
      issueNumber: payload.issueNumber ?? '',
      issueDate: payload.issueDate,
      branchId: payload.branchId,
      storeId: payload.storeId,
      issueToName: payload.issueToName ?? '',
      currencyId: payload.currencyId,
      exchangeRate: payload.exchangeRate,
      reference: payload.reference ?? '',
      issueTypeId: payload.issueTypeId ?? 0,
      scheduleDate: payload.scheduleDate ?? null,
      userId: payload.userId ?? 0,
      responsibleName: payload.responsibleName ?? '',
      notes: payload.notes ?? '',
      totalAmount: computedTotal,
      status: 0,
      details: payload.details.map((d) => ({
        detailId: d.detailId ?? 0,
        itemId: d.itemId,
        itemName: d.itemName ?? '',
        barcode: d.barcode ?? '',
        unitId: d.unitId,
        unitName: d.unitName ?? '',
        quantity: d.quantity,
        price: d.price,
        total: d.total ?? d.quantity * d.price,
        batchNumber: d.batchNumber ?? null,
        expiryDate: d.expiryDate ?? null,
        locationName: d.locationName ?? '',
        note: d.note ?? '',
        isBatchManaged: d.isBatchManaged ?? false,
        hasExpiry: d.hasExpiry ?? false,
        availableQty: d.availableQty ?? 0,
        conversionFactor: d.conversionFactor ?? 1,
      })),
    };
    const response = await apiRequest<{ data?: StockIssueDto; success?: boolean; message?: string }>('/StockIssue', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    if ((response as { data?: StockIssueDto }).data) return (response as { data: StockIssueDto }).data;
    return response as StockIssueDto;
  },

  /** حذف سند صرف */
  async delete(id: number): Promise<void> {
    await apiRequest<unknown>(`/StockIssue/${id}`, { method: 'DELETE' });
  },

  /** ترحيل سند الصرف - POST /StockIssue/{id}/post */
  async post(id: number): Promise<void> {
    if (!id || id <= 0) throw new Error('معرّف سند الصرف مطلوب للترحيل');

    const response = await apiRequest<{ success?: boolean; message?: string; errors?: string[] }>(
      `/StockIssue/${id}/post`,
      { method: 'POST', body: JSON.stringify({}) },
    );

    if (response.errors && response.errors.length) {
      throw new Error(response.errors.join(', ') || response.message || 'فشل ترحيل سند الصرف');
    }
    if (response.success === false) {
      throw new Error(response.message || 'فشل ترحيل سند الصرف');
    }
  },
};
