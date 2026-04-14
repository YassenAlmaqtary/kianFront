/**
 * فواتير المبيعات — GET /api/SalesInvoice
 * معاملات اختيارية: status (مثلاً 2 = مرحّلة)، branchId (تصفية حسب الفرع)
 */
import { apiRequest } from '../client';

export interface SalesInvoiceListItem {
  invoiceId: number;
  invoiceNo: string;
  invoiceDate: string;
  status: number;
  customerId: number;
  netAmount: number;
  branchId: number;
}

export interface ListSalesInvoicesParams {
  /** إن وُجد (مثلاً 2) يُرجع الفواتير المرحّلة فقط؛ بدون المعامل = كل الحالات */
  status?: number;
  /** إن وُجد يُصفّي حسب الفرع؛ بدون المعامل = كل الفروع */
  branchId?: number;
}

function buildQuery(params?: ListSalesInvoicesParams): string {
  const q = new URLSearchParams();
  if (params?.status !== undefined && params.status !== null) {
    q.set('status', String(params.status));
  }
  if (params?.branchId !== undefined && params.branchId !== null) {
    q.set('branchId', String(params.branchId));
  }
  const s = q.toString();
  return s ? `?${s}` : '';
}

function num(v: unknown): number {
  if (typeof v === 'number' && !Number.isNaN(v)) return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return v == null ? '' : String(v);
}

/** دعم camelCase و PascalCase كما يعيده ASP.NET أحياناً */
function normalizeRow(raw: unknown): SalesInvoiceListItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const invoiceId = num(r.invoiceId ?? r.InvoiceId);
  if (!Number.isFinite(invoiceId) || invoiceId <= 0) return null;
  return {
    invoiceId,
    invoiceNo: str(r.invoiceNo ?? r.InvoiceNo),
    invoiceDate: str(r.invoiceDate ?? r.InvoiceDate),
    status: num(r.status ?? r.Status),
    customerId: num(r.customerId ?? r.CustomerId),
    netAmount: num(r.netAmount ?? r.NetAmount),
    branchId: num(r.branchId ?? r.BranchId),
  };
}

function unwrapList(response: unknown): SalesInvoiceListItem[] {
  if (Array.isArray(response)) {
    return response.map(normalizeRow).filter(Boolean) as SalesInvoiceListItem[];
  }
  if (response && typeof response === 'object') {
    const envelope = response as Record<string, unknown>;
    const success = envelope.success ?? envelope.Success;
    if (success === false) {
      throw new Error(
        str(envelope.message ?? envelope.Message) || 'فشل جلب فواتير المبيعات'
      );
    }
    const data = envelope.data ?? envelope.Data;
    if (Array.isArray(data)) {
      return data.map(normalizeRow).filter(Boolean) as SalesInvoiceListItem[];
    }
  }
  return [];
}

/** سطر فاتورة — يطابق جسم POST /SalesInvoice */
export interface SalesInvoiceDetailPayload {
  productId: number;
  uomId: number;
  qty: number;
  unitPrice: number;
  discountRate: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  netAmount: number;
  totalBeforeDiscount: number;
  batchNumber: string;
  expiryDate: string;
}

export interface SalesInvoiceChargePayload {
  chargeSetupId: number;
  chargeName: string;
  amount: number;
  taxRate: number;
  taxAmount: number;
  accId: number;
}

export interface SalesInvoicePaymentPayload {
  paymentTypeId: number;
  amount: number;
  refNumber: string;
}

export interface CreateSalesInvoicePayload {
  /** فاتورة جديدة = 0 */
  invoiceId: number;
  /** رقم الفاتورة من الخادم؛ للإنشاء غالباً سلسلة فارغة */
  invoiceNo: string;
  invoiceDate: string;
  branchId: number;
  storeId: number;
  costCenterId: number;
  customerId: number;
  salesmanId: number;
  invoiceType: number;
  currencyId: number;
  exchangeRate: number;
  status: number;
  totalBeforeDiscount: number;
  discountAmount: number;
  additionalCharges: number;
  taxAmount: number;
  netAmount: number;
  paidAmount: number;
  remainingAmount: number;
  details: SalesInvoiceDetailPayload[];
  charges: SalesInvoiceChargePayload[];
  payments: SalesInvoicePaymentPayload[];
}

