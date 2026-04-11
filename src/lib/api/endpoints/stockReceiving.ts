/**
 * API التوريد المخزني - StockReceiving
 * GET /StockReceiving - قائمة سندات التوريد
 * GET /StockReceiving/:id - سند واحد مع التفاصيل
 * POST /StockReceiving - إنشاء سند
 * PUT /StockReceiving/:id - تحديث سند
 * POST /StockReceiving/:id/post - ترحيل السند
 */
import { apiRequest } from '../client';

/** تفصيلة سند توريد (استجابة API) */
export interface StockReceivingDetailDto {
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
  notes: string;
  isBatchManaged: boolean;
  hasExpiry: boolean;
  availableQty: number;
  conversionFactor: number;
}

/** سند توريد مخزني (استجابة API) */
export interface StockReceivingDto {
  receivingId: number;
  receivingNumber: string;
  receivingDate: string;
  branchId: number;
  branchName: string | null;
  storeId: number;
  storeName: string | null;
  supplierId: number;
  supplierName: string | null;
  currencyId: number;
  currencyName: string | null;
  exchangeRate: number;
  reference: string;
  receivingTypeId: number | null;
  receivingTypeName: string | null;
  status: number;
  userId: number;
  responsibleName: string;
  dateCreated?: string;
  datePosted?: string | null;
  postedBy?: number | null;
  notes: string;
  totalAmount: number;
  details: StockReceivingDetailDto[];
}

/** نوع توريد مخزني - GET /StockReceivingTypes */
export interface StockReceivingTypeDto {
  receivingTypeId: number;
  receivingTypeName: string;
}

/** استجابة قائمة (قد تكون { data: T[] } أو مصفوفة مباشرة) */
interface StockReceivingListResponse {
  success?: boolean;
  message?: string;
  data?: StockReceivingDto[];
}

/** جسم إنشاء/تحديث سند توريد */
export interface StockReceivingCreateDto {
  receivingId?: number;
  receivingNumber?: string;
  receivingDate: string;
  branchId: number;
  storeId: number;
  supplierId: number;
  currencyId: number;
  exchangeRate: number;
  reference?: string;
  receivingTypeId?: number | null;
  notes?: string;
  totalAmount?: number;
  userId?: number;
  details: StockReceivingDetailCreateDto[];
}

export interface StockReceivingDetailCreateDto {
  itemId: number;
  unitId: number;
  quantity: number;
  price: number;
  batchNumber?: string;
  expiryDate?: string | null;
  locationName?: string;
  notes?: string;
}

function isStockReceivingDto(obj: unknown): obj is StockReceivingDto {
  return typeof obj === 'object' && obj != null && 'receivingId' in obj;
}

/** وحدة مرتبطة بالصنف - استجابة GET /StockReceiving/item-units/{itemId} */
export interface ItemUnitDto {
  unitId: number;
  unitName: string;
  conversionFactor: number;
  barcode: string | null;
  isPurchasingUnit: boolean;
  isBaseUnit: boolean;
}

/** استجابة سعر الصرف - GET /StockReceiving/exchange-rate/{currencyId} */
export interface ExchangeRateDto {
  currencyId: number;
  currencyName: string;
  exchangeRate: number;
}

/** استجابة رقم السند التالي - GET /StockReceiving/next-number?branchId= */
export interface NextVoucherNumberDto {
  voucherNumber: string;
}

