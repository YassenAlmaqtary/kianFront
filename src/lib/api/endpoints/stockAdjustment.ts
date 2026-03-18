/**
 * API التسوية المخزنية - StockAdjustment
 * GET /StockAdjustment        - قائمة التسويات (رؤوس فقط أو مع بعض الحقول)
 * GET /StockAdjustment/{id}   - تسوية واحدة مع التفاصيل
 */
import { apiRequest } from '../client';

/** تفصيلة تسوية مخزنية (كما في Swagger) */
export interface StockAdjustmentDetailDto {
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

/** عنصر تسوية تم تحميله من جرد أصناف معين - GET /StockAdjustment/items-from-taking/{takingId} */
export interface StockAdjustmentItemFromTakingDto {
  adjDetailsId: number;
  itemId: number;
  itemName: string;
  itemCode?: string | null;
  barcode?: string | null;
  unitId: number;
  unitName: string;
  batchNumber?: string | null;
  expiryDate?: string | null;
  systemQty: number;
  adjQty: number;
  avgCost: number;
  totalValue: number;
  isBatchManaged: boolean;
  hasExpiry: boolean;
}

type StockAdjustmentItemsFromTakingRaw =
  | StockAdjustmentItemFromTakingDto
  | {
      adjDetailsId?: number;
      adjQty?: number;
      newQty?: number;
      avgCost?: number;
      totalValue?: number;
      isBatchManaged?: boolean;
      hasExpiry?: boolean;
      adjDetaild?: Record<string, unknown>;
      adjDetails?: Record<string, unknown>;
      detail?: Record<string, unknown>;
    };

function normalizeItemsFromTaking(raw: StockAdjustmentItemsFromTakingRaw[], fallbackIdStart = 1): StockAdjustmentItemFromTakingDto[] {
  const list = Array.isArray(raw) ? raw : [];
  return list
    .map((r, idx): StockAdjustmentItemFromTakingDto | null => {
      if (!r) return null;
      const rec = r as Record<string, unknown>;
      const nested =
        (rec.adjDetaild as Record<string, unknown> | undefined) ??
        (rec.adjDetails as Record<string, unknown> | undefined) ??
        (rec.detail as Record<string, unknown> | undefined) ??
        undefined;

      const getNum = (v: unknown, def = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : def);
      const getStr = (v: unknown, def = '') => (typeof v === 'string' ? v : def);
      const getBool = (v: unknown, def = false) => (typeof v === 'boolean' ? v : def);

      const adjDetailsId =
        getNum(rec.adjDetailsId) ||
        getNum(nested?.adjDetailsId) ||
        getNum(nested?.detailId) ||
        getNum(nested?.adjDetailId) ||
        idx + fallbackIdStart;

      const itemId = getNum(nested?.itemId) || getNum(rec.itemId);
      const unitId = getNum(nested?.unitId) || getNum(rec.unitId);
      if (!itemId || !unitId) return null;

      const itemName = getStr(nested?.itemName) || getStr(rec.itemName);
      const itemCode = (getStr(nested?.itemCode) || getStr(rec.itemCode) || '') as string;
      const barcode = getStr(nested?.barcode) || getStr(rec.barcode) || '';
      const unitName = getStr(nested?.unitName) || getStr(rec.unitName);
      const batchNumber = getStr(nested?.batchNumber) || getStr(rec.batchNumber) || '';
      const expiryDate = getStr(nested?.expiryDate) || getStr(rec.expiryDate) || '';

      const systemQty =
        getNum(nested?.systemQty) ||
        getNum(nested?.oldQty) ||
        getNum(rec.systemQty) ||
        getNum(rec.oldQty) ||
        0;
      const adjQty = getNum(rec.adjQty) || getNum(nested?.adjQty) || 0;
      const avgCost = getNum(rec.avgCost) || getNum(nested?.avgCost) || 0;
      const totalValue = getNum(rec.totalValue) || getNum(nested?.totalValue) || 0;

      const isBatchManaged = getBool(rec.isBatchManaged) || getBool(nested?.isBatchManaged);
      const hasExpiry = getBool(rec.hasExpiry) || getBool(nested?.hasExpiry);

      return {
        adjDetailsId,
        itemId,
        itemName,
        itemCode: itemCode || null,
        barcode: barcode || null,
        unitId,
        unitName,
        batchNumber: batchNumber || null,
        expiryDate: expiryDate || null,
        systemQty,
        adjQty,
        avgCost,
        totalValue,
        isBatchManaged,
        hasExpiry,
      };
    })
    .filter((x): x is StockAdjustmentItemFromTakingDto => Boolean(x));
}

/** رأس تسوية مخزنية مع تفاصيلها */
export interface StockAdjustmentDto {
  adjId: number;
  adjNo: string;
  adjDate?: string | null;
  takingId?: number | null;
  takingNo?: string | null;
  takingDate?: string | null;
  branchId?: number | null;
  branchName?: string | null;
  storeId?: number | null;
  storeName?: string | null;
  statusId?: number | null;
  statusName?: string | null;
  createdBy?: number | null;
  createdDate?: string | null;
  postedBy?: number | null;
  postedDate?: string | null;
  totalDifferenceValue?: number | null;
  notes?: string | null;
  details: StockAdjustmentDetailDto[];
}

interface StockAdjustmentListResponse {
  success?: boolean;
  message?: string;
  data?: StockAdjustmentDto[];
  errors?: string[];
}

interface StockAdjustmentByIdResponse {
  success?: boolean;
  message?: string;
  data?: StockAdjustmentDto;
  errors?: string[];
}

export interface StockAdjustmentCreateDetailDto {
  itemId: number;
  unitId: number;
  batchNumber: string;
  expiryDate?: string | null;
  oldQty: number;
  newQty: number;
  adjQty: number;
  avgCost: number;
  totalValue: number;
}

export interface StockAdjustmentCreateDto {
  adjId?: number;
  takingId: number;
  storeId: number;
  adjDate: string;
  notes?: string;
  details: StockAdjustmentCreateDetailDto[];
}

interface StockAdjustmentCreateResponse {
  success?: boolean;
  message?: string;
  data?: unknown;
  errors?: string[];
}

export const stockAdjustmentApi = {
  /** جلب جميع تسويات المخزون - GET /StockAdjustment */
  async getAll(): Promise<StockAdjustmentDto[]> {
    const response = await apiRequest<StockAdjustmentDto[] | StockAdjustmentListResponse>('/StockAdjustment');
    if (Array.isArray(response)) return response;
    const res = response as StockAdjustmentListResponse;
    if (Array.isArray(res.data)) return res.data ?? [];
    return [];
  },

  /** جلب تسوية واحدة بالمعرف - GET /StockAdjustment/{id} */
  async getById(id: number): Promise<StockAdjustmentDto | null> {
    const response = await apiRequest<StockAdjustmentByIdResponse | StockAdjustmentDto>(`/StockAdjustment/${id}`);
    if ('adjId' in response) {
      return response as StockAdjustmentDto;
    }
    const res = response as StockAdjustmentByIdResponse;
    if (res.errors && res.errors.length) return null;
    return res.data ?? null;
  },

  /** جلب أصناف التسوية من جرد محدد - GET /StockAdjustment/items-from-taking/{takingId} */
  async getItemsFromTaking(takingId: number): Promise<StockAdjustmentItemFromTakingDto[]> {
    if (!takingId || takingId <= 0) return [];
    const response = await apiRequest<{ success?: boolean; data?: StockAdjustmentItemFromTakingDto[] } | StockAdjustmentItemFromTakingDto[]>(
      `/StockAdjustment/items-from-taking/${takingId}`,
    );
    if (Array.isArray(response)) return normalizeItemsFromTaking(response as StockAdjustmentItemsFromTakingRaw[]);
    const res = response as { data?: StockAdjustmentItemFromTakingDto[] };
    if (Array.isArray(res.data)) return normalizeItemsFromTaking(res.data as StockAdjustmentItemsFromTakingRaw[]);
    return [];
  },

  /** إنشاء أو تحديث تسوية مخزنية - POST /StockAdjustment
   * جسم الطلب بحسب Swagger:
   * {
   *   "adjId": 0,
   *   "takingId": 0,
   *   "storeId": 0,
   *   "adjDate": "2026-03-18T05:08:25.491Z",
   *   "notes": "string",
   *   "details": [
   *     {
   *       "itemId": 0,
   *       "unitId": 0,
   *       "batchNumber": "string",
   *       "expiryDate": "2026-03-18T05:08:25.491Z",
   *       "oldQty": 0,
   *       "adjQty": 0,
   *       "newQty": 0,
   *       "averageCost": 0,
   *       "totalValue": 0
   *     }
   *   ]
   * }
   */
  async create(payload: StockAdjustmentCreateDto): Promise<StockAdjustmentCreateResponse> {
    const details = (payload.details ?? []).map((d) => ({
      itemId: Number(d.itemId),
      unitId: Number(d.unitId),
      batchNumber: String(d.batchNumber ?? ''),
      expiryDate: d.expiryDate ?? null,
      oldQty: Number(d.oldQty),
      newQty: Number(d.newQty),
      adjQty: Number(d.adjQty),
      averageCost: Number(d.avgCost),
      totalValue: Number(d.totalValue),
    }));

    // تحويل التاريخ إلى ISO كامل كما يتوقع الـ API (System.DateTime)
    let adjDate = payload.adjDate;
    if (adjDate && !adjDate.includes('T')) {
      // إذا جاء التاريخ بصيغة yyyy-MM-dd نحوله إلى بداية اليوم بتوقيت UTC
      adjDate = `${adjDate}T00:00:00.000Z`;
    }

    // نرسل الجسم بنفس الشكل المعروض في Swagger (بدون dto wrapper)
    const body: Record<string, unknown> = {
      adjId: payload.adjId ?? 0,
      takingId: payload.takingId,
      storeId: payload.storeId,
      adjDate,
      notes: payload.notes ?? '',
      details,
    };

    const response = await apiRequest<StockAdjustmentCreateResponse>('/StockAdjustment', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (response.errors && response.errors.length) {
      throw new Error(response.errors.join(', ') || response.message || 'Stock adjustment save failed');
    }
    if (response.success === false) {
      throw new Error(response.message || 'Stock adjustment save failed');
    }
    return response;
  },

  /** ترحيل تسوية مخزنية - POST /StockAdjustment/{id}/post */
  async post(id: number): Promise<void> {
    if (!id || id <= 0) throw new Error('معرّف التسوية مطلوب للترحيل');

    const response = await apiRequest<{ success?: boolean; message?: string; errors?: string[] }>(
      `/StockAdjustment/${id}/post`,
      { method: 'POST', body: JSON.stringify({}) },
    );

    if (response.errors && response.errors.length) {
      throw new Error(response.errors.join(', ') || response.message || 'فشل ترحيل التسوية');
    }
    if (response.success === false) {
      throw new Error(response.message || 'فشل ترحيل التسوية');
    }
  },
};