export interface SalesInvoiceDetailItem {
  detailId?: number;
  baseQty?: number;
  groupId?: number;
  productId: number;
  productName?: string;
  barcode?: string;
  uomId: number;
  unitName?: string;
  qty: number;
  unitPrice: number;
  totalBeforeDiscount?: number;
  discountRate?: number;
  discountAmount?: number;
  taxRate?: number;
  taxAmount?: number;
  netAmount?: number;
  batchNumber?: string | null;
  expiryDate?: string | null;
  isBatchManaged?: boolean;
  hasExpiry?: boolean;
}

export interface SalesInvoiceChargeItem {
  chargeSetupId?: number;
  chargeName?: string;
  amount?: number;
  taxRate?: number;
  taxAmount?: number;
  accId?: number;
}

export interface SalesInvoicePaymentItem {
  paymentTypeId?: number;
  paymentTypeName?: string;
  amount?: number;
  refNumber?: string;
}

export interface SalesInvoiceDetailsData {
  invoiceId: number;
  invoiceNo: string;
  invoiceDate: string;
  branchId: number;
  storeId: number;
  costCenterId: number;
  customerId: number;
  salesmanId: number;
  invoiceType: number;
  status: number;
  currencyId: number;
  exchangeRate: number;
  totalBeforeDiscount: number;
  discountAmount: number;
  additionalCharges: number;
  taxAmount: number;
  netAmount: number;
  paidAmount: number;
  remainingAmount: number;
  details: SalesInvoiceDetailItem[];
  charges: SalesInvoiceChargeItem[];
  payments: SalesInvoicePaymentItem[];
}

export interface PostSalesInvoicePayload {
  periodId?: number;
  responsibleName?: string;
}

function normalizeDetailsData(raw: unknown): SalesInvoiceDetailsData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const invoiceId = num(r.invoiceId ?? r.InvoiceId);
  if (invoiceId <= 0) return null;
  return {
    invoiceId,
    invoiceNo: str(r.invoiceNo ?? r.InvoiceNo),
    invoiceDate: str(r.invoiceDate ?? r.InvoiceDate),
    branchId: num(r.branchId ?? r.BranchId),
    storeId: num(r.storeId ?? r.StoreId),
    costCenterId: num(r.costCenterId ?? r.CostCenterId),
    customerId: num(r.customerId ?? r.CustomerId),
    salesmanId: num(r.salesmanId ?? r.SalesmanId),
    invoiceType: num(r.invoiceType ?? r.InvoiceType),
    status: num(r.status ?? r.Status),
    currencyId: num(r.currencyId ?? r.CurrencyId),
    exchangeRate: num(r.exchangeRate ?? r.ExchangeRate),
    totalBeforeDiscount: num(r.totalBeforeDiscount ?? r.TotalBeforeDiscount),
    discountAmount: num(r.discountAmount ?? r.DiscountAmount),
    additionalCharges: num(r.additionalCharges ?? r.AdditionalCharges),
    taxAmount: num(r.taxAmount ?? r.TaxAmount),
    netAmount: num(r.netAmount ?? r.NetAmount),
    paidAmount: num(r.paidAmount ?? r.PaidAmount),
    remainingAmount: num(r.remainingAmount ?? r.RemainingAmount),
    details: Array.isArray(r.details ?? r.Details) ? ((r.details ?? r.Details) as SalesInvoiceDetailItem[]) : [],
    charges: Array.isArray(r.charges ?? r.Charges) ? ((r.charges ?? r.Charges) as SalesInvoiceChargeItem[]) : [],
    payments: Array.isArray(r.payments ?? r.Payments) ? ((r.payments ?? r.Payments) as SalesInvoicePaymentItem[]) : [],
  };
}

