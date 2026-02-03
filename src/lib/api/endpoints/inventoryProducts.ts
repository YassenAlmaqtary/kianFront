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
  /** صنف مجمع */
  isBundled?: boolean;
  /** نظام تشغيلات (Batches) */
  useBatches?: boolean;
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
  /** صنف مجمع */
  isBundled?: boolean;
  /** نظام تشغيلات (Batches) */
  useBatches?: boolean;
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
    const payload: Record<string, unknown> = {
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
      isBundled: data.isBundled !== undefined ? Boolean(data.isBundled) : false,
      useBatches: data.useBatches !== undefined ? Boolean(data.useBatches) : false,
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

    const payload: Record<string, unknown> = {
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
      isBundled: data.isBundled !== undefined ? Boolean(data.isBundled) : false,
      useBatches: data.useBatches !== undefined ? Boolean(data.useBatches) : false,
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
