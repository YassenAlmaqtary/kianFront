/**
 * API المنتجات (المخزون) والمنتجات القديمة - /Products و /products
 */
import { apiRequest } from '../client';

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
  /** صور المنتج */
  images?: ProductImageInput[];
  /** صنف مجمع */
  isBundled?: boolean;
  /** نظام تشغيلات (Batches) */
  useBatches?: boolean;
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
}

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

export const inventoryProductsApi = {
  async getAll(): Promise<InventoryProduct[]> {
    const response = await apiRequest<InventoryProduct[] | ProductListResponse>('/Products');

    if (Array.isArray(response)) return response;

    if (response && typeof response === 'object' && 'data' in response) {
      const listResponse = response as ProductListResponse;
      if (listResponse.success === false) {
        throw new Error(listResponse.message || 'فشل جلب المنتجات');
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

  async create(data: CreateInventoryProductData): Promise<InventoryProduct> {
    const n = (v: unknown, def = 0) => {
      const x = Number(v);
      return Number.isFinite(x) ? x : def;
    };
    const payload: Record<string, unknown> = {
      productName: (data.productName?.trim() || '').toString(),
      productNameScientific: (data.productNameScientific?.trim() || '').toString(),
      proCode: (data.proCode ?? data.barcode ?? '').toString(),
      minQty: Math.max(0, n(data.minQty)),
      maxDiscount: Math.min(100, Math.max(0, n(data.maxDiscount))),
      isTax: data.isTax !== undefined ? Boolean(data.isTax) : false,
      taxTypeId: n(data.taxTypeId),
      groupId: n(data.groupId),
      typeId: n(data.typeId, 1),
      shelfsName: (data.shelfsName?.trim() || '').toString(),
      brandId: n(data.brandId),
      units: (data.units ?? []).map((u) => ({
        unitId: n(u.unitId),
        unitName: u.unitName,
        conversionFactor: Math.max(0.0001, n(u.conversionFactor, 1)),
        isBaseUnit: Boolean(u.isBaseUnit),
        isPurchasingUnit: Boolean(u.isPurchasingUnit),
        isSalesUnit: Boolean(u.isSalesUnit),
        barcode: u.barcode,
      })),
      hasExpiry: data.hasExpiry !== undefined ? Boolean(data.hasExpiry) : false,
      warningExpiry: Math.max(0, n(data.warningExpiry)),
      isBundle: data.isBundled !== undefined ? Boolean(data.isBundled) : false,
      isBatchManaged:
        data.useBatches !== undefined ? Boolean(data.useBatches) : false,
      accountingPolicyId: n(data.accountingPolicyId),
      defaultSalesPrice: Math.max(0, n(data.defaultSalesPrice)),
      minSalesPrice: Math.max(0, n(data.minSalesPrice)),
      currentCost: Math.max(0, n(data.currentCost)),
      priceTaxInclusive:
        data.priceTaxInclusive !== undefined
          ? Boolean(data.priceTaxInclusive)
          : true,
      status: data.status !== undefined ? Boolean(data.status) : true,
      createdUserId:
        data.createdUserId !== undefined ? Number(data.createdUserId) : 0,
      productImage: data.productImage || null,
      mainUnitId: (data.units ?? []).find((u) => u.isBaseUnit)?.unitId ?? data.mainUnitId ?? 0,
      saleUnitId: (data.units ?? []).find((u) => u.isSalesUnit)?.unitId ?? data.saleUnitId ?? (data.units ?? [])[0]?.unitId ?? 0,
      buyUnitId: (data.units ?? []).find((u) => u.isPurchasingUnit)?.unitId ?? data.buyUnitId ?? (data.units ?? [])[0]?.unitId ?? 0,
      images: (data.images ?? []).map((img) => ({
        imagePath: img.imagePath,
        isMainImage: Boolean(img.isMainImage),
        sortOrder: Number(img.sortOrder ?? 0),
        imageType: img.imageType,
      })),
      alternatives: (data.alternatives ?? []).map((alt) => ({
        productId: Number(alt.productId),
        alternativeProductId: Number(alt.alternativeProductId),
        alternativeType: Number(alt.alternativeType),
        priority: Number(alt.priority),
        isActive: Boolean(alt.isActive),
        notes: alt.notes,
      })),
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

    return response.data;
  },

  async update(id: number, data: CreateInventoryProductData): Promise<InventoryProduct> {
    if (id === undefined || id === null) {
      throw new Error('معرف المنتج مطلوب للتحديث');
    }

    const n = (v: unknown, def = 0) => {
      const x = Number(v);
      return Number.isFinite(x) ? x : def;
    };
    const payload: Record<string, unknown> = {
      productName: (data.productName?.trim() || '').toString(),
      productNameScientific: (data.productNameScientific?.trim() || '').toString(),
      proCode: (data.proCode ?? data.barcode ?? '').toString(),
      minQty: Math.max(0, n(data.minQty)),
      maxDiscount: Math.min(100, Math.max(0, n(data.maxDiscount))),
      isTax: data.isTax !== undefined ? Boolean(data.isTax) : false,
      taxTypeId: n(data.taxTypeId),
      groupId: n(data.groupId),
      typeId: n(data.typeId, 1),
      shelfsName: (data.shelfsName?.trim() || '').toString(),
      brandId: n(data.brandId),
      units: (data.units ?? []).map((u) => ({
        unitId: n(u.unitId),
        unitName: u.unitName,
        conversionFactor: Math.max(0.0001, n(u.conversionFactor, 1)),
        isBaseUnit: Boolean(u.isBaseUnit),
        isPurchasingUnit: Boolean(u.isPurchasingUnit),
        isSalesUnit: Boolean(u.isSalesUnit),
        barcode: u.barcode,
      })),
      hasExpiry: data.hasExpiry !== undefined ? Boolean(data.hasExpiry) : false,
      warningExpiry: Math.max(0, n(data.warningExpiry)),
      isBundle: data.isBundled !== undefined ? Boolean(data.isBundled) : false,
      isBatchManaged:
        data.useBatches !== undefined ? Boolean(data.useBatches) : false,
      accountingPolicyId: n(data.accountingPolicyId),
      defaultSalesPrice: Math.max(0, n(data.defaultSalesPrice)),
      minSalesPrice: Math.max(0, n(data.minSalesPrice)),
      currentCost: Math.max(0, n(data.currentCost)),
      priceTaxInclusive:
        data.priceTaxInclusive !== undefined
          ? Boolean(data.priceTaxInclusive)
          : true,
      status: data.status !== undefined ? Boolean(data.status) : true,
      createdUserId:
        data.createdUserId !== undefined ? Number(data.createdUserId) : 0,
      productImage: data.productImage || null,
      mainUnitId: (data.units ?? []).find((u) => u.isBaseUnit)?.unitId ?? data.mainUnitId ?? 0,
      saleUnitId: (data.units ?? []).find((u) => u.isSalesUnit)?.unitId ?? data.saleUnitId ?? (data.units ?? [])[0]?.unitId ?? 0,
      buyUnitId: (data.units ?? []).find((u) => u.isPurchasingUnit)?.unitId ?? data.buyUnitId ?? (data.units ?? [])[0]?.unitId ?? 0,
      images: (data.images ?? []).map((img) => ({
        imagePath: img.imagePath,
        isMainImage: Boolean(img.isMainImage),
        sortOrder: Number(img.sortOrder ?? 0),
        imageType: img.imageType,
      })),
      alternatives: (data.alternatives ?? []).map((alt) => ({
        productId: Number(alt.productId),
        alternativeProductId: Number(alt.alternativeProductId),
        alternativeType: Number(alt.alternativeType),
        priority: Number(alt.priority),
        isActive: Boolean(alt.isActive),
        notes: alt.notes,
      })),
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