export const stockReceivingApi = {
  /** جلب رقم السند التالي - GET /StockReceiving/next-number?branchId= */
  async getNextNumber(branchId: number): Promise<string> {
    if (!branchId || branchId <= 0) return '';
    try {
      const res = await apiRequest<{ success?: boolean; data?: NextVoucherNumberDto }>(
        `/StockReceiving/next-number?branchId=${branchId}`
      );
      const data = (res as { data?: NextVoucherNumberDto }).data;
      return data?.voucherNumber ?? '';
    } catch {
      return '';
    }
  },

  /** جلب سعر الصرف حسب العملة - GET /StockReceiving/exchange-rate/{currencyId} */
  async getExchangeRate(currencyId: number): Promise<ExchangeRateDto | null> {
    if (!currencyId || currencyId <= 0) return null;
    try {
      const res = await apiRequest<{ success?: boolean; data?: ExchangeRateDto }>(`/StockReceiving/exchange-rate/${currencyId}`);
      const data = (res as { data?: ExchangeRateDto }).data;
      return data ?? null;
    } catch {
      return null;
    }
  },

  /** جلب أنواع التوريد المخزني - GET /StockReceivingTypes */
  async getReceivingTypes(): Promise<StockReceivingTypeDto[]> {
    try {
      const res = await apiRequest<StockReceivingTypeDto[] | { data?: StockReceivingTypeDto[] }>('/StockReceivingTypes');
      if (Array.isArray(res)) return res;
      return (res as { data?: StockReceivingTypeDto[] }).data ?? [];
    } catch {
      return [];
    }
  },

  /** جلب وحدات الصنف - GET /StockReceiving/item-units/{itemId} */
  async getItemUnits(itemId: number): Promise<ItemUnitDto[]> {
    if (!itemId || itemId <= 0) return [];
    const res = await apiRequest<ItemUnitDto[] | { data?: ItemUnitDto[] }>(`/StockReceiving/item-units/${itemId}`);
    if (Array.isArray(res)) return res;
    return (res as { data?: ItemUnitDto[] }).data ?? [];
  },

  /** جلب جميع سندات التوريد */
  async getAll(): Promise<StockReceivingDto[]> {
    const response = await apiRequest<StockReceivingDto[] | StockReceivingDto | StockReceivingListResponse>('/StockReceiving');
    if (Array.isArray(response)) return response;
    const withData = response as { data?: StockReceivingDto[] | StockReceivingDto };
    if (withData.data !== undefined) {
      const data = withData.data;
      if (Array.isArray(data)) return data;
      if (isStockReceivingDto(data)) return [data];
    }
    if (isStockReceivingDto(response)) return [response];
    return [];
  },

  /** جلب سند توريد واحد بالمعرف */
  async getById(id: number): Promise<StockReceivingDto | null> {
    try {
      const response = await apiRequest<StockReceivingDto | { data: StockReceivingDto }>(`/StockReceiving/${id}`);
      if (response && typeof (response as { data?: StockReceivingDto }).data !== 'undefined')
        return (response as { data: StockReceivingDto }).data;
      return response as StockReceivingDto;
    } catch {
      return null;
    }
  },

  /** إنشاء سند توريد جديد */
  async create(payload: StockReceivingCreateDto): Promise<StockReceivingDto> {
    const computedTotal =
      payload.totalAmount ??
      payload.details.reduce((sum, d) => sum + d.quantity * d.price, 0);
    const body: {
      receivingId: number;
      receivingNumber: string;
      receivingDate: string;
      branchId: number;
      storeId: number;
      supplierId: number;
      currencyId: number;
      exchangeRate: number;
      reference: string;
      receivingTypeId?: number | null;
      notes: string;
      totalAmount: number;
      userId: number;
      details: {
        itemId: number;
        unitId: number;
        quantity: number;
        price: number;
        batchNumber: string | null;
        expiryDate: string | null;
        locationName: string;
        notes: string;
      }[];
    } = {
      receivingId: payload.receivingId ?? 0,
      // رقم سند مؤقت وفريد لتجاوز مشكلة UNIQUE KEY، يمكن للنظام استبداله لاحقاً
      receivingNumber:
        (payload.receivingNumber && payload.receivingNumber.trim() !== '')
          ? payload.receivingNumber
          : `${Date.now()}`,
      receivingDate: payload.receivingDate,
      branchId: payload.branchId,
      storeId: payload.storeId,
      supplierId: payload.supplierId,
      currencyId: payload.currencyId,
      exchangeRate: payload.exchangeRate,
      reference: payload.reference ?? '',
      receivingTypeId: payload.receivingTypeId ?? null,
      notes: payload.notes ?? '',
      totalAmount: computedTotal,
      userId: payload.userId ?? 0,
      details: payload.details.map((d) => ({
        itemId: d.itemId,
        unitId: d.unitId,
        quantity: d.quantity,
        price: d.price,
        batchNumber: d.batchNumber ?? null,
        expiryDate: d.expiryDate ?? null,
        locationName: d.locationName ?? '',
        notes: d.notes ?? '',
      })),
    };
    const response = await apiRequest<{ data?: StockReceivingDto; success?: boolean; message?: string }>('/StockReceiving', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    if ((response as { data?: StockReceivingDto }).data) return (response as { data: StockReceivingDto }).data;
    return response as StockReceivingDto;
  },

  /** تحديث سند توريد */
  async update(id: number, payload: StockReceivingCreateDto): Promise<StockReceivingDto> {
    const computedTotal =
      payload.totalAmount ??
      payload.details.reduce((sum, d) => sum + d.quantity * d.price, 0);
    const body = {
      receivingId: id,
      receivingNumber: payload.receivingNumber ?? String(id),
      receivingDate: payload.receivingDate,
      branchId: payload.branchId,
      storeId: payload.storeId,
      supplierId: payload.supplierId,
      currencyId: payload.currencyId,
      exchangeRate: payload.exchangeRate,
      reference: payload.reference ?? '',
      receivingTypeId: payload.receivingTypeId ?? null,
      notes: payload.notes ?? '',
      totalAmount: computedTotal,
      userId: payload.userId ?? 0,
      details: payload.details.map((d) => ({
        itemId: d.itemId,
        unitId: d.unitId,
        quantity: d.quantity,
        price: d.price,
        batchNumber: d.batchNumber ?? null,
        expiryDate: d.expiryDate ?? null,
        locationName: d.locationName ?? '',
        notes: d.notes ?? '',
      })),
    };
    const response = await apiRequest<{ data?: StockReceivingDto; success?: boolean; message?: string }>(`/StockReceiving/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    if ((response as { data?: StockReceivingDto }).data) return (response as { data: StockReceivingDto }).data;
    return response as StockReceivingDto;
  },

  /** ترحيل سند التوريد - POST /StockReceiving/{id}/post */
  async post(id: number): Promise<void> {
    if (!id || id <= 0) throw new Error('معرّف سند التوريد مطلوب للترحيل');

    const response = await apiRequest<{ success?: boolean; message?: string; errors?: string[] }>(
      `/StockReceiving/${id}/post`,
      { method: 'POST', body: JSON.stringify({}) },
    );

    if (response.errors && response.errors.length) {
      throw new Error(response.errors.join(', ') || response.message || 'فشل ترحيل سند التوريد');
    }
    if (response.success === false) {
      throw new Error(response.message || 'فشل ترحيل سند التوريد');
    }
  },
};
