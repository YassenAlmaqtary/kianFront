/**
 * API التحويل/الصرف المخزني - StockTransfer
 * GET /StockTransfer - قائمة
 * GET /StockTransfer/:id - سند واحد مع التفاصيل
 * POST /StockTransfer - إنشاء
 * PUT /StockTransfer/:id - تحديث
 * POST /StockTransfer/:id/post - ترحيل
 * GET /StockTransfer/exchange-rate/{currencyId} - سعر الصرف
 */
import { apiRequest } from '../client';

/** تفصيلة سند تحويل (استجابة API) */
export interface StockTransferDetailDto {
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

/** سند تحويل مخزني (استجابة API) */
export interface StockTransferDto {
  transferId: number;
  transferNumber: string;
  transferDate: string;
  fromBranchId: number;
  fromBranchName: string | null;
  fromStoreId: number;
  fromStoreName: string | null;
  toBranchId: number;
  toBranchName: string | null;
  toStoreId: number;
  toStoreName: string | null;
  currencyId: number;
  currencyName: string | null;
  exchangeRate: number;
  reference: string;
  status: number;
  userId: number;
  responsibleName: string;
  dateCreated?: string;
  datePosted?: string | null;
  notes: string;
  totalAmount: number;
  details: StockTransferDetailDto[];
}

interface StockTransferListResponse {
  success?: boolean;
  message?: string;
  data?: StockTransferDto[];
}

/** جسم إنشاء/تحديث */
export interface StockTransferCreateDto {
  transferId?: number;
  transferNumber?: string;
  transferDate: string;
  fromBranchId: number;
  fromStoreId: number;
  toBranchId: number;
  toStoreId: number;
  currencyId: number;
  exchangeRate: number;
  reference?: string;
  userId?: number;
  responsibleName?: string;
  notes?: string;
  totalAmount?: number;
  details: StockTransferDetailCreateDto[];
}

export interface StockTransferDetailCreateDto {
  itemId: number;
  unitId: number;
  quantity: number;
  price: number;
  batchNumber?: string | null;
  expiryDate?: string | null;
  locationName?: string;
  notes?: string;
}

/** استجابة سعر الصرف */
export interface ExchangeRateDto {
  currencyId: number;
  currencyName: string;
  exchangeRate: number;
}

function isStockTransferDto(obj: unknown): obj is StockTransferDto {
  return typeof obj === 'object' && obj != null && 'transferId' in obj;
}

export const stockTransferApi = {
  /** جلب سعر الصرف - GET /StockTransfer/exchange-rate/{currencyId} */
  async getExchangeRate(currencyId: number): Promise<ExchangeRateDto | null> {
    if (!currencyId || currencyId <= 0) return null;
    try {
      const res = await apiRequest<{ success?: boolean; data?: ExchangeRateDto }>(`/StockTransfer/exchange-rate/${currencyId}`);
      return (res as { data?: ExchangeRateDto }).data ?? null;
    } catch {
      return null;
    }
  },

  /** جلب جميع سندات التحويل */
  async getAll(): Promise<StockTransferDto[]> {
    const response = await apiRequest<StockTransferDto[] | StockTransferDto | StockTransferListResponse>('/StockTransfer');
    if (Array.isArray(response)) return response;
    const withData = response as { data?: StockTransferDto[] | StockTransferDto };
    if (withData.data !== undefined) {
      const data = withData.data;
      if (Array.isArray(data)) return data;
      if (isStockTransferDto(data)) return [data];
    }
    if (isStockTransferDto(response)) return [response];
    return [];
  },

  /** جلب سند واحد بالمعرف */
  async getById(id: number): Promise<StockTransferDto | null> {
    try {
      const response = await apiRequest<StockTransferDto | { data: StockTransferDto }>(`/StockTransfer/${id}`);
      if (response && typeof (response as { data?: StockTransferDto }).data !== 'undefined')
        return (response as { data: StockTransferDto }).data;
      return response as StockTransferDto;
    } catch {
      return null;
    }
  },

  /** إنشاء سند تحويل */
  async create(payload: StockTransferCreateDto): Promise<StockTransferDto> {
    const computedTotal =
      payload.totalAmount ??
      payload.details.reduce((sum, d) => sum + d.quantity * d.price, 0);
    const body = {
      transferId: payload.transferId ?? 0,
      transferNumber: payload.transferNumber ?? '0',
      transferDate: payload.transferDate,
      fromBranchId: payload.fromBranchId,
      fromStoreId: payload.fromStoreId,
      toBranchId: payload.toBranchId,
      toStoreId: payload.toStoreId,
      currencyId: payload.currencyId,
      exchangeRate: payload.exchangeRate,
      reference: payload.reference ?? '',
      userId: payload.userId ?? 0,
      responsibleName: payload.responsibleName ?? '',
      notes: payload.notes ?? '',
      totalAmount: computedTotal,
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
    const response = await apiRequest<{ data?: StockTransferDto }>('/StockTransfer', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    if ((response as { data?: StockTransferDto }).data) return (response as { data: StockTransferDto }).data;
    return response as StockTransferDto;
  },

  /** تحديث سند تحويل */
  async update(id: number, payload: StockTransferCreateDto): Promise<StockTransferDto> {
    const computedTotal =
      payload.totalAmount ??
      payload.details.reduce((sum, d) => sum + d.quantity * d.price, 0);
    const body = {
      transferId: id,
      transferNumber: payload.transferNumber ?? String(id),
      transferDate: payload.transferDate,
      fromBranchId: payload.fromBranchId,
      fromStoreId: payload.fromStoreId,
      toBranchId: payload.toBranchId,
      toStoreId: payload.toStoreId,
      currencyId: payload.currencyId,
      exchangeRate: payload.exchangeRate,
      reference: payload.reference ?? '',
      userId: payload.userId ?? 0,
      responsibleName: payload.responsibleName ?? '',
      notes: payload.notes ?? '',
      totalAmount: computedTotal,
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
    const response = await apiRequest<{ data?: StockTransferDto }>(`/StockTransfer/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    if ((response as { data?: StockTransferDto }).data) return (response as { data: StockTransferDto }).data;
    return response as StockTransferDto;
  },

  /** ترحيل سند التحويل - POST /StockTransfer/{id}/post */
  async post(id: number): Promise<void> {
    if (!id || id <= 0) throw new Error('معرّف سند التحويل مطلوب للترحيل');

    const response = await apiRequest<{ success?: boolean; message?: string; errors?: string[] }>(
      `/StockTransfer/${id}/post`,
      { method: 'POST', body: JSON.stringify({}) },
    );

    if (response.errors && response.errors.length) {
      throw new Error(response.errors.join(', ') || response.message || 'فشل ترحيل التحويل المخزني');
    }
    if (response.success === false) {
      throw new Error(response.message || 'فشل ترحيل التحويل المخزني');
    }
  },
};
