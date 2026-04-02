import React, { useEffect, useState, useRef } from 'react';
import {
  Loader2,
  Upload,
  Trash,
  Star,
} from 'lucide-react';
import type {
  InventoryProduct,
  CreateInventoryProductData,
} from '../../types/products';
import type { Unit } from '../../types/units';
import type { ProductGroup } from '../../types/productGroups';
import type { Brand } from '../../types/brands';
import { useScrollLock } from '../../hooks/useScrollLock';
import { overlay, modalCard, form, button, errorAlert, getHeaderGradient } from '../ui/theme';

interface ProductFormProps {
  isOpen: boolean;
  editingProduct: InventoryProduct | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  units: Unit[];
  groups: ProductGroup[];
  brands: Brand[];
  loadingLookups: boolean;
  createdUserId: number;
  onClose: () => void;
  onSubmit: (data: CreateInventoryProductData) => void;
}

const defaultFormData = (
  createdUserId: number
): CreateInventoryProductData => ({
  productName: '',
  productNameScientific: '',
  proCode: '',
  barcode: '',
  minQty: 0,
  maxDiscount: 0,
  isTax: false,
  taxTypeId: 0,
  groupId: 0,
  typeId: 1,
  shelfsName: '',
  brandId: 0,
  // سنبني مصفوفة الوحدات من الاختيارات الأساسية
  units: [],
  hasExpiry: false,
  warningExpiry: 0,
  isBundled: false,
  useBatches: false,
  accountingPolicyId: 0,
  defaultSalesPrice: 0,
  minSalesPrice: 0,
  currentCost: 0,
  priceTaxInclusive: true,
  status: true,
  createdUserId,
  productImage: undefined,
  images: [],
  alternatives: [],
  components: [],
  openingBalance: null,
  mainUnitId: 0,
  saleUnitId: 0,
  buyUnitId: 0,
});

type FormTab = 'basic' | 'classification' | 'units' | 'image' | 'extra';