function unwrapDetails(response: unknown): SalesInvoiceDetailsData {
  const tryNormalize = (raw: unknown): SalesInvoiceDetailsData | null => {
    const single = normalizeDetailsData(raw);
    if (single) return single;
    if (Array.isArray(raw)) {
      for (const row of raw) {
        const n = normalizeDetailsData(row);
        if (n) return n;
      }
    }
    return null;
  };

  const readFromEnvelope = (env: Record<string, unknown>): SalesInvoiceDetailsData | null => {
    const candidates: unknown[] = [
      env.data,
      env.Data,
      env.result,
      env.Result,
      env.invoice,
      env.Invoice,
      env.item,
      env.Item,
      env.value,
      env.Value,
    ];
    for (const c of candidates) {
      const n = tryNormalize(c);
      if (n) return n;
    }
    return null;
  };

  if (response && typeof response === 'object') {
    const envelope = response as Record<string, unknown>;
    const success = envelope.success ?? envelope.Success;
    if (success === false) {
      throw new Error(str(envelope.message ?? envelope.Message) || 'فشل جلب تفاصيل الفاتورة');
    }

    // 1) الرد المغلف المعتاد: { success, data: {...} }
    const fromEnvelope = readFromEnvelope(envelope);
    if (fromEnvelope) return fromEnvelope;

    // 2) الرد المباشر: { invoiceId, ... } أو [ {...} ]
    const direct = tryNormalize(response);
    if (direct) return direct;
  }
  throw new Error('تعذر قراءة تفاصيل الفاتورة من الخادم');
}

function assertCreateOk(response: unknown): void {
  if (response && typeof response === 'object' && 'success' in response) {
    const r = response as { success?: boolean; message?: string; Message?: string };
    if (r.success === false) {
      throw new Error(r.message || r.Message || 'فشل حفظ فاتورة المبيعات');
    }
  }
}

function assertActionOk(response: unknown, fallbackMessage: string): void {
  if (response && typeof response === 'object') {
    const r = response as { success?: boolean; Success?: boolean; message?: string; Message?: string };
    const ok = r.success ?? r.Success;
    if (ok === false) {
      throw new Error(r.message || r.Message || fallbackMessage);
    }
  }
}

export const salesInvoiceApi = {
  async list(params?: ListSalesInvoicesParams): Promise<SalesInvoiceListItem[]> {
    const response = await apiRequest<unknown>(`/SalesInvoice${buildQuery(params)}`);
    return unwrapList(response);
  },

  /**
   * إنشاء/حفظ فاتورة — جرّب POST /SalesInvoice/save ثم /SalesInvoice عند 404/405
   * (بعض الخوادم تعرّف المسار باسم save صراحةً.)
   */
  async create(payload: CreateSalesInvoicePayload): Promise<unknown> {
    const body = JSON.stringify(payload);
    const paths = ['/SalesInvoice/save', '/SalesInvoice'] as const;
    let lastError: unknown;
    for (const path of paths) {
      try {
        const response = await apiRequest<unknown>(path, {
          method: 'POST',
          body,
        });
        assertCreateOk(response);
        return response;
      } catch (e) {
        lastError = e;
        const msg = e instanceof Error ? e.message : '';
        const transient = msg.includes('404') || msg.includes('405');
        if (path === '/SalesInvoice/save' && transient) {
          continue;
        }
        throw e;
      }
    }
    throw lastError instanceof Error ? lastError : new Error('فشل حفظ فاتورة المبيعات');
  },

  async getById(invoiceId: number): Promise<SalesInvoiceDetailsData> {
    const id = Number(invoiceId);
    if (!Number.isFinite(id) || id <= 0) {
      throw new Error('رقم الفاتورة غير صالح');
    }
    const paths = [
      `/SalesInvoice/${id}`,
      `/SalesInvoice/details/${id}`,
      `/SalesInvoice/GetById/${id}`,
      `/SalesInvoice?id=${id}`,
    ] as const;
    let lastError: unknown;
    for (const path of paths) {
      try {
        const response = await apiRequest<unknown>(path);
        return unwrapDetails(response);
      } catch (e) {
        lastError = e;
        // جرّب المسار التالي عند فشل المسار الحالي.
      }
    }
    throw lastError instanceof Error ? lastError : new Error('فشل جلب تفاصيل الفاتورة');
  },

  async postInvoice(invoiceId: number, payload?: PostSalesInvoicePayload): Promise<unknown> {
    const id = Number(invoiceId);
    if (!Number.isFinite(id) || id <= 0) {
      throw new Error('رقم الفاتورة غير صالح');
    }
    const body = JSON.stringify({
      periodId: Number(payload?.periodId) || 0,
      responsibleName: payload?.responsibleName ?? '',
    });
    const response = await apiRequest<unknown>(`/SalesInvoice/${id}/post`, {
      method: 'POST',
      body,
    });
    assertActionOk(response, 'فشل ترحيل الفاتورة');
    return response;
  },
};
