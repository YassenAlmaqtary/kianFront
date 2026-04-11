/**
 * API الأصناف (المخزون) والأصناف القديمة - /Products و /products
 *
 * يطابق POST/PUT /api/Products (Swagger): proCode، التسعير، الضريبة، الوحدات، البدائل، إلخ.
 */
import { apiRequest, getApiBaseUrl } from '../client';

/** تحويل قيم الـ API (نص/رقم) إلى منطقي للعرض في النموذج */
export function parseApiBoolean(v: unknown): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    return s === 'true' || s === '1' || s === 'yes' || s === 'y';
  }
  if (typeof v === 'number') return v !== 0;
  return Boolean(v);
}

function num(v: unknown, def = 0): number {
  const x = Number(v);
  return Number.isFinite(x) ? x : def;
}

export interface InventoryProduct {
  productId: number;
  productName: string;
  qty?: number;
  barcode: string;
  minQty: number;
  maxDiscount: number;
  /** قد يعيد الخادم نصاً أو منطقياً */
  isTax?: boolean | string;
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
  /** كود الصنف (Swagger: proCode) */
  proCode?: string;
  /** تسعير وتكلفة من الـ API */
  defaultSalesPrice?: number;
  minSalesPrice?: number;
  currentCost?: number;
  priceTaxInclusive?: boolean;
  taxTypeId?: number;
  accountingPolicyId?: number;
  /** صور المنتج */
  images?: ProductImageInput[];
  /** وحدات الصنف كما ترجع من GET بالمعرف */
  units?: ProductUnitInput[];
  alternatives?: ProductAlternativeInput[];
  components?: ProductComponentInput[];
  /** صنف مجمع */
  isBundled?: boolean;
  /** أسماء Swagger */
  isBundle?: boolean;
  /** نظام تشغيلات (Batches) */
  useBatches?: boolean;
  isBatchManaged?: boolean;
}

export interface ProductUnitInput {
  unitId: number;
  unitName?: string;
  conversionFactor: number;
  isBaseUnit: boolean;
  isPurchasingUnit: boolean;
  isSalesUnit: boolean;
  barcode?: string;
}

export interface ProductImageInput {
  /** من GET /Products — مطلوب لبناء رابط العرض: الأصل / المجلد / imageId / اسم الملف */
  imageId?: number;
  imagePath: string;
  isMainImage: boolean;
  sortOrder: number;
  imageType: string;
}

export interface ProductAlternativeInput {
  productId: number;
  alternativeProductId: number;
  alternativeType: number;
  priority: number;
  isActive: boolean;
  notes?: string;
  /** للعرض في الواجهة فقط — لا يُرسل للـ API */
  alternativeProductName?: string;
}

/** قيم نوع البديل كما في أنظمة الـ ERP الشائعة (تأكد من توافقها مع الخادم) */
export const PRODUCT_ALTERNATIVE_TYPE_OPTIONS: {
  value: number;
  ar: string;
  en: string;
}[] = [
  { value: 1, ar: 'مطابق', en: 'Identical / equivalent' },
  { value: 2, ar: 'بديل أفضل', en: 'Better alternative' },
  { value: 3, ar: 'بديل أرخص', en: 'Cheaper alternative' },
  { value: 4, ar: 'مكمل', en: 'Complementary' },
];

export interface CreateProductAlternativePayload {
  productId: number;
  alternativeProductId: number;
  alternativeType: number;
  priority: number;
  isActive: boolean;
  notes?: string;
}

export const productAlternativesApi = {
  async create(body: CreateProductAlternativePayload): Promise<void> {
    const response = await apiRequest<{ success?: boolean; message?: string }>(
      '/ProductAlternatives',
      {
        method: 'POST',
        body: JSON.stringify(body),
      }
    );
    if (response && typeof response === 'object' && response.success === false) {
      throw new Error(response.message || 'فشل حفظ الصنف البديل');
    }
  },
};

export interface ProductComponentInput {
  childProductId: number;
  quantity: number;
  unitId: number;
}

export interface ProductOpeningBalanceInput {
  storeId: number;
  quantity: number;
  buyPrice: number;
  salePrice: number;
  expiryDate?: string;
  currencyId: number;
  currencyValue: number;
}