export function ProductForm({
  isOpen,
  editingProduct,
  language,
  saving,
  error,
  units,
  groups,
  brands,
  loadingLookups,
  createdUserId,
  onClose,
  onSubmit,
}: ProductFormProps) {
  const isRTL = language === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<FormTab>('basic');
  const [formData, setFormData] = useState<CreateInventoryProductData>(
    defaultFormData(createdUserId)
  );

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    if (editingProduct) {
      const prod = editingProduct as InventoryProduct & { images?: { imagePath: string; isMainImage: boolean; sortOrder: number; imageType: string }[] };
      const existingImages =
        (prod.images?.length ?? 0) > 0
          ? prod.images!.map((img, i) => ({
              imagePath: img.imagePath,
              isMainImage: img.isMainImage ?? i === 0,
              sortOrder: img.sortOrder ?? i,
              imageType: img.imageType ?? 'gallery',
            }))
          : editingProduct.productImage
            ? [
                {
                  imagePath: editingProduct.productImage,
                  isMainImage: true,
                  sortOrder: 0,
                  imageType: 'main',
                },
              ]
            : [];
      setFormData({
        productName: editingProduct.productName,
        productNameScientific: editingProduct.productNameScientific ?? '',
        proCode: editingProduct.barcode ?? '',
        barcode: editingProduct.barcode,
        minQty: editingProduct.minQty ?? 0,
        maxDiscount: editingProduct.maxDiscount ?? 0,
        isTax: !!editingProduct.isTax,
        taxTypeId: 0,
        groupId: editingProduct.groupId,
        typeId: editingProduct.typeId ?? 1,
        shelfsName: editingProduct.shelfsName ?? '',
        brandId: editingProduct.brandId,
        units: [],
        hasExpiry: editingProduct.hasExpiry ?? false,
        warningExpiry: editingProduct.warningExpiry ?? 0,
        isBundled: editingProduct.isBundled ?? false,
        useBatches: editingProduct.useBatches ?? false,
        accountingPolicyId: 0,
        defaultSalesPrice: 0,
        minSalesPrice: 0,
        currentCost: 0,
        priceTaxInclusive: true,
        status: editingProduct.status,
        createdUserId: editingProduct.createdUserId ?? createdUserId,
        productImage:
          existingImages.find((i) => i.isMainImage)?.imagePath ??
          existingImages[0]?.imagePath ??
          editingProduct.productImage ??
          undefined,
        images: existingImages,
        alternatives: [],
        components: [],
        openingBalance: null,
        mainUnitId: editingProduct.mainUnitId,
        saleUnitId: editingProduct.saleUnitId,
        buyUnitId: editingProduct.buyUnitId,
      });
    } else {
      setFormData(defaultFormData(createdUserId));
    }
    setActiveTab('basic');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [editingProduct, isOpen, createdUserId]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const currentImages = formData.images ?? [];
    const hasMain = currentImages.some((i) => i.isMainImage);

    Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          })
      )
    ).then((base64List) => {
      const newImages = base64List.map((imagePath, i) => ({
        imagePath,
        isMainImage: !hasMain && currentImages.length === 0 && i === 0,
        sortOrder: currentImages.length + i,
        imageType:
          !hasMain && currentImages.length === 0 && i === 0 ? 'main' : 'gallery',
      }));
      const images = [...currentImages, ...newImages];
      const mainImg = images.find((i) => i.isMainImage) ?? images[0];
      setFormData((prev) => ({
        ...prev,
        productImage: mainImg?.imagePath,
        images,
      }));
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImageRemove = (index: number) => {
    setFormData((prev) => {
      const images = (prev.images ?? []).filter((_, i) => i !== index);
      const wasMain = (prev.images ?? [])[index]?.isMainImage;
      if (wasMain && images.length > 0) {
        images[0].isMainImage = true;
        images[0].imageType = 'main';
      }
      images.forEach((img, i) => {
        img.sortOrder = i;
      });
      const mainImg = images.find((i) => i.isMainImage) ?? images[0];
      return {
        ...prev,
        productImage: mainImg?.imagePath,
        images,
      };
    });
  };

  const handleSetMainImage = (index: number) => {
    setFormData((prev) => {
      const images = (prev.images ?? []).map((img, i) => ({
        ...img,
        isMainImage: i === index,
        imageType: i === index ? 'main' : 'gallery',
      }));
      return {
        ...prev,
        productImage: images[index]?.imagePath,
        images,
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const firstUnitId = units[0]?.unitId ?? 0;
    let mainId = formData.mainUnitId ?? 0;
    let buyId = formData.buyUnitId ?? 0;
    let saleId = formData.saleUnitId ?? 0;
    // بدون وحدة أساسية (إضافة أو تعديل): أول وحدة في القائمة مؤقتاً حتى يكتمل المستخدم تبويب الوحدات لاحقاً
    if (!mainId && firstUnitId) {
      mainId = firstUnitId;
      if (!buyId) buyId = firstUnitId;
      if (!saleId) saleId = firstUnitId;
    }

    // بناء مصفوفة الوحدات مع ضمان وجود وحدة شراء ووحدة بيع (الـ API يتطلبها)
    const unitEntries: { unitId: number; conversionFactor: number; isBaseUnit: boolean; isPurchasingUnit: boolean; isSalesUnit: boolean; unitName: string; barcode?: string }[] = [];
    const seen = new Set<number>();

    if (mainId) {
      const mainUnit = units.find((u) => u.unitId === mainId);
      const isBuy = buyId === mainId || !buyId;
      const isSale = saleId === mainId || !saleId;
      unitEntries.push({
        unitId: mainId,
        conversionFactor: 1,
        isBaseUnit: true,
        isPurchasingUnit: isBuy,
        isSalesUnit: isSale,
        unitName: mainUnit?.unitName ?? '',
        barcode: formData.barcode || undefined,
      });
      seen.add(mainId);
    }
    if (buyId && !seen.has(buyId)) {
      const buyUnit = units.find((u) => u.unitId === buyId);
      unitEntries.push({
        unitId: buyId,
        conversionFactor: 1,
        isBaseUnit: false,
        isPurchasingUnit: true,
        isSalesUnit: saleId === buyId,
        unitName: buyUnit?.unitName ?? '',
        barcode: undefined,
      });
      seen.add(buyId);
    }
    if (saleId && !seen.has(saleId)) {
      const saleUnit = units.find((u) => u.unitId === saleId);
      unitEntries.push({
        unitId: saleId,
        conversionFactor: 1,
        isBaseUnit: false,
        isPurchasingUnit: false,
        isSalesUnit: true,
        unitName: saleUnit?.unitName ?? '',
        barcode: undefined,
      });
    }

    const unitsArray = unitEntries;

    const resolvedGroupId =
      !editingProduct && (!formData.groupId || formData.groupId === 0)
        ? groups[0]?.groupId ?? 0
        : formData.groupId;
    const resolvedBrandId =
      !editingProduct && (!formData.brandId || formData.brandId === 0)
        ? brands[0]?.brandId ?? 0
        : formData.brandId;

    const images = formData.images ?? [];
    const mainImg = images.find((i) => i.isMainImage) ?? images[0];
    const submitData: CreateInventoryProductData = {
      ...formData,
      groupId: resolvedGroupId,
      brandId: resolvedBrandId,
      mainUnitId: mainId,
      buyUnitId: buyId,
      saleUnitId: saleId,
      units: unitsArray,
      productImage: mainImg?.imagePath ?? formData.productImage,
      images,
    };

    onSubmit(submitData);
  };

  if (!isOpen) return null;

  const selectClass = form.select;
  const inputClass = form.input;
  const labelClass = form.label(isRTL);
  const sectionTitleClass = form.sectionTitle(isRTL);

  return (
    <div
      className={overlay}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className={`${modalCard} max-w-5xl overflow-y-auto ${isRTL ? 'text-right' : ''}`}>
        <div className={`${getHeaderGradient('inventory')} p-6 text-white ${isRTL ? 'text-right' : 'text-left'}`}>
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-2xl font-bold">
              {editingProduct
                ? (isRTL ? 'تعديل' : 'Edit') +
                  ' - ' +
                  (isRTL ? 'إدارة الأصناف' : 'Products Management')
                : (isRTL ? 'إضافة جديد' : 'Add New') +
                  ' - ' +
                  (isRTL ? 'إدارة الأصناف' : 'Products Management')}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className={`${button.icon} text-white`}
              aria-label={isRTL ? 'إغلاق' : 'Close'}
            >
              {/* نفس نمط زر الإغلاق في باقي النماذج */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={`p-6 ${isRTL ? 'text-right' : ''}`}>
          {/* Tab navigation - من اليمين لليسار في الوضع العربي */}
          <div
            className="flex gap-1 border-b border-gray-200 dark:border-slate-700 mb-6 overflow-x-auto"
            dir={isRTL ? 'rtl' : 'ltr'}
          >
            {([
              { id: 'basic' as FormTab, ar: 'البيانات الأساسية', en: 'Basic Data' },
              { id: 'classification' as FormTab, ar: 'تصنيف الصنف', en: 'Classification' },
              { id: 'units' as FormTab, ar: 'إعدادات الوحدات', en: 'Unit Settings' },
              { id: 'image' as FormTab, ar: 'صورة المنتج', en: 'Product Image' },
              { id: 'extra' as FormTab, ar: 'المزيد', en: 'More' },
            ]).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-rose-500 text-rose-600 dark:text-rose-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {isRTL ? tab.ar : tab.en}
              </button>
            ))}
          </div>
          {!editingProduct && (
            <p className="text-xs text-gray-500 dark:text-slate-400 mb-5 -mt-2">
              {isRTL
                ? 'كل التبويبات متاحة: انتقل إليها متى شئت، أو احفظ من هنا وأكمل لاحقاً عبر «تعديل» على الصنف.'
                : 'All tabs stay available: switch anytime, or save here and finish later using Edit on the product.'}
            </p>
          )}

          {/* Tab: البيانات الأساسية */}
          {activeTab === 'basic' && (
          <div className="space-y-6">
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`} style={isRTL ? { direction: 'rtl' } : undefined}>
            <div>
              <label className={labelClass}>
                {isRTL ? 'اسم المنتج' : 'Product Name'}{' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.productName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, productName: e.target.value }))
                }
                placeholder={
                  isRTL ? 'مثال: حليب المراعي' : 'Example: Al Marai Milk'
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                {isRTL ? 'الاسم العلمي' : 'Scientific Name'}
              </label>
              <input
                type="text"
                value={formData.productNameScientific}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    productNameScientific: e.target.value,
                  }))
                }
                placeholder={
                  isRTL ? 'الاسم العلمي للمنتج' : 'Product scientific name'
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`} style={isRTL ? { direction: 'rtl' } : undefined}>
            <div>
              <label className={labelClass}>
                {isRTL ? 'الباركود' : 'Barcode'}
              </label>
              <input
                type="text"
                value={formData.barcode}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, barcode: e.target.value }))
                }
                placeholder={isRTL ? 'باركود المنتج' : 'Product barcode'}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>
                {isRTL ? 'موقع الصنف' : 'Item Location'}
              </label>
              <input
                type="text"
                value={formData.shelfsName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, shelfsName: e.target.value }))
                }
                placeholder={isRTL ? 'مثال: stand A' : 'Example: stand A'}
                className={inputClass}
              />
            </div>
          </div>
          <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
            <input
              type="checkbox"
              id="isBundled"
              checked={formData.isBundled ?? false}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, isBundled: e.target.checked }))
              }
              className="w-5 h-5 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
            />
            <label htmlFor="isBundled" className="text-sm font-medium text-gray-700 dark:text-slate-200">
              {isRTL ? 'صنف مجمع' : 'Bundled/Composite Item'}
            </label>
          </div>
          </div>
          )}

          {/* Tab: تصنيف الصنف */}
          {activeTab === 'classification' && (
          <div className="space-y-6">
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`} style={isRTL ? { direction: 'rtl' } : undefined}>
            <div>
              <label className={labelClass}>
                {isRTL ? 'المجموعة المخزنية' : 'Inventory Group'}{' '}
                <span className="text-red-500">*</span>
              </label>
              {loadingLookups ? (
                <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                  <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                  <span className="text-sm text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                </div>
              ) : (
                <select
                  required
                  value={formData.groupId}
                  onChange={(e) => setFormData((prev) => ({ ...prev, groupId: Number(e.target.value) }))}
                  className={selectClass}
                >
                  <option value="0">{isRTL ? 'اختر المجموعة المخزنية' : 'Select Inventory Group'}</option>
                  {groups.map((g) => (
                    <option key={g.groupId} value={g.groupId}>{g.groupName}</option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label className={labelClass}>
                {isRTL ? 'العلامة التجارية' : 'Brand'}{' '}
                <span className="text-red-500">*</span>
              </label>
              {loadingLookups ? (
                <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                  <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                  <span className="text-sm text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                </div>
              ) : (
                <select
                  required
                  value={formData.brandId}
                  onChange={(e) => setFormData((prev) => ({ ...prev, brandId: Number(e.target.value) }))}
                  className={selectClass}
                >
                  <option value="0">{isRTL ? 'اختر العلامة التجارية' : 'Select Brand'}</option>
                  {brands.map((b) => (
                    <option key={b.brandId} value={b.brandId}>{b.brandArName}</option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label className={labelClass}>{isRTL ? 'نوع الصنف' : 'Item Type'}</label>
              <select
                value={formData.typeId}
                onChange={(e) => setFormData((prev) => ({ ...prev, typeId: Number(e.target.value) }))}
                className={selectClass}
              >
                <option value="1">{isRTL ? 'عادي' : 'Normal'}</option>
                <option value="2">{isRTL ? 'خدمة' : 'Service'}</option>
                <option value="3">{isRTL ? 'مجمّع' : 'Composite'}</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>{isRTL ? 'خاضع للضريبة' : 'Is Taxable'}</label>
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                <input
                  type="checkbox"
                  id="isTax"
                  checked={formData.isTax}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, isTax: e.target.checked }))
                  }
                  className="w-5 h-5 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
                />
                <label
                  htmlFor="isTax"
                  className="text-sm font-medium text-gray-700 dark:text-slate-200"
                >
                  {isRTL ? 'الصنف خاضع للضريبة' : 'Item is taxable'}
                </label>
              </div>
            </div>
          </div>
          <div className="space-y-4 border-t border-gray-200 dark:border-slate-700 pt-4">
            <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
              <input
                type="checkbox"
                id="status"
                checked={formData.status}
                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.checked }))}
                className="w-5 h-5 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
              />
              <label htmlFor="status" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                {isRTL ? 'تفعيل الصنف' : 'Activate Item'}
              </label>
            </div>
            <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
              <input
                type="checkbox"
                id="useBatches"
                checked={formData.useBatches ?? false}
                onChange={(e) => setFormData((prev) => ({ ...prev, useBatches: e.target.checked }))}
                className="w-5 h-5 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
              />
              <label htmlFor="useBatches" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                {isRTL ? 'نظام تشغيلات (Batches)' : 'Batch System'}
              </label>
            </div>
            <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
              <input
                type="checkbox"
                id="hasExpiry"
                checked={formData.hasExpiry}
                onChange={(e) => setFormData((prev) => ({ ...prev, hasExpiry: e.target.checked }))}
                className="w-5 h-5 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
              />
              <label htmlFor="hasExpiry" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                {isRTL ? 'يملك تاريخ إنتهاء' : 'Has Expiry Date'}
              </label>
            </div>
            {formData.hasExpiry && (
              <div>
                <label className={labelClass}>
                  {isRTL ? 'تنبيه قبل الصلاحية (بالأيام)' : 'Warning Before Expiry (Days)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.warningExpiry}
                  onChange={(e) => setFormData((prev) => ({ ...prev, warningExpiry: Number(e.target.value) || 0 }))}
                  className={inputClass}
                />
              </div>
            )}
          </div>
          </div>
          )}

          {/* Tab: إعدادات الوحدات */}
          {activeTab === 'units' && (
          <div className="space-y-6">
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`} style={isRTL ? { direction: 'rtl' } : undefined}>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'الوحدة الكبرى' : 'Main Unit'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                {loadingLookups ? (
                  <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                    <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    <span className="text-sm text-gray-500">
                      {isRTL ? 'جاري التحميل...' : 'Loading...'}
                    </span>
                  </div>
                ) : (
                  <select
                    required
                    value={formData.mainUnitId}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        mainUnitId: Number(e.target.value),
                      }))
                    }
                    className={selectClass}
                  >
                    <option value="0">
                      {isRTL ? 'اختر الوحدة الكبرى' : 'Select Main Unit'}
                    </option>
                    {units.map((u) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.unitName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'وحدة الشراء' : 'Purchase Unit'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                {loadingLookups ? (
                  <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                    <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    <span className="text-sm text-gray-500">
                      {isRTL ? 'جاري التحميل...' : 'Loading...'}
                    </span>
                  </div>
                ) : (
                  <select
                    required
                    value={formData.buyUnitId}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        buyUnitId: Number(e.target.value),
                      }))
                    }
                    className={selectClass}
                  >
                    <option value="0">
                      {isRTL ? 'اختر وحدة الشراء' : 'Select Purchase Unit'}
                    </option>
                    {units.map((u) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.unitName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'وحدة البيع' : 'Sale Unit'}
                  <span className="text-gray-400 text-xs mr-1">
                    ({isRTL ? 'إن لم تختر تُستخدم الوحدة الكبرى' : 'optional, defaults to main'})
                  </span>
                </label>
                {loadingLookups ? (
                  <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                    <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    <span className="text-sm text-gray-500">
                      {isRTL ? 'جاري التحميل...' : 'Loading...'}
                    </span>
                  </div>
                ) : (
                  <select
                    value={formData.saleUnitId}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        saleUnitId: Number(e.target.value),
                      }))
                    }
                    className={selectClass}
                  >
                    <option value="0">
                      {isRTL ? 'اختر وحدة البيع' : 'Select Sale Unit'}
                    </option>
                    {units.map((u) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.unitName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'حد الطلب' : 'Reorder Level'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.minQty}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      minQty: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'الخصم المسموح (%)' : 'Allowed Discount (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={formData.maxDiscount}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    const safe = Number.isFinite(v)
                      ? Math.min(100, Math.max(0, v))
                      : 0;
                    setFormData((prev) => ({ ...prev, maxDiscount: safe }));
                  }}
                  placeholder="0"
                  className={inputClass}
                />
              </div>
          </div>
          </div>
          )}

          {/* Tab: صور المنتج */}
          {activeTab === 'image' && (
          <div className="space-y-6">
          <h4 className={sectionTitleClass}>
              {isRTL ? 'صور المنتج' : 'Product Images'}
            </h4>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              {isRTL
                ? 'يمكنك رفع أكثر من صورة وتعيين إحداها كصورة رئيسية'
                : 'You can upload multiple images and set one as main'}
            </p>
            <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 ${isRTL ? 'place-items-start' : ''}`}>
              {(formData.images ?? []).map((img, index) => (
                <div
                  key={index}
                  className="relative group rounded-lg overflow-hidden border-2 border-gray-300 dark:border-slate-700"
                >
                  <img
                    src={img.imagePath}
                    alt={`${index + 1}`}
                    className="w-full aspect-square object-cover"
                  />
                  {img.isMainImage && (
                    <span
                      className={`absolute top-1 left-1 px-2 py-0.5 text-xs font-medium bg-amber-500 text-white rounded ${
                        isRTL ? 'right-1 left-auto' : ''
                      }`}
                    >
                      {isRTL ? 'رئيسية' : 'Main'}
                    </span>
                  )}
                  <div
                    className={`absolute bottom-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                      isRTL ? 'right-auto left-1 flex-row-reverse' : ''
                    }`}
                  >
                    {!img.isMainImage && (
                      <button
                        type="button"
                        onClick={() => handleSetMainImage(index)}
                        className="p-1.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600"
                        title={isRTL ? 'تعيين كرئيسية' : 'Set as main'}
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleImageRemove(index)}
                      className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600"
                      title={isRTL ? 'حذف' : 'Remove'}
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              <label
                htmlFor="productImage"
                className="flex flex-col items-center justify-center gap-2 w-full aspect-square border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              >
                <Upload className="w-10 h-10 text-gray-400" />
                <span className="text-sm text-gray-500">
                  {isRTL ? 'إضافة صورة' : 'Add image'}
                </span>
              </label>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
              id="productImage"
            />
            {(formData.images ?? []).length === 0 && (
              <p className="text-sm text-gray-400 dark:text-slate-500">
                {isRTL ? 'لم يتم رفع أي صور بعد' : 'No images uploaded yet'}
              </p>
            )}
          </div>
          )}

          {/* Tab: المزيد - إعدادات مالية ورصيد افتتاحي لتوافق API الأصناف الجديد */}
          {activeTab === 'extra' && (
          <div className="space-y-6">
            <h4 className={sectionTitleClass}>
              {isRTL ? 'البيانات المالية والربط المحاسبي' : 'Financial & Accounting'}
            </h4>
            <div
              className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${
                isRTL ? 'md:grid-flow-dense' : ''
              }`}
              style={isRTL ? { direction: 'rtl' } : undefined}
            >
              <div>
                <label className={labelClass}>
                  {isRTL ? 'سياسة التكلفة' : 'Accounting Policy'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.accountingPolicyId ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      accountingPolicyId: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'سعر البيع الافتراضي' : 'Default Sales Price'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.defaultSalesPrice ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      defaultSalesPrice: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'أقل سعر بيع' : 'Minimum Sales Price'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.minSalesPrice ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      minSalesPrice: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'التكلفة الحالية' : 'Current Cost'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.currentCost ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      currentCost: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="priceTaxInclusive"
                  checked={formData.priceTaxInclusive ?? true}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      priceTaxInclusive: e.target.checked,
                    }))
                  }
                  className="w-5 h-5 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
                />
                <label
                  htmlFor="priceTaxInclusive"
                  className="text-sm font-medium text-gray-700 dark:text-slate-200"
                >
                  {isRTL ? 'الأسعار شاملة للضريبة' : 'Prices include tax'}
                </label>
              </div>
            </div>

            <h4 className={sectionTitleClass}>
              {isRTL ? 'الرصيد الافتتاحي' : 'Opening Balance'}
            </h4>
            <div
              className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${
                isRTL ? 'md:grid-flow-dense' : ''
              }`}
              style={isRTL ? { direction: 'rtl' } : undefined}
            >
              <div>
                <label className={labelClass}>
                  {isRTL ? 'المخزن' : 'Store Id'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.openingBalance?.storeId ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      openingBalance: {
                        storeId: Number(e.target.value) || 0,
                        quantity: prev.openingBalance?.quantity ?? 0,
                        buyPrice: prev.openingBalance?.buyPrice ?? 0,
                        salePrice: prev.openingBalance?.salePrice ?? 0,
                        expiryDate: prev.openingBalance?.expiryDate,
                        currencyId: prev.openingBalance?.currencyId ?? 0,
                        currencyValue: prev.openingBalance?.currencyValue ?? 0,
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'الكمية' : 'Quantity'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.001"
                  value={formData.openingBalance?.quantity ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      openingBalance: {
                        storeId: prev.openingBalance?.storeId ?? 0,
                        quantity: Number(e.target.value) || 0,
                        buyPrice: prev.openingBalance?.buyPrice ?? 0,
                        salePrice: prev.openingBalance?.salePrice ?? 0,
                        expiryDate: prev.openingBalance?.expiryDate,
                        currencyId: prev.openingBalance?.currencyId ?? 0,
                        currencyValue: prev.openingBalance?.currencyValue ?? 0,
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'سعر الشراء' : 'Buy Price'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.openingBalance?.buyPrice ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      openingBalance: {
                        storeId: prev.openingBalance?.storeId ?? 0,
                        quantity: prev.openingBalance?.quantity ?? 0,
                        buyPrice: Number(e.target.value) || 0,
                        salePrice: prev.openingBalance?.salePrice ?? 0,
                        expiryDate: prev.openingBalance?.expiryDate,
                        currencyId: prev.openingBalance?.currencyId ?? 0,
                        currencyValue: prev.openingBalance?.currencyValue ?? 0,
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'سعر البيع' : 'Sale Price'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.openingBalance?.salePrice ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      openingBalance: {
                        storeId: prev.openingBalance?.storeId ?? 0,
                        quantity: prev.openingBalance?.quantity ?? 0,
                        buyPrice: prev.openingBalance?.buyPrice ?? 0,
                        salePrice: Number(e.target.value) || 0,
                        expiryDate: prev.openingBalance?.expiryDate,
                        currencyId: prev.openingBalance?.currencyId ?? 0,
                        currencyValue: prev.openingBalance?.currencyValue ?? 0,
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'تاريخ انتهاء' : 'Expiry Date'}
                </label>
                <input
                  type="date"
                  value={
                    formData.openingBalance?.expiryDate
                      ? formData.openingBalance.expiryDate.substring(0, 10)
                      : ''
                  }
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      openingBalance: {
                        storeId: prev.openingBalance?.storeId ?? 0,
                        quantity: prev.openingBalance?.quantity ?? 0,
                        buyPrice: prev.openingBalance?.buyPrice ?? 0,
                        salePrice: prev.openingBalance?.salePrice ?? 0,
                        expiryDate: e.target.value
                          ? `${e.target.value}T00:00:00.000Z`
                          : undefined,
                        currencyId: prev.openingBalance?.currencyId ?? 0,
                        currencyValue: prev.openingBalance?.currencyValue ?? 0,
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'العملة' : 'Currency Id'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.openingBalance?.currencyId ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      openingBalance: {
                        storeId: prev.openingBalance?.storeId ?? 0,
                        quantity: prev.openingBalance?.quantity ?? 0,
                        buyPrice: prev.openingBalance?.buyPrice ?? 0,
                        salePrice: prev.openingBalance?.salePrice ?? 0,
                        expiryDate: prev.openingBalance?.expiryDate,
                        currencyId: Number(e.target.value) || 0,
                        currencyValue: prev.openingBalance?.currencyValue ?? 0,
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'قيمة العملة' : 'Currency Value'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.0001"
                  value={formData.openingBalance?.currencyValue ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      openingBalance: {
                        storeId: prev.openingBalance?.storeId ?? 0,
                        quantity: prev.openingBalance?.quantity ?? 0,
                        buyPrice: prev.openingBalance?.buyPrice ?? 0,
                        salePrice: prev.openingBalance?.salePrice ?? 0,
                        expiryDate: prev.openingBalance?.expiryDate,
                        currencyId: prev.openingBalance?.currencyId ?? 0,
                        currencyValue: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
          )}

          {error && <div className={errorAlert}>{error}</div>}

          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {editingProduct ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}
              </span>
            </button>
            <button type="button" onClick={onClose} disabled={saving} className={`flex-1 ${button.secondary}`}>
              {isRTL ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
