import React, { useEffect, useState, useRef } from 'react';
import {
  Loader2,
  Image as ImageIcon,
  Upload,
  Trash,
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
  barcode: '',
  minQty: 0,
  maxDiscount: 0,
  isTax: 'غير خاضع للضريبة',
  groupId: 0,
  mainUnitId: 0,
  saleUnitId: 0,
  buyUnitId: 0,
  hasExpiry: false,
  warningExpiry: 0,
  shelfsName: '',
  productNameScientific: '',
  brandId: 0,
  status: true,
  typeId: 1,
  createdUserId,
  productImage: undefined,
  isBundled: false,
  useBatches: false,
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
  const [productImage, setProductImage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FormTab>('basic');
  const [formData, setFormData] = useState<CreateInventoryProductData>(
    defaultFormData(createdUserId)
  );

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    if (editingProduct) {
      setProductImage(editingProduct.productImage ?? null);
      setFormData({
        productName: editingProduct.productName,
        barcode: editingProduct.barcode,
        minQty: editingProduct.minQty ?? 0,
        maxDiscount: editingProduct.maxDiscount ?? 0,
        isTax: editingProduct.isTax ?? 'غير خاضع للضريبة',
        groupId: editingProduct.groupId,
        mainUnitId: editingProduct.mainUnitId,
        saleUnitId: editingProduct.saleUnitId,
        buyUnitId: editingProduct.buyUnitId,
        hasExpiry: editingProduct.hasExpiry ?? false,
        warningExpiry: editingProduct.warningExpiry ?? 0,
        shelfsName: editingProduct.shelfsName ?? '',
        productNameScientific: editingProduct.productNameScientific ?? '',
        brandId: editingProduct.brandId,
        status: editingProduct.status,
        typeId: editingProduct.typeId ?? 1,
        createdUserId: editingProduct.createdUserId ?? createdUserId,
        productImage: editingProduct.productImage ?? undefined,
        isBundled: editingProduct.isBundled ?? false,
        useBatches: editingProduct.useBatches ?? false,
      });
    } else {
      setProductImage(null);
      setFormData(defaultFormData(createdUserId));
    }
    setActiveTab('basic');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [editingProduct, isOpen, createdUserId]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setProductImage(base64);
        setFormData((prev) => ({ ...prev, productImage: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = () => {
    setProductImage(null);
    setFormData((prev) => ({ ...prev, productImage: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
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
                  (isRTL ? 'إدارة المنتجات' : 'Products Management')
                : (isRTL ? 'إضافة جديد' : 'Add New') +
                  ' - ' +
                  (isRTL ? 'إدارة المنتجات' : 'Products Management')}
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
              <label className={labelClass}>{isRTL ? 'الضريبة' : 'Tax'}</label>
              <select
                value={formData.isTax}
                onChange={(e) => setFormData((prev) => ({ ...prev, isTax: e.target.value }))}
                className={selectClass}
              >
                <option value="غير خاضع للضريبة">{isRTL ? 'غير خاضع للضريبة' : 'Not Taxable'}</option>
                <option value="خاضع للضريبة">{isRTL ? 'خاضع للضريبة' : 'Taxable'}</option>
              </select>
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
                  {isRTL ? 'وحدة البيع' : 'Sale Unit'}{' '}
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
                  {isRTL ? 'الخصم المسموح' : 'Allowed Discount (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formData.maxDiscount}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maxDiscount: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
          </div>
          </div>
          )}

          {/* Tab: صورة المنتج */}
          {activeTab === 'image' && (
          <div className="space-y-6">
          <h4 className={sectionTitleClass}>
              {isRTL ? 'صورة المنتج الرئيسية' : 'Main Product Image'}
            </h4>
            <div className={`flex flex-col items-center gap-4 ${isRTL ? 'text-right' : ''}`}>
              {productImage ? (
                <div className="relative">
                  <img
                    src={productImage}
                    alt="Product"
                    className="w-48 h-48 object-cover rounded-lg border-2 border-gray-300 dark:border-slate-700"
                  />
                  <button
                    type="button"
                    onClick={handleImageRemove}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="w-48 h-48 border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg flex items-center justify-center bg-gray-50 dark:bg-slate-800">
                  <div className="text-center">
                    <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">
                      {isRTL ? 'لا توجد صورة' : 'No image'}
                    </p>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="productImage"
              />
              <label
                htmlFor="productImage"
                className="flex items-center gap-2 px-6 py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors cursor-pointer"
              >
                <Upload className="w-5 h-5" />
                <span>{isRTL ? 'اختر صورة' : 'Choose Image'}</span>
              </label>
            </div>
          </div>
          )}

          {/* Tab: المزيد - placeholders للأرصدة الافتتاحية، الأصناف البديلة، البيانات المالية، الربط المحاسبي */}
          {activeTab === 'extra' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-dashed border-gray-300 dark:border-slate-600 p-8 text-center">
              <p className="text-gray-500 dark:text-slate-400 mb-2">
                {isRTL ? 'الوحدات التفصيلية، الأرصدة الافتتاحية، الأصناف البديلة، البيانات المالية، الربط المحاسبي' : 'Detailed units, opening balances, alternative items, financial data, accounting link'}
              </p>
              <p className="text-sm text-gray-400 dark:text-slate-500">
                {isRTL ? 'ستُضاف في تحديثات لاحقة.' : 'Coming in a future update.'}
              </p>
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