export interface CreateInventoryProductData {
  productName: string;
  /** كود الصنف الداخلي في الـ API الجديد */
  proCode?: string;
  productNameScientific?: string;
  barcode: string;
  minQty: number;
  maxDiscount: number;
  /** في الـ API الجديد حقل منطقي مع نوع ضريبة منفصل */
  isTax: boolean;
  taxTypeId?: number;
  groupId: number;
  typeId: number;
  shelfsName?: string;
  brandId: number;
  /** نظام الوحدات الجديد */
  units: ProductUnitInput[];
  hasExpiry: boolean;
  warningExpiry: number;
  /** إعدادات الحزم والتشغيلات */
  isBundled?: boolean;
  useBatches?: boolean;
  accountingPolicyId?: number;
  defaultSalesPrice?: number;
  minSalesPrice?: number;
  currentCost?: number;
  priceTaxInclusive?: boolean;
  status: boolean;
  createdUserId: number;
  /** صورة رئيسية + صور إضافية */
  productImage?: string;
  images?: ProductImageInput[];
  /** أصناف بديلة */
  alternatives?: ProductAlternativeInput[];
  /** مكوّنات الصنف المجمع */
  components?: ProductComponentInput[];
  /** رصيد افتتاحي اختياري */
  openingBalance?: ProductOpeningBalanceInput | null;
  /**
   * الحقول التالية تستخدم داخلياً في الواجهة القديمة
   * وسيتم تحويلها إلى الوحدات الجديدة عند الإرسال
   */
  mainUnitId?: number;
  saleUnitId?: number;
  buyUnitId?: number;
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

export function buildProductPayload(
  data: CreateInventoryProductData,
  options?: { productIdForAlternatives?: number; includeAlternatives?: boolean }
): Record<string, unknown> {
  const parentAltId = options?.productIdForAlternatives ?? 0;
  const includeAlternatives = options?.includeAlternatives !== false;
  const unitRows = (data.units ?? []).map((u) => ({
    unitId: num(u.unitId),
    unitName: u.unitName,
    conversionFactor: Math.max(0.0001, num(u.conversionFactor, 1)),
    isBaseUnit: Boolean(u.isBaseUnit),
    isPurchasingUnit: Boolean(u.isPurchasingUnit),
    isSalesUnit: Boolean(u.isSalesUnit),
    barcode: u.barcode,
  }));
  return {
    productName: (data.productName?.trim() || '').toString(),
    productNameScientific: (data.productNameScientific?.trim() || '').toString(),
    proCode: (data.proCode ?? data.barcode ?? '').toString(),
    minQty: Math.max(0, num(data.minQty)),
    maxDiscount: Math.min(100, Math.max(0, num(data.maxDiscount))),
    isTax: parseApiBoolean(data.isTax),
    /** عند عدم الخضوع للضريبة يُرسل null حتى لا يطبق الخادم تحققاً على taxTypeId */
    taxTypeId: parseApiBoolean(data.isTax) ? num(data.taxTypeId) : null,
    priceTaxInclusive: parseApiBoolean(data.isTax)
      ? data.priceTaxInclusive !== undefined
        ? Boolean(data.priceTaxInclusive)
        : true
      : false,
    groupId: num(data.groupId),
    typeId: num(data.typeId, 1),
    shelfsName: (data.shelfsName?.trim() || '').toString(),
    brandId: num(data.brandId),
    units: unitRows,
    hasExpiry: data.hasExpiry !== undefined ? Boolean(data.hasExpiry) : false,
    warningExpiry: (() => {
      const w = num(data.warningExpiry);
      const hasEx = data.hasExpiry !== undefined ? Boolean(data.hasExpiry) : false;
      if (hasEx) {
        return Math.min(9999, Math.max(1, w < 1 ? 1 : w));
      }
      return Math.min(9999, Math.max(1, w < 1 || w > 9999 ? 9999 : w));
    })(),
    isBundle:
      data.isBundled !== undefined ? Boolean(data.isBundled) : false,
    isBatchManaged:
      data.useBatches !== undefined ? Boolean(data.useBatches) : false,
    accountingPolicyId: num(data.accountingPolicyId),
    defaultSalesPrice: Math.max(0.01, num(data.defaultSalesPrice, 0.01)),
    minSalesPrice: Math.max(0.01, num(data.minSalesPrice, 0.01)),
    currentCost: Math.max(0.01, num(data.currentCost, 0.01)),
    status: data.status !== undefined ? Boolean(data.status) : true,
    createdUserId:
      data.createdUserId !== undefined ? Number(data.createdUserId) : 0,
    productImage: data.productImage || null,
    mainUnitId:
      unitRows.find((u) => u.isBaseUnit)?.unitId ??
      data.mainUnitId ??
      0,
    saleUnitId:
      unitRows.find((u) => u.isSalesUnit)?.unitId ??
      data.saleUnitId ??
      unitRows[0]?.unitId ??
      0,
    buyUnitId:
      unitRows.find((u) => u.isPurchasingUnit)?.unitId ??
      data.buyUnitId ??
      unitRows[0]?.unitId ??
      0,
    images: (data.images ?? []).map((img) => ({
      imagePath: img.imagePath,
      isMainImage: Boolean(img.isMainImage),
      sortOrder: Number(img.sortOrder ?? 0),
      imageType: img.imageType,
    })),
    alternatives: includeAlternatives
      ? (data.alternatives ?? [])
          .filter((alt) => Number(alt.alternativeProductId) > 0)
          .map((alt) => ({
            productId:
              parentAltId > 0 ? parentAltId : Number(alt.productId) || 0,
            alternativeProductId: Number(alt.alternativeProductId),
            alternativeType: Number(alt.alternativeType),
            priority: Number(alt.priority),
            isActive: Boolean(alt.isActive),
            notes: alt.notes,
          }))
      : [],
    components: (data.components ?? []).map((c) => ({
      childProductId: Number(c.childProductId),
      quantity: Number(c.quantity),
      unitId: Number(c.unitId),
    })),
    openingBalance: (() => {
      const ob = data.openingBalance;
      if (!ob) return null;
      const storeId = Number(ob.storeId ?? 0);
      const quantity = Number(ob.quantity ?? 0);
      if (storeId === 0 && quantity === 0) return null;
      return {
        storeId,
        quantity,
        buyPrice: Number(ob.buyPrice ?? 0),
        salePrice: Number(ob.salePrice ?? 0),
        expiryDate: ob.expiryDate,
        currencyId: Number(ob.currencyId ?? 0),
        currencyValue: Number(ob.currencyValue ?? 0),
      };
    })(),
  };
}

/** استجابة POST /Products/upload-image (Swagger: multipart file → JSON) */
export interface ProductUploadImageResponse {
  success?: boolean;
  message?: string;
  data?: string;
  errors?: string[];
}

/**
 * رفع صورة صنف: multipart/form-data، الحقل `file` كما في Swagger.
 * يعيد `data` (مسار/اسم الملف المخزّن على الخادم) ليُمرَّر في مصفوفة images.
 */
export async function uploadProductImage(file: File): Promise<string> {
  const url = `${getApiBaseUrl()}/Products/upload-image`;
  const formData = new FormData();
  formData.append('file', file);
  const headers: HeadersInit = {};
  const token = localStorage.getItem('auth_token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, { method: 'POST', headers, body: formData });
  const text = await response.text();

  let parsed: ProductUploadImageResponse | null = null;
  try {
    parsed = text ? (JSON.parse(text) as ProductUploadImageResponse) : null;
  } catch {
    parsed = null;
  }

  if (parsed && typeof parsed === 'object') {
    if (!response.ok) {
      const msg =
        parsed.message ||
        (Array.isArray(parsed.errors) ? parsed.errors.filter(Boolean).join('; ') : '') ||
        `HTTP ${response.status}`;
      throw new Error(msg || 'فشل رفع الصورة');
    }
    if (parsed.success === false) {
      const msg =
        parsed.message ||
        (Array.isArray(parsed.errors) ? parsed.errors.filter(Boolean).join('; ') : '') ||
        'فشل رفع الصورة';
      throw new Error(msg);
    }
    const path = parsed.data != null ? String(parsed.data).trim() : '';
    if (path) return path;
    throw new Error(parsed.message || 'لم يُعاد مسار الصورة من الخادم');
  }

  if (response.ok && text?.trim() && !text.trim().startsWith('{')) {
    return text.trim();
  }

  throw new Error(!response.ok ? text || `HTTP ${response.status}` : 'لم يُعاد مسار الصورة من الخادم');
}

type ProductImagePickSource = {
  imagePath?: string;
  isMainImage?: boolean;
  sortOrder?: number;
  imageId?: number;
};

/**
 * الصورة المعروضة الأولى: المسار + imageId (من images[] أو productImage بدون معرف).
 */
export function pickPrimaryProductImage(p: {
  productImage?: string | null;
  images?: ProductImagePickSource[] | null;
}): { imagePath: string; imageId?: number } {
  const direct = (p.productImage ?? '').trim();
  if (direct) return { imagePath: direct };
  const imgs = p.images ?? [];
  if (imgs.length === 0) return { imagePath: '' };
  const withMain = imgs.find((i) => i.isMainImage && (i.imagePath ?? '').trim());
  if (withMain?.imagePath) {
    return {
      imagePath: withMain.imagePath.trim(),
      imageId: withMain.imageId != null && Number(withMain.imageId) > 0 ? Number(withMain.imageId) : undefined,
    };
  }
  const sorted = [...imgs].sort(
    (a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0)
  );
  const first = sorted[0];
  const path = (first?.imagePath ?? '').trim();
  return {
    imagePath: path,
    imageId: first?.imageId != null && Number(first.imageId) > 0 ? Number(first.imageId) : undefined,
  };
}

/**
 * مسار الصورة للعرض: productImage أو صورة رئيسية من images[] أو الأولى حسب sortOrder.
 * قائمة GET /Products قد لا تملأ productImage رغم وجود مصفوفة images.
 */
export function pickPrimaryProductImagePath(p: {
  productImage?: string | null;
  images?: ProductImagePickSource[] | null;
}): string {
  return pickPrimaryProductImage(p).imagePath;
}

/**
 * لعرض الصورة في <img>: data URL، روابط كاملة، مسار مطلق، أو اسم ملف فقط.
 * عند تمرير `imageId` يُبنى الرابط: `{أصل_الخادم}/{مجلد}/{imageId}/{اسم_الملف}` (كما في استجابة Swagger: imageId + imagePath).
 * المجلد: VITE_PRODUCT_IMAGE_UPLOADS_FOLDER (افتراضي uploads).
 */
export function resolveProductImageDisplayUrl(imagePath: string, imageId?: number | null): string {
  const t = (imagePath ?? '').trim();
  if (!t) return '';
  if (t.startsWith('data:') || /^https?:\/\//i.test(t)) return t;
  const idNum = imageId != null && Number.isFinite(Number(imageId)) ? Number(imageId) : 0;

  try {
    const base = getApiBaseUrl();
    const root = new URL(base);
    const origin = root.origin;
    const folder = String(
      import.meta.env.VITE_PRODUCT_IMAGE_UPLOADS_FOLDER ?? 'uploads'
    ).replace(/^\/+|\/+$/g, '');

    if (idNum > 0) {
      const fileName = t.split(/[/\\]/).pop() ?? t;
      return `${origin}/${folder}/${idNum}/${encodeURIComponent(fileName)}`;
    }

    if (t.startsWith('/')) return `${origin}${t}`;
    if (t.includes('/') || t.includes('\\')) {
      return `${origin}/${t.replace(/^\/+/, '')}`;
    }
    return `${origin}/${folder}/${t}`;
  } catch {
    return t;
  }
}

export const inventoryProductsApi = {
  async getAll(): Promise<InventoryProduct[]> {
    const response = await apiRequest<InventoryProduct[] | ProductListResponse>('/Products');

    if (Array.isArray(response)) return response;

    if (response && typeof response === 'object' && 'data' in response) {
      const listResponse = response as ProductListResponse;
      if (listResponse.success === false) {
        throw new Error(listResponse.message || 'فشل جلب الأصناف');
      }
      if (!listResponse.data) return [];
      return listResponse.data;
    }

    return [];
  },

  async getById(id: number): Promise<InventoryProduct> {
    const response = await apiRequest<InventoryProduct | ProductSingleResponse>(`/Products/${id}`);

    if (response && typeof response === 'object' && 'data' in response) {
      const singleResponse = response as ProductSingleResponse;
      if (!singleResponse.success || !singleResponse.data) {
        throw new Error(singleResponse.message || 'فشل جلب المنتج');
      }
      return singleResponse.data;
    }

    return response as InventoryProduct;
  },

  /**
   * GET /Products/{id}/details — تفاصيل الصنف (Swagger) للعرض في تفاصيل التحويل/المخزون عندما لا يعيد الـ API اسم الصنف.
   */
  async getDetailsById(id: number): Promise<{ productName: string; proCode?: string; barcode?: string } | null> {
    if (!id || id <= 0) return null;
    try {
      const response = await apiRequest<
        InventoryProduct | ProductSingleResponse | { success?: boolean; data?: Partial<InventoryProduct> }
      >(`/Products/${id}/details`);
      if (response && typeof response === 'object' && 'data' in response) {
        const singleResponse = response as ProductSingleResponse;
        if (singleResponse.success === false || !singleResponse.data) return null;
        const d = singleResponse.data;
        const productName = (d.productName ?? '').trim();
        if (!productName) return null;
        return {
          productName,
          proCode: d.proCode,
          barcode: (d.barcode ?? '').trim() || undefined,
        };
      }
      const p = response as InventoryProduct;
      const productName = (p?.productName ?? '').trim();
      if (!productName) return null;
      return {
        productName,
        proCode: p.proCode,
        barcode: (p.barcode ?? '').trim() || undefined,
      };
    } catch {
      return null;
    }
  },

  async create(data: CreateInventoryProductData): Promise<InventoryProduct> {
    const payload = buildProductPayload(data, {
      productIdForAlternatives: 0,
      includeAlternatives: false,
    });

    if (!(payload.productName as string) || (payload.productName as string).trim() === '') {
      throw new Error('اسم المنتج مطلوب');
    }

    const response = await apiRequest<ProductSingleResponse>('/Products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (response && (response.success === false || !response.data)) {
      throw new Error(response.message || 'فشل إنشاء المنتج');
    }

    const created = response.data;
    const altRows = (data.alternatives ?? []).filter(
      (a) => Number(a.alternativeProductId) > 0
    );
    const altErrors: string[] = [];
    for (const alt of altRows) {
      try {
        await productAlternativesApi.create({
          productId: created.productId,
          alternativeProductId: Number(alt.alternativeProductId),
          alternativeType: Number(alt.alternativeType) || 1,
          priority: Number(alt.priority) || 0,
          isActive: Boolean(alt.isActive),
          notes: alt.notes ?? '',
        });
      } catch (e) {
        altErrors.push(e instanceof Error ? e.message : String(e));
      }
    }
    if (altErrors.length > 0) {
      throw new Error(
        altErrors.length === 1
          ? altErrors[0]
          : `تم إنشاء الصنف لكن فشل ربط بعض البدائل: ${altErrors.join(' — ')}`
      );
    }

    return created;
  },

  async update(id: number, data: CreateInventoryProductData): Promise<InventoryProduct> {
    if (id === undefined || id === null) {
      throw new Error('معرف المنتج مطلوب للتحديث');
    }

    const payload = buildProductPayload(data, { productIdForAlternatives: id });

    if (!(payload.productName as string) || (payload.productName as string).trim() === '') {
      throw new Error('اسم المنتج مطلوب');
    }

    const response = await apiRequest<ProductSingleResponse>(`/Products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    if (response && (response.success === false || !response.data)) {
      throw new Error(response.message || 'فشل تحديث المنتج');
    }

    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (id === undefined || id === null) {
      throw new Error('معرف المنتج مطلوب للحذف');
    }

    const response = await apiRequest<{ success: boolean; message: string }>(`/Products/${id}`, {
      method: 'DELETE',
    });

    if (response && response.success === false) {
      throw new Error(response.message || 'فشل حذف المنتج');
    }
  },
};

// ============================================
// Legacy Products API (للتوافق مع الكود القديم)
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
  async getAll(organization_id?: string, category_id?: string): Promise<Product[]> {
    const params = new URLSearchParams();
    if (organization_id) params.append('organization_id', organization_id);
    if (category_id) params.append('category_id', category_id);
    const query = params.toString();
    return apiRequest<Product[]>(`/products${query ? `?${query}` : ''}`);
  },
};
