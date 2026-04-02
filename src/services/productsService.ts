import {
  inventoryProductsApi,
  unitsApi,
  productGroupsApi,
  brandsApi,
} from '../lib/api';
import type {
  InventoryProduct,
  CreateInventoryProductData,
  ProductsPageData,
} from '../types/products';
import { toast } from '../components/Toast';

interface ProductsServiceOptions {
  language: 'ar' | 'en';
}

export class ProductsService {
  private isRTL: boolean;

  constructor(options: ProductsServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(): Promise<ProductsPageData> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(
        this.isRTL
          ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.'
          : 'Please login first. Token not found.'
      );
    }
    const [products, units, groups, brands] = await Promise.all([
      inventoryProductsApi.getAll(),
      unitsApi.getAll(),
      productGroupsApi.getAll(),
      brandsApi.getAll(),
    ]);
    return { products, units, groups, brands };
  }

  async create(data: CreateInventoryProductData): Promise<InventoryProduct> {
    const cleanData = this.normalizeFormData(data);
    const created = await inventoryProductsApi.create(cleanData);
    toast.addSuccess(this.isRTL ? 'المنتج' : 'Product');
    return created;
  }

  async update(
    id: number,
    data: CreateInventoryProductData
  ): Promise<InventoryProduct> {
    if (id === undefined || id === null) {
      throw new Error(
        this.isRTL ? 'معرف المنتج غير موجود' : 'Product ID not found'
      );
    }
    const cleanData = this.normalizeFormData(data);
    const updated = await inventoryProductsApi.update(id, cleanData);
    toast.updateSuccess(this.isRTL ? 'المنتج' : 'Product');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await inventoryProductsApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'المنتج' : 'Product');
  }

  private normalizeFormData(
    data: CreateInventoryProductData
  ): CreateInventoryProductData {
    // نحافظ على جميع الحقول كما هي، مع تنظيف القيم الأساسية فقط
    return {
      productName: (data.productName ?? '').trim(),
      proCode: (data.proCode ?? data.barcode ?? '').toString(),
      productNameScientific: (data.productNameScientific ?? '').trim(),
      barcode: (data.barcode ?? '').trim(),
      minQty: data.minQty !== undefined ? Number(data.minQty) : 0,
      maxDiscount: data.maxDiscount !== undefined ? Number(data.maxDiscount) : 0,
      isTax: Boolean(data.isTax),
      taxTypeId: data.taxTypeId !== undefined ? Number(data.taxTypeId) : undefined,
      groupId: data.groupId !== undefined ? Number(data.groupId) : 0,
      typeId: data.typeId !== undefined ? Number(data.typeId) : 1,
      shelfsName: (data.shelfsName ?? '').trim(),
      brandId: data.brandId !== undefined ? Number(data.brandId) : 0,
      hasExpiry: data.hasExpiry ?? false,
      warningExpiry:
        data.warningExpiry !== undefined ? Number(data.warningExpiry) : 0,
      isBundled: data.isBundled ?? false,
      useBatches: data.useBatches ?? false,
      accountingPolicyId:
        data.accountingPolicyId !== undefined
          ? Number(data.accountingPolicyId)
          : undefined,
      defaultSalesPrice:
        data.defaultSalesPrice !== undefined
          ? Number(data.defaultSalesPrice)
          : undefined,
      minSalesPrice:
        data.minSalesPrice !== undefined
          ? Number(data.minSalesPrice)
          : undefined,
      currentCost:
        data.currentCost !== undefined ? Number(data.currentCost) : undefined,
      priceTaxInclusive:
        data.priceTaxInclusive !== undefined
          ? Boolean(data.priceTaxInclusive)
          : undefined,
      status: data.status !== undefined ? data.status : true,
      createdUserId:
        data.createdUserId !== undefined ? Number(data.createdUserId) : 0,
      productImage: data.productImage,
      // نمرر المصفوفات كما هي بعد التأكد من عدم كونها undefined
      units: data.units ?? [],
      images: data.images ?? [],
      alternatives: data.alternatives ?? [],
      components: data.components ?? [],
      openingBalance: data.openingBalance ?? null,
      // نحتفظ بالحقول القديمة إن تم استخدامها في واجهة الإدخال
      mainUnitId:
        data.mainUnitId !== undefined ? Number(data.mainUnitId) : undefined,
      saleUnitId:
        data.saleUnitId !== undefined ? Number(data.saleUnitId) : undefined,
      buyUnitId:
        data.buyUnitId !== undefined ? Number(data.buyUnitId) : undefined,
    };
  }

  /**
   * التحقق من النموذج.
   * عند الإنشاء: يكفي اسم المنتج؛ المجموعة/العلامة/الوحدات تُكمَّل تلقائياً إن لم تُختر (مع بقاء كل التابات للتعديل لاحقاً).
   * عند التعديل: تبقى المجموعة والعلامة مطلوبة.
   */
  validateForm(
    data: CreateInventoryProductData,
    options?: { isEdit?: boolean }
  ): {
    isValid: boolean;
    error?: string;
  } {
    if (!data.productName?.trim()) {
      return {
        isValid: false,
        error: this.isRTL ? 'يرجى إدخال اسم المنتج' : 'Please enter product name',
      };
    }
    if (options?.isEdit) {
      if (!data.groupId || data.groupId === 0) {
        return {
          isValid: false,
          error: this.isRTL
            ? 'يرجى اختيار المجموعة المخزنية'
            : 'Please select inventory group',
        };
      }
      if (!data.brandId || data.brandId === 0) {
        return {
          isValid: false,
          error: this.isRTL
            ? 'يرجى اختيار العلامة التجارية'
            : 'Please select brand',
        };
      }
    }
    return { isValid: true };
  }
}
