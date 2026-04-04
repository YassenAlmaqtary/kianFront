import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  Loader2,
  Upload,
  Trash,
  Star,
  Plus,
  ImagePlus,
  Search,
} from 'lucide-react';
import type {
  InventoryProduct,
  CreateInventoryProductData,
} from '../../types/products';
import {
  parseApiBoolean,
  itemAccountingPoliciesApi,
  taxSetupsApi,
  uploadProductImage,
  resolveProductImageDisplayUrl,
  PRODUCT_ALTERNATIVE_TYPE_OPTIONS,
  type ProductUnitInput,
  type ProductAlternativeInput,
  type ProductComponentInput,
  type ApiItemAccountingPolicy,
  type TaxSetup,
} from '../../lib/api';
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
  /** قائمة الأصناف لنافذة اختيار الصنف البديل (يُفضّل القائمة الكاملة دون تصفية البحث) */
  productsForAlternativeLookup: InventoryProduct[];
  loadingLookups: boolean;
  createdUserId: number;
  onClose: () => void;
  onSubmit: (data: CreateInventoryProductData) => void;
}

type AltLookupRow = {
  productId: number;
  productName: string;
  code: string;
  primaryBarcode: string;
  unitBarcodes: string;
};

function buildAlternativeLookupRows(products: InventoryProduct[]): AltLookupRow[] {
  return products.map((p) => ({
    productId: p.productId,
    productName: p.productName,
    code: (p.proCode ?? p.barcode ?? '').toString(),
    primaryBarcode: p.barcode ?? '',
    unitBarcodes: (p.units ?? [])
      .map((u) => u.barcode)
      .filter((b): b is string => Boolean(b && String(b).trim() !== ''))
      .join(', '),
  }));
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
  units: [],
  hasExpiry: false,
  /** الخادم يتوقع عادةً قيماً بين 1 و9999 حتى عند تعطيل الانتهاء */
  warningExpiry: 9999,
  isBundled: false,
  useBatches: false,
  accountingPolicyId: 0,
  /** قيم Swagger الافتراضية — السيرفر يرفض غالباً الصفر */
  defaultSalesPrice: 0.01,
  minSalesPrice: 0.01,
  currentCost: 0.01,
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

type FormTab = 'units' | 'alternatives' | 'images';

const emptyAlternative = (): ProductAlternativeInput => ({
  productId: 0,
  alternativeProductId: 0,
  alternativeType: 1,
  priority: 1,
  isActive: true,
  notes: '',
});

const emptyComponent = (): ProductComponentInput => ({
  childProductId: 0,
  quantity: 1,
  unitId: 0,
});

/** صفوف وحدات افتراضية عندما يعيد الخادم main/buy/sale دون مصفوفة units */
function rowsFromMainBuySale(
  mainId: number,
  buyId: number,
  saleId: number,
  lookup: Unit[],
  productBarcode: string
): ProductUnitInput[] {
  if (!mainId) return [];
  const name = (id: number) => lookup.find((u) => u.unitId === id)?.unitName ?? '';
  const effectiveSale = !saleId || saleId === mainId ? mainId : saleId;
  const rows: ProductUnitInput[] = [];
  const seen = new Set<number>();
  const push = (r: ProductUnitInput) => {
    if (seen.has(r.unitId)) return;
    seen.add(r.unitId);
    rows.push(r);
  };
  push({
    unitId: mainId,
    unitName: name(mainId),
    conversionFactor: 1,
    isBaseUnit: true,
    isPurchasingUnit: buyId === mainId || !buyId,
    isSalesUnit: effectiveSale === mainId,
    barcode: productBarcode || undefined,
  });
  if (buyId && buyId !== mainId) {
    push({
      unitId: buyId,
      unitName: name(buyId),
      conversionFactor: 1,
      isBaseUnit: false,
      isPurchasingUnit: true,
      isSalesUnit: effectiveSale === buyId,
    });
  }
  if (effectiveSale && effectiveSale !== mainId && effectiveSale !== buyId) {
    push({
      unitId: effectiveSale,
      unitName: name(effectiveSale),
      conversionFactor: 1,
      isBaseUnit: false,
      isPurchasingUnit: false,
      isSalesUnit: true,
    });
  }
  return rows;
}

export function ProductForm({
  isOpen,
  editingProduct,
  language,
  saving,
  error,
  units,
  groups,
  brands,
  productsForAlternativeLookup,
  loadingLookups,
  createdUserId,
  onClose,
  onSubmit,
}: ProductFormProps) {
  const isRTL = language === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<FormTab>('units');
  const [formData, setFormData] = useState<CreateInventoryProductData>(
    defaultFormData(createdUserId)
  );
  const [accountingPolicies, setAccountingPolicies] = useState<ApiItemAccountingPolicy[]>([]);
  const [taxSetups, setTaxSetups] = useState<TaxSetup[]>([]);
  const [policyLookupsLoading, setPolicyLookupsLoading] = useState(false);
  /** مسودة إدراج وحدة (مثل الديسك توب: قائمة + معامل تحويل) */
  const [unitPickId, setUnitPickId] = useState(0);
  const [unitConversionDraft, setUnitConversionDraft] = useState(1);
  const [selectedUnitRow, setSelectedUnitRow] = useState<number | null>(null);
  const [unitsInlineError, setUnitsInlineError] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [imagesUploading, setImagesUploading] = useState(false);
  const [imagesUploadError, setImagesUploadError] = useState<string | null>(null);
  const [altPickerRow, setAltPickerRow] = useState<number | null>(null);
  const [altSearchQuery, setAltSearchQuery] = useState('');

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setPolicyLookupsLoading(true);
    Promise.all([
      itemAccountingPoliciesApi.getAll().catch(() => [] as ApiItemAccountingPolicy[]),
      taxSetupsApi.getAll().catch(() => [] as TaxSetup[]),
    ])
      .then(([policies, taxList]) => {
        if (cancelled) return;
        setAccountingPolicies(policies.filter((p) => p.isActive));
        setTaxSetups(taxList.filter((t) => t.isActive));
      })
      .finally(() => {
        if (!cancelled) setPolicyLookupsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setAltPickerRow(null);
      setAltSearchQuery('');
      return;
    }
    if (editingProduct) {
      const prod = editingProduct as InventoryProduct & {
        images?: { imagePath: string; isMainImage: boolean; sortOrder: number; imageType: string }[];
      };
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

      const apiUnits = prod.units;
      let mainId = editingProduct.mainUnitId ?? 0;
      let buyId = editingProduct.buyUnitId ?? 0;
      let saleId = editingProduct.saleUnitId ?? 0;
      let loadedRows: ProductUnitInput[] = [];

      if (apiUnits && apiUnits.length > 0) {
        loadedRows = apiUnits.map((u) => ({
          unitId: Number(u.unitId) || 0,
          unitName: u.unitName,
          conversionFactor: Math.max(0.0001, Number(u.conversionFactor) || 1),
          isBaseUnit: Boolean(u.isBaseUnit),
          isPurchasingUnit: Boolean(u.isPurchasingUnit),
          isSalesUnit: Boolean(u.isSalesUnit),
          barcode: u.barcode,
        }));
        const base = loadedRows.find((u) => u.isBaseUnit) ?? loadedRows[0];
        const buy = loadedRows.find((u) => u.isPurchasingUnit);
        const sale = loadedRows.find((u) => u.isSalesUnit);
        if (base) mainId = base.unitId;
        if (buy) buyId = buy.unitId;
        else if (base) buyId = base.unitId;
        if (sale) saleId = sale.unitId;
        else if (base) saleId = base.unitId;
      } else if (mainId) {
        loadedRows = rowsFromMainBuySale(
          mainId,
          buyId,
          saleId,
          units,
          editingProduct.barcode ?? ''
        );
      }

      const bundled = prod.isBundled ?? prod.isBundle ?? false;
      const batches = prod.useBatches ?? prod.isBatchManaged ?? false;

      setFormData({
        productName: editingProduct.productName,
        productNameScientific: editingProduct.productNameScientific ?? '',
        proCode: prod.proCode ?? editingProduct.barcode ?? '',
        barcode: editingProduct.barcode,
        minQty: editingProduct.minQty ?? 0,
        maxDiscount: editingProduct.maxDiscount ?? 0,
        isTax: parseApiBoolean(editingProduct.isTax),
        taxTypeId: prod.taxTypeId ?? 0,
        groupId: editingProduct.groupId,
        typeId: editingProduct.typeId ?? 1,
        shelfsName: editingProduct.shelfsName ?? '',
        brandId: editingProduct.brandId,
        units: loadedRows,
        hasExpiry: editingProduct.hasExpiry ?? false,
        warningExpiry: (() => {
          const hasEx = editingProduct.hasExpiry ?? false;
          const w = Number(editingProduct.warningExpiry ?? 0);
          if (w >= 1 && w <= 9999) return w;
          return hasEx ? 30 : 9999;
        })(),
        isBundled: bundled,
        useBatches: batches,
        accountingPolicyId: prod.accountingPolicyId ?? 0,
        defaultSalesPrice: prod.defaultSalesPrice ?? 0,
        minSalesPrice: prod.minSalesPrice ?? 0,
        currentCost: prod.currentCost ?? 0,
        priceTaxInclusive: prod.priceTaxInclusive ?? true,
        status: editingProduct.status,
        createdUserId: editingProduct.createdUserId ?? createdUserId,
        productImage:
          existingImages.find((i) => i.isMainImage)?.imagePath ??
          existingImages[0]?.imagePath ??
          editingProduct.productImage ??
          undefined,
        images: existingImages,
        alternatives:
          prod.alternatives?.length ?? 0
            ? prod.alternatives!.map((a) => {
                const pickedName = productsForAlternativeLookup.find(
                  (p) => p.productId === a.alternativeProductId
                )?.productName;
                return {
                  ...a,
                  productId: editingProduct.productId,
                  alternativeProductName: pickedName || undefined,
                };
              })
            : [],
        components: prod.components ?? [],
        openingBalance: null,
        mainUnitId: mainId,
        saleUnitId: saleId,
        buyUnitId: buyId,
      });
    } else {
      setFormData(defaultFormData(createdUserId));
    }
    setActiveTab('units');
    setUnitPickId(0);
    setUnitConversionDraft(1);
    setSelectedUnitRow(null);
    setUnitsInlineError(null);
    setSelectedImageIndex(null);
    setImagesUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [editingProduct, isOpen, createdUserId, units, productsForAlternativeLookup]);

  const altLookupFiltered = useMemo(() => {
    const selfId = editingProduct?.productId ?? 0;
    const rows = buildAlternativeLookupRows(productsForAlternativeLookup).filter(
      (r) => r.productId !== selfId
    );
    const q = altSearchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.primaryBarcode.toLowerCase().includes(q) ||
        r.unitBarcodes.toLowerCase().includes(q)
    );
  }, [productsForAlternativeLookup, editingProduct?.productId, altSearchQuery]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setImagesUploading(true);
    setImagesUploadError(null);

    try {
      const paths: string[] = [];
      const errors: string[] = [];
      const results = await Promise.allSettled(files.map((file) => uploadProductImage(file)));
      results.forEach((r, i) => {
        if (r.status === 'fulfilled') paths.push(r.value);
        else
          errors.push(
            `${files[i]?.name ?? `#${i + 1}`}: ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`
          );
      });

      if (paths.length === 0) {
        setImagesUploadError(
          errors.join(' — ') ||
            (isRTL ? 'فشل رفع الصور' : 'Image upload failed')
        );
        return;
      }

      setFormData((prev) => {
        const currentImages = prev.images ?? [];
        const hasMain = currentImages.some((i) => i.isMainImage);
        const baseOrder = currentImages.length;
        const newImages = paths.map((imagePath, i) => ({
          imagePath,
          isMainImage: !hasMain && baseOrder === 0 && i === 0,
          sortOrder: baseOrder + i,
          imageType: !hasMain && baseOrder === 0 && i === 0 ? 'main' : 'gallery',
        }));
        const images = [...currentImages, ...newImages];
        const mainImg = images.find((i) => i.isMainImage) ?? images[0];
        return {
          ...prev,
          productImage: mainImg?.imagePath,
          images,
        };
      });

      if (errors.length > 0) {
        setImagesUploadError(
          isRTL
            ? `رُفع ${paths.length} من ${files.length}. أخطاء: ${errors.join(' — ')}`
            : `Uploaded ${paths.length} of ${files.length}. Errors: ${errors.join(' — ')}`
        );
      }
    } catch (err) {
      setImagesUploadError(
        err instanceof Error ? err.message : isRTL ? 'فشل رفع الصور' : 'Image upload failed'
      );
    } finally {
      setImagesUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleImageRemove = (index: number) => {
    setSelectedImageIndex((sel) => {
      if (sel === null) return null;
      if (sel === index) return null;
      if (sel > index) return sel - 1;
      return sel;
    });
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

  const insertDraftUnit = () => {
    if (!unitPickId) {
      setUnitsInlineError(
        isRTL ? 'اختر وحدة من القائمة أولاً' : 'Select a unit first'
      );
      return;
    }
    setUnitsInlineError(null);
    const meta = units.find((u) => u.unitId === unitPickId);
    if (!meta) return;
    const cf = Math.max(0.0001, Number(unitConversionDraft) || 1);
    const list = formData.units ?? [];
    if (list.some((r) => r.unitId === unitPickId)) {
      setUnitsInlineError(
        isRTL ? 'هذه الوحدة مضافة بالفعل في الجدول' : 'This unit is already in the table'
      );
      return;
    }
    const isFirst = list.length === 0;
    const row: ProductUnitInput = {
      unitId: unitPickId,
      unitName: meta.unitName,
      conversionFactor: cf,
      isBaseUnit: isFirst,
      isPurchasingUnit: isFirst,
      isSalesUnit: isFirst,
      barcode: isFirst ? formData.barcode || undefined : undefined,
    };
    setFormData((p) => ({ ...p, units: [...(p.units ?? []), row] }));
    setUnitPickId(0);
    setUnitConversionDraft(1);
  };

  const removeSelectedUnit = () => {
    if (selectedUnitRow === null) {
      setUnitsInlineError(
        isRTL ? 'حدد صفاً في الجدول ثم اضغط «إزالة الوحدة»' : 'Select a row first'
      );
      return;
    }
    setUnitsInlineError(null);
    setFormData((p) => {
      const next = (p.units ?? []).filter((_, i) => i !== selectedUnitRow);
      return { ...p, units: next };
    });
    setSelectedUnitRow(null);
  };

  const setUnitCheckbox = (
    index: number,
    field: 'isBaseUnit' | 'isPurchasingUnit' | 'isSalesUnit',
    checked: boolean
  ) => {
    setFormData((p) => {
      const list = [...(p.units ?? [])];
      if (field === 'isBaseUnit' && checked) {
        list.forEach((row, i) => {
          list[i] = { ...row, isBaseUnit: i === index };
        });
      } else if (list[index]) {
        list[index] = { ...list[index], [field]: checked };
      }
      return { ...p, units: list };
    });
    setUnitsInlineError(null);
  };

  const updateUnitRow = (index: number, patch: Partial<ProductUnitInput>) => {
    setFormData((p) => {
      const list = [...(p.units ?? [])];
      if (!list[index]) return p;
      list[index] = { ...list[index], ...patch };
      return { ...p, units: list };
    });
    setUnitsInlineError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUnitsInlineError(null);

    const n = (v: unknown, def = 0) => {
      const x = Number(v);
      return Number.isFinite(x) ? x : def;
    };

    const rows = (formData.units ?? [])
      .filter((u) => n(u.unitId) > 0)
      .map((u) => ({
        unitId: n(u.unitId),
        unitName: u.unitName || units.find((x) => x.unitId === n(u.unitId))?.unitName || '',
        conversionFactor: Math.max(0.0001, n(u.conversionFactor, 1)),
        isBaseUnit: Boolean(u.isBaseUnit),
        isPurchasingUnit: Boolean(u.isPurchasingUnit),
        isSalesUnit: Boolean(u.isSalesUnit),
        barcode: u.barcode?.trim() || undefined,
      }));

    if (rows.length === 0) {
      setUnitsInlineError(
        isRTL
          ? 'أضف وحدة واحدة على الأقل عبر «إدراج الوحدة»'
          : 'Add at least one unit using «Insert unit»'
      );
      return;
    }
    const baseRows = rows.filter((r) => r.isBaseUnit);
    if (baseRows.length !== 1) {
      setUnitsInlineError(
        isRTL
          ? 'يجب تحديد وحدة أساسية واحدة بالضبط (عمود «وحدة أساسية»)'
          : 'Exactly one row must be marked as base unit'
      );
      return;
    }
    if (!rows.some((r) => r.isPurchasingUnit)) {
      setUnitsInlineError(
        isRTL ? 'فعّل «وحدة شراء» لصف واحد على الأقل' : 'Mark at least one purchase unit'
      );
      return;
    }
    if (!rows.some((r) => r.isSalesUnit)) {
      setUnitsInlineError(
        isRTL ? 'فعّل «وحدة بيع» لصف واحد على الأقل' : 'Mark at least one sales unit'
      );
      return;
    }

    const base = baseRows[0]!;
    const buy = rows.find((r) => r.isPurchasingUnit) ?? base;
    const sale = rows.find((r) => r.isSalesUnit) ?? base;
    const mainId = base.unitId;
    const buyId = buy.unitId;
    const saleId = sale.unitId;
    const unitsArray = rows;

    const resolvedGroupId =
      !editingProduct && (!formData.groupId || formData.groupId === 0)
        ? groups[0]?.groupId ?? 0
        : formData.groupId;
    const resolvedBrandId =
      !formData.brandId || formData.brandId === 0
        ? brands[0]?.brandId ?? 0
        : formData.brandId;

    const images = formData.images ?? [];
    const mainImg = images.find((i) => i.isMainImage) ?? images[0];

    const pid = editingProduct?.productId ?? 0;
    const alternatives = (formData.alternatives ?? []).map((a) => ({
      ...a,
      productId: pid > 0 ? pid : a.productId,
    }));

    const components = (formData.components ?? []).filter(
      (c) => Number(c.childProductId) > 0 && Number(c.unitId) > 0
    );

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
      alternatives,
      components: formData.isBundled ? components : [],
      taxTypeId: formData.isTax ? formData.taxTypeId : 0,
      openingBalance: null,
    };

    onSubmit(submitData);
  };

  if (!isOpen) return null;

  const selectClass = form.select;
  const inputClass = form.input;
  const labelClass = form.label(isRTL);
  const sectionTitleClass = form.sectionTitle(isRTL);

  const subTabs: { id: FormTab; ar: string; en: string }[] = [
    { id: 'units', ar: 'الوحدات', en: 'Units' },
    { id: 'alternatives', ar: 'الأصناف البديلة', en: 'Alternatives' },
    { id: 'images', ar: 'صور الصنف', en: 'Images' },
  ];

  const panelClass =
    'rounded-2xl border border-gray-200/90 dark:border-slate-600/80 bg-white/90 dark:bg-slate-900/40 shadow-sm ring-1 ring-black/[0.03] dark:ring-white/[0.04] p-5 sm:p-6 space-y-5 flex flex-col lg:h-full';

  const tabPanelClass =
    'rounded-2xl border border-gray-200/90 dark:border-slate-600/80 bg-white/95 dark:bg-slate-900/40 p-5 sm:p-6 shadow-sm ring-1 ring-black/[0.03] dark:ring-white/[0.04]';

  return (
    <div className={overlay} dir={isRTL ? 'rtl' : 'ltr'}>
      <div
        className={`${modalCard} max-w-6xl xl:max-w-7xl w-full max-h-[min(92vh,920px)] min-h-0 ${isRTL ? 'text-right' : ''}`}
      >
        <div
          className={`${getHeaderGradient('inventory')} shrink-0 px-6 sm:px-8 py-5 sm:py-6 text-white ${isRTL ? 'text-right' : 'text-left'}`}
        >
          <div className={`flex items-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className="flex-1 min-w-0 space-y-1">
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                {editingProduct
                  ? isRTL
                    ? 'تعديل صنف'
                    : 'Edit product'
                  : isRTL
                    ? 'إضافة صنف جديد'
                    : 'Add new product'}
              </h3>
              <p className="text-sm text-white/85 font-medium">
                {isRTL ? 'إدارة الأصناف — KAYAN ERP' : 'Products — KAYAN ERP'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`${button.icon} text-white shrink-0 rounded-xl`}
              aria-label={isRTL ? 'إغلاق' : 'Close'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className={`flex flex-col flex-1 min-h-0 overflow-hidden ${isRTL ? 'text-right' : ''}`}
        >
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain px-5 sm:px-8 py-6 sm:py-7 space-y-8 scroll-smooth">
          {/* صف مطابق لنظام الديسك توب: ثلاثة أعمدة — بيانات أساسية | تصنيف | تسعير */}
          <div
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 lg:items-stretch"
            style={isRTL ? { direction: 'rtl' } : undefined}
          >
            {/* يمين: بيانات الصنف والضريبة — كشاشة الديسك توب الكلاسيكية */}
            <div className={panelClass}>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-600/90 dark:text-rose-400/90 pb-1 border-b border-rose-200/60 dark:border-rose-900/40">
                {isRTL ? 'البيانات الأساسية والضريبة' : 'Core details & tax'}
              </h4>
              <div className="flex flex-col flex-1 min-h-0 space-y-5">
              {editingProduct ? (
                <div>
                  <label className={labelClass}>{isRTL ? 'رقم الصنف' : 'Product #'}</label>
                  <input
                    type="text"
                    readOnly
                    value={String(editingProduct.productId)}
                    className={`${inputClass} bg-gray-100 dark:bg-slate-800 cursor-not-allowed`}
                  />
                </div>
              ) : null}
              <div>
                <label className={labelClass}>{isRTL ? 'كود الصنف' : 'Item code'}</label>
                <input
                  type="text"
                  value={formData.proCode ?? ''}
                  onChange={(e) => setFormData((p) => ({ ...p, proCode: e.target.value }))}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'اسم الصنف' : 'Item name'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.productName}
                  onChange={(e) => setFormData((p) => ({ ...p, productName: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{isRTL ? 'الاسم الأجنبي' : 'Foreign name'}</label>
                <input
                  type="text"
                  value={formData.productNameScientific}
                  onChange={(e) => setFormData((p) => ({ ...p, productNameScientific: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{isRTL ? 'الباركود' : 'Barcode'}</label>
                <input
                  type="text"
                  value={formData.barcode}
                  onChange={(e) => setFormData((p) => ({ ...p, barcode: e.target.value }))}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                <input
                  type="checkbox"
                  id="isBundled"
                  checked={formData.isBundled ?? false}
                  onChange={(e) => setFormData((p) => ({ ...p, isBundled: e.target.checked }))}
                  className="w-5 h-5 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                />
                <label htmlFor="isBundled" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                  {isRTL ? 'صنف تجميعي' : 'Bundle item'}
                </label>
              </div>
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                <input
                  type="checkbox"
                  id="isTax"
                  checked={formData.isTax}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      isTax: e.target.checked,
                      taxTypeId: e.target.checked ? p.taxTypeId : 0,
                    }))
                  }
                  className="w-5 h-5 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                />
                <label htmlFor="isTax" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                  {isRTL ? 'خاضع للضريبة' : 'Taxable'}
                </label>
              </div>
              <div>
                <label className={labelClass}>
                  {isRTL ? 'نوع الضريبة' : 'Tax type'}
                </label>
                {policyLookupsLoading ? (
                  <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-800">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  </div>
                ) : (
                  <select
                    disabled={!formData.isTax}
                    value={formData.taxTypeId || 0}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, taxTypeId: Number(e.target.value) }))
                    }
                    className={`${selectClass} disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <option value="0">{isRTL ? '— اختر —' : '— Select —'}</option>
                    {taxSetups.map((t) => {
                      const typeAr =
                        t.taxType === 'Sales'
                          ? 'مخرجات'
                          : t.taxType === 'Purchases'
                            ? 'مدخلات'
                            : t.taxType;
                      const typeEn = t.taxType === 'Sales' ? 'output' : t.taxType === 'Purchases' ? 'input' : t.taxType;
                      const typeLabel = isRTL ? typeAr : typeEn;
                      return (
                        <option key={t.taxSetupId} value={t.taxSetupId}>
                          {isRTL
                            ? `(${t.taxRate}%) ${t.taxCode} — ${typeLabel}`
                            : `(${t.taxRate}%) ${t.taxCode} — ${typeLabel}`}
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                <input
                  type="checkbox"
                  id="priceTaxInclusive"
                  checked={formData.priceTaxInclusive ?? true}
                  onChange={(e) => setFormData((p) => ({ ...p, priceTaxInclusive: e.target.checked }))}
                  disabled={!formData.isTax}
                  className="w-5 h-5 rounded border-gray-300 text-rose-600 focus:ring-rose-500 disabled:opacity-40"
                />
                <label htmlFor="priceTaxInclusive" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                  {isRTL ? 'السعر شامل الضريبة' : 'Price includes tax'}
                </label>
              </div>
              </div>
            </div>

            {/* وسط: تصنيف وتشغيل — بدون علامة تجارية ولا نوع صنف في الواجهة */}
            <div className={panelClass}>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-600/90 dark:text-rose-400/90 pb-1 border-b border-rose-200/60 dark:border-rose-900/40">
                {isRTL ? 'التصنيف والتشغيل' : 'Classification & operations'}
              </h4>
              <div className="flex flex-col flex-1 min-h-0 space-y-5">
              <div>
                <label className={labelClass}>
                  {isRTL ? 'المجموعة المخزنية' : 'Storage group'} <span className="text-red-500">*</span>
                </label>
                {loadingLookups ? (
                  <div className="flex items-center gap-2 px-4 py-2 border rounded-lg bg-gray-50 dark:bg-slate-800">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                ) : (
                  <select
                    required
                    value={formData.groupId}
                    onChange={(e) => setFormData((p) => ({ ...p, groupId: Number(e.target.value) }))}
                    className={selectClass}
                  >
                    <option value="0">{isRTL ? 'اختر المجموعة' : 'Select group'}</option>
                    {groups.map((g) => (
                      <option key={g.groupId} value={g.groupId}>
                        {g.groupName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className={labelClass}>{isRTL ? 'سياسة التعامل مع الصنف' : 'Item handling policy'}</label>
                {policyLookupsLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin m-2" />
                ) : (
                  <select
                    value={formData.accountingPolicyId || 0}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, accountingPolicyId: Number(e.target.value) }))
                    }
                    className={selectClass}
                  >
                    <option value="0">{isRTL ? '—' : '—'}</option>
                    {accountingPolicies.map((pol) => (
                      <option key={pol.policyId} value={pol.policyId}>
                        {pol.policyCode} — {pol.policyName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className={labelClass}>{isRTL ? 'موقع الصنف' : 'Item location'}</label>
                <input
                  type="text"
                  value={formData.shelfsName}
                  onChange={(e) => setFormData((p) => ({ ...p, shelfsName: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{isRTL ? 'إعادة طلب الصنف' : 'Reorder level'}</label>
                <input
                  type="number"
                  min={0}
                  value={formData.minQty}
                  onChange={(e) => setFormData((p) => ({ ...p, minQty: Number(e.target.value) || 0 }))}
                  className={inputClass}
                />
              </div>
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-between' : 'justify-between'} flex-wrap`}>
                <span className="text-sm font-medium text-gray-800 dark:text-slate-100">
                  {isRTL ? 'تفعيل الصنف' : 'Active'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.status}
                  onClick={() => setFormData((p) => ({ ...p, status: !p.status }))}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    formData.status ? 'bg-amber-400' : 'bg-gray-300 dark:bg-slate-600'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                      formData.status ? (isRTL ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                <input
                  type="checkbox"
                  id="useBatches"
                  checked={formData.useBatches ?? false}
                  onChange={(e) => setFormData((p) => ({ ...p, useBatches: e.target.checked }))}
                  className="w-5 h-5 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                />
                <label htmlFor="useBatches" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                  {isRTL ? 'نظام تشغيلات' : 'Batch system'}
                </label>
              </div>
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                <input
                  type="checkbox"
                  id="hasExpiry"
                  checked={formData.hasExpiry}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      hasExpiry: e.target.checked,
                      warningExpiry: e.target.checked
                        ? p.warningExpiry >= 1 && p.warningExpiry <= 9999
                          ? p.warningExpiry
                          : 30
                        : 9999,
                    }))
                  }
                  className="w-5 h-5 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                />
                <label htmlFor="hasExpiry" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                  {isRTL ? 'يملك تاريخ انتهاء' : 'Has expiry date'}
                </label>
              </div>
              {formData.hasExpiry && (
                <div>
                  <label className={labelClass} htmlFor="warningExpiry">
                    {isRTL ? 'تنبيه قبل (يوم)' : 'Alert before (days)'}
                  </label>
                  <input
                    id="warningExpiry"
                    type="number"
                    min={1}
                    max={9999}
                    step={1}
                    value={formData.warningExpiry}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        warningExpiry: Math.min(
                          9999,
                          Math.max(1, Math.floor(Number(e.target.value) || 1))
                        ),
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              )}
              </div>
            </div>

            {/* يسار: تسعير وتكلفة فقط — أربعة حقول كالديسك توب */}
            <div className={panelClass}>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-600/90 dark:text-rose-400/90 pb-1 border-b border-rose-200/60 dark:border-rose-900/40">
                {isRTL ? 'التسعير والتكلفة' : 'Pricing & cost'}
              </h4>
              <div className="flex flex-col flex-1 min-h-0 space-y-5">
              <div>
                <label className={labelClass}>{isRTL ? 'سعر البيع الافتراضي' : 'Default selling price'}</label>
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={formData.defaultSalesPrice ?? 0.01}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      defaultSalesPrice: Math.max(0.01, Number(e.target.value) || 0.01),
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{isRTL ? 'أقل سعر بيع' : 'Minimum selling price'}</label>
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={formData.minSalesPrice ?? 0.01}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      minSalesPrice: Math.max(0.01, Number(e.target.value) || 0.01),
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{isRTL ? 'التكلفة الحالية' : 'Current cost'}</label>
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={formData.currentCost ?? 0.01}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      currentCost: Math.max(0.01, Number(e.target.value) || 0.01),
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{isRTL ? 'الخصم المسموح' : 'Allowed discount %'}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={formData.maxDiscount}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setFormData((p) => ({
                      ...p,
                      maxDiscount: Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0,
                    }));
                  }}
                  className={inputClass}
                />
              </div>
              <div className="hidden lg:block flex-1 min-h-[3rem]" aria-hidden />
              </div>
            </div>
          </div>

          {formData.isBundled && (
            <div
              className="rounded-2xl border border-gray-200/90 dark:border-slate-600/80 bg-white/90 dark:bg-slate-900/40 shadow-sm ring-1 ring-black/[0.03] dark:ring-white/[0.04] p-5 sm:p-6"
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              <h4 className={`${sectionTitleClass} border-b border-gray-200 dark:border-slate-600 pb-2 mb-3`}>
                {isRTL ? 'مكوّنات الصنف المجمع' : 'Bundle components'}
              </h4>
              <div className="flex items-center justify-end gap-2 mb-2">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      components: [...(p.components ?? []), emptyComponent()],
                    }))
                  }
                  className="inline-flex items-center gap-1 text-sm text-rose-600 dark:text-rose-400"
                >
                  <Plus className="w-4 h-4" />
                  {isRTL ? 'صف' : 'Row'}
                </button>
              </div>
              <div className="overflow-x-auto text-xs">
                <table className="w-full border border-gray-200 dark:border-slate-600 rounded-lg">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-slate-800">
                      <th className="p-2">{isRTL ? 'صنف فرعي' : 'Child ID'}</th>
                      <th className="p-2">{isRTL ? 'كمية' : 'Qty'}</th>
                      <th className="p-2">{isRTL ? 'وحدة' : 'Unit'}</th>
                      <th className="p-2 w-8" />
                    </tr>
                  </thead>
                  <tbody>
                    {(formData.components ?? []).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-3 text-gray-500 text-center">
                          {isRTL ? 'لا صفوف' : 'No rows'}
                        </td>
                      </tr>
                    ) : (
                      (formData.components ?? []).map((row, idx) => (
                        <tr key={idx}>
                          <td className="p-1">
                            <input
                              type="number"
                              className={`${inputClass} py-1`}
                              value={row.childProductId || ''}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setFormData((p) => {
                                  const c = [...(p.components ?? [])];
                                  c[idx] = { ...c[idx], childProductId: v };
                                  return { ...p, components: c };
                                });
                              }}
                            />
                          </td>
                          <td className="p-1">
                            <input
                              type="number"
                              min={0}
                              step="0.0001"
                              className={`${inputClass} py-1`}
                              value={row.quantity}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setFormData((p) => {
                                  const c = [...(p.components ?? [])];
                                  c[idx] = { ...c[idx], quantity: v };
                                  return { ...p, components: c };
                                });
                              }}
                            />
                          </td>
                          <td className="p-1">
                            <input
                              type="number"
                              className={`${inputClass} py-1`}
                              value={row.unitId || ''}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setFormData((p) => {
                                  const c = [...(p.components ?? [])];
                                  c[idx] = { ...c[idx], unitId: v };
                                  return { ...p, components: c };
                                });
                              }}
                            />
                          </td>
                          <td className="p-1">
                            <button
                              type="button"
                              className="p-1 text-red-600"
                              onClick={() =>
                                setFormData((p) => ({
                                  ...p,
                                  components: (p.components ?? []).filter((_, i) => i !== idx),
                                }))
                              }
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* تبويبات سفلية: وحدات | بدائل | صور — كالديسك توب */}
          <div className="space-y-3">
            <h4 className={`${sectionTitleClass} text-base sm:text-lg`}>
              {isRTL ? 'الوحدات والبدائل والصور' : 'Units, alternatives & images'}
            </h4>
            <div
              className="flex gap-1.5 p-1.5 rounded-2xl bg-gray-100/90 dark:bg-slate-800/80 border border-gray-200/80 dark:border-slate-700/80 overflow-x-auto"
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              {subTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-sm font-semibold whitespace-nowrap rounded-xl transition-all ${
                    activeTab === tab.id
                      ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm ring-1 ring-rose-200/80 dark:ring-rose-900/50'
                      : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-900/40'
                  }`}
                >
                  {isRTL ? tab.ar : tab.en}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'units' && (
            <div className={`${tabPanelClass} space-y-5`}>
              {/* شريط الإدراج — مثل الديسك توب */}
              <div
                className={`flex flex-col sm:flex-row flex-wrap gap-3 sm:items-end ${isRTL ? 'sm:flex-row-reverse' : ''}`}
                dir={isRTL ? 'rtl' : 'ltr'}
              >
                <div className="min-w-[200px] flex-1 flex flex-col gap-1.5">
                  <label className={`${labelClass} mb-0`}>
                    {isRTL ? 'الوحدة الصغرى / اختر الوحدة' : 'Unit (from list)'}
                  </label>
                  {loadingLookups ? (
                    <div className="flex items-center gap-2 px-4 py-2.5 border rounded-lg bg-gray-50 dark:bg-slate-800">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                  ) : (
                    <select
                      value={unitPickId || ''}
                      onChange={(e) => {
                        setUnitPickId(Number(e.target.value) || 0);
                        setUnitsInlineError(null);
                      }}
                      className={`${selectClass} w-full min-h-[42px]`}
                    >
                      <option value="">{isRTL ? '— اختر —' : '— Select —'}</option>
                      {units.map((u) => (
                        <option key={u.unitId} value={u.unitId}>
                          {u.unitName} ({u.unitId})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="w-full sm:w-44 flex flex-col gap-1.5">
                  <label className={`${labelClass} mb-0`}>
                    {isRTL ? 'معامل التحويل (عدد القطع بالوحدة الأكبر)' : 'Conversion factor'}
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="number"
                      min={0.0001}
                      step="any"
                      value={unitConversionDraft}
                      onChange={(e) =>
                        setUnitConversionDraft(Math.max(0.0001, Number(e.target.value) || 1))
                      }
                      className={`${inputClass} flex-1 min-h-[42px]`}
                    />
                    <button
                      type="button"
                      onClick={insertDraftUnit}
                      className="shrink-0 h-[42px] w-10 rounded-lg border border-rose-300 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300 font-bold"
                      title={isRTL ? 'إدراج' : 'Insert'}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button type="button" onClick={insertDraftUnit} className={`${button.primary} min-h-[42px] px-6`}>
                  {isRTL ? 'إدراج الوحدة' : 'Insert unit'}
                </button>
              </div>

              {unitsInlineError && (
                <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
                  {unitsInlineError}
                </div>
              )}

              <div className="overflow-x-auto border border-gray-200 dark:border-slate-600 rounded-lg" dir={isRTL ? 'rtl' : 'ltr'}>
                <table className="w-full text-sm min-w-[640px]">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-slate-800">
                      <th className="p-2 font-semibold text-gray-700 dark:text-slate-200">
                        {isRTL ? 'كود الوحدة' : 'Unit ID'}
                      </th>
                      <th className="p-2 font-semibold text-gray-700 dark:text-slate-200">
                        {isRTL ? 'اسم الوحدة' : 'Unit name'}
                      </th>
                      <th className="p-2 font-semibold text-gray-700 dark:text-slate-200">
                        {isRTL ? 'معامل التحويل' : 'Factor'}
                      </th>
                      <th className="p-2 font-semibold text-gray-700 dark:text-slate-200">
                        {isRTL ? 'باركود الوحدة' : 'Barcode'}
                      </th>
                      <th className="p-2 font-semibold text-center w-24">{isRTL ? 'أساسية' : 'Base'}</th>
                      <th className="p-2 font-semibold text-center w-24">{isRTL ? 'شراء' : 'Buy'}</th>
                      <th className="p-2 font-semibold text-center w-24">{isRTL ? 'بيع' : 'Sale'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(formData.units ?? []).length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-gray-500 dark:text-slate-400">
                          {isRTL
                            ? 'لا وحدات — اختر وحدة واضغط «إدراج الوحدة» لإضافتها إلى المصفوفة المرسلة للـ API'
                            : 'No units — pick a unit and click Insert to build the `units` array'}
                        </td>
                      </tr>
                    ) : (
                      (formData.units ?? []).map((row, idx) => (
                        <tr
                          key={`${row.unitId}-${idx}`}
                          onClick={() => setSelectedUnitRow(idx)}
                          className={`border-t border-gray-200 dark:border-slate-600 cursor-pointer transition-colors ${
                            selectedUnitRow === idx
                              ? 'bg-rose-50 dark:bg-rose-950/40'
                              : 'hover:bg-gray-50 dark:hover:bg-slate-800/80'
                          }`}
                        >
                          <td className="p-2 font-mono text-gray-800 dark:text-slate-200">{row.unitId}</td>
                          <td className="p-2 text-gray-800 dark:text-slate-200">{row.unitName}</td>
                          <td className="p-2 w-28">
                            <input
                              type="number"
                              min={0.0001}
                              step="any"
                              className={`${inputClass} py-1 text-sm`}
                              value={row.conversionFactor}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) =>
                                updateUnitRow(idx, {
                                  conversionFactor: Math.max(0.0001, Number(e.target.value) || 1),
                                })
                              }
                            />
                          </td>
                          <td className="p-2 min-w-[120px]">
                            <input
                              type="text"
                              className={`${inputClass} py-1 text-sm font-mono`}
                              value={row.barcode ?? ''}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => updateUnitRow(idx, { barcode: e.target.value })}
                              placeholder={isRTL ? 'باركود' : 'Barcode'}
                            />
                          </td>
                          <td className="p-2 text-center">
                            <input
                              type="checkbox"
                              checked={row.isBaseUnit}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => setUnitCheckbox(idx, 'isBaseUnit', e.target.checked)}
                              className="w-5 h-5 rounded border-gray-300 text-rose-600"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <input
                              type="checkbox"
                              checked={row.isPurchasingUnit}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) =>
                                setUnitCheckbox(idx, 'isPurchasingUnit', e.target.checked)
                              }
                              className="w-5 h-5 rounded border-gray-300 text-rose-600"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <input
                              type="checkbox"
                              checked={row.isSalesUnit}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => setUnitCheckbox(idx, 'isSalesUnit', e.target.checked)}
                              className="w-5 h-5 rounded border-gray-300 text-rose-600"
                            />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className={`flex flex-col sm:flex-row gap-3 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
                <button type="button" onClick={removeSelectedUnit} className={`flex-1 ${button.secondary}`}>
                  {isRTL ? 'إزالة الوحدة' : 'Remove unit'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'alternatives' && (
            <div className={`${tabPanelClass} space-y-4`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  {isRTL
                    ? 'عند إنشاء صنف جديد: يُحفظ الصنف أولاً ثم تُربط البدائل تلقائياً (ProductAlternatives). عند التعديل تُرسل البدائل مع حفظ الصنف.'
                    : 'New product: saved first, then alternatives via POST /ProductAlternatives. Edit: alternatives are included in the product PUT.'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      alternatives: [...(p.alternatives ?? []), emptyAlternative()],
                    }))
                  }
                  className="inline-flex items-center gap-1 text-sm text-rose-600 dark:text-rose-400"
                >
                  <Plus className="w-4 h-4" />
                  {isRTL ? 'إضافة' : 'Add'}
                </button>
              </div>
              <div className="overflow-x-auto border border-gray-200 dark:border-slate-600 rounded-lg">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-slate-800">
                      <th className="p-2 text-start">{isRTL ? 'الصنف البديل' : 'Alternative item'}</th>
                      <th className="p-2 text-start">{isRTL ? 'نوع البديل' : 'Type'}</th>
                      <th className="p-2 text-start">{isRTL ? 'الأولوية' : 'Priority'}</th>
                      <th className="p-2 text-start">{isRTL ? 'مفعل' : 'Active'}</th>
                      <th className="p-2 text-start">{isRTL ? 'ملاحظات' : 'Notes'}</th>
                      <th className="p-2 w-10" />
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      className="border-t border-dashed border-gray-300 dark:border-slate-500 bg-gray-50/80 dark:bg-slate-800/40 cursor-pointer hover:bg-rose-50/60 dark:hover:bg-rose-950/20"
                      onClick={() =>
                        setFormData((p) => ({
                          ...p,
                          alternatives: [...(p.alternatives ?? []), emptyAlternative()],
                        }))
                      }
                    >
                      <td colSpan={6} className="p-3 text-center text-gray-500 dark:text-slate-400 text-sm">
                        {isRTL ? 'انقر هنا لإضافة صف جديد' : 'Click here to add a new row'}
                      </td>
                    </tr>
                    {(formData.alternatives ?? []).length === 0 ? null : (
                      (formData.alternatives ?? []).map((row, idx) => (
                        <tr key={idx} className="border-t border-gray-200 dark:border-slate-600">
                          <td className="p-2 min-w-[220px]">
                            <div
                              className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}
                            >
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAltPickerRow(idx);
                                  setAltSearchQuery('');
                                }}
                                className="shrink-0 p-2 rounded-lg border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-800 text-rose-600"
                                title={isRTL ? 'بحث واختيار صنف' : 'Search product'}
                              >
                                <Search className="w-4 h-4" />
                              </button>
                              <div className="min-w-0 flex-1 text-sm">
                                {row.alternativeProductId > 0 ? (
                                  <>
                                    <div className="font-medium text-gray-900 dark:text-slate-100 truncate">
                                      {row.alternativeProductName || `#${row.alternativeProductId}`}
                                    </div>
                                    <div className="text-xs text-gray-500 font-mono">
                                      #{row.alternativeProductId}
                                    </div>
                                  </>
                                ) : (
                                  <span className="text-gray-400">
                                    {isRTL ? 'اضغط العدسة لاختيار صنف' : 'Use search to pick a product'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-2 min-w-[140px]">
                            <select
                              className={`${selectClass} py-1.5 text-sm w-full max-w-[200px]`}
                              value={row.alternativeType}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setFormData((p) => {
                                  const a = [...(p.alternatives ?? [])];
                                  a[idx] = { ...a[idx], alternativeType: v };
                                  return { ...p, alternatives: a };
                                });
                              }}
                            >
                              {PRODUCT_ALTERNATIVE_TYPE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {isRTL ? opt.ar : opt.en}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-2">
                            <input
                              type="number"
                              min={0}
                              className={`${inputClass} py-1 text-sm w-20`}
                              value={row.priority}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setFormData((p) => {
                                  const a = [...(p.alternatives ?? [])];
                                  a[idx] = { ...a[idx], priority: v };
                                  return { ...p, alternatives: a };
                                });
                              }}
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="checkbox"
                              checked={row.isActive}
                              onChange={(e) => {
                                setFormData((p) => {
                                  const a = [...(p.alternatives ?? [])];
                                  a[idx] = { ...a[idx], isActive: e.target.checked };
                                  return { ...p, alternatives: a };
                                });
                              }}
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              className={`${inputClass} py-1 text-sm`}
                              value={row.notes ?? ''}
                              onChange={(e) => {
                                setFormData((p) => {
                                  const a = [...(p.alternatives ?? [])];
                                  a[idx] = { ...a[idx], notes: e.target.value };
                                  return { ...p, alternatives: a };
                                });
                              }}
                            />
                          </td>
                          <td className="p-2">
                            <button
                              type="button"
                              className="text-red-600"
                              onClick={() =>
                                setFormData((p) => ({
                                  ...p,
                                  alternatives: (p.alternatives ?? []).filter((_, i) => i !== idx),
                                }))
                              }
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'images' && (
            <div className={`${tabPanelClass} space-y-5`} dir={isRTL ? 'rtl' : 'ltr'}>
              <h4 className={sectionTitleClass}>{isRTL ? 'صور الصنف' : 'Product images'}</h4>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                {isRTL
                  ? 'تُرفع كل صورة عبر POST /Products/upload-image (multipart، الحقل file) ثم يُحفظ المسار في مصفوفة images عند حفظ الصنف.'
                  : 'Each file is uploaded via POST /Products/upload-image (multipart, field `file`); paths are stored in the `images` array when you save the product.'}
              </p>
              {imagesUploadError && (
                <div className={`text-sm rounded-lg px-3 py-2 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-900`}>
                  {imagesUploadError}
                </div>
              )}
              <div
                className={`flex flex-col sm:flex-row flex-wrap gap-2 ${isRTL ? 'sm:flex-row-reverse' : ''}`}
              >
                <button
                  type="button"
                  disabled={imagesUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {imagesUploading ? (
                    <Loader2 className="w-5 h-5 shrink-0 animate-spin text-rose-600" />
                  ) : (
                    <ImagePlus className="w-5 h-5 shrink-0 text-rose-600" />
                  )}
                  {imagesUploading
                    ? isRTL
                      ? 'جاري الرفع…'
                      : 'Uploading…'
                    : isRTL
                      ? 'إضافة صورة'
                      : 'Add image(s)'}
                </button>
                <button
                  type="button"
                  disabled={
                    imagesUploading ||
                    selectedImageIndex === null ||
                    (formData.images?.length ?? 0) === 0
                  }
                  onClick={() => {
                    if (selectedImageIndex === null) return;
                    handleSetMainImage(selectedImageIndex);
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-amber-100 dark:hover:bg-amber-950/60`}
                >
                  <Star className="w-5 h-5 shrink-0" />
                  {isRTL ? 'تعيين كرئيسية' : 'Set as primary'}
                </button>
                <button
                  type="button"
                  disabled={imagesUploading || selectedImageIndex === null}
                  onClick={() => {
                    if (selectedImageIndex === null) return;
                    handleImageRemove(selectedImageIndex);
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-200 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-red-100 dark:hover:bg-red-950/50`}
                >
                  <Trash className="w-5 h-5 shrink-0" />
                  {isRTL ? 'حذف الصورة' : 'Delete image'}
                </button>
              </div>
              <div
                className={`min-h-[120px] rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50/80 dark:bg-slate-900/40 p-4`}
              >
                <div
                  className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 ${isRTL ? 'place-items-start' : ''}`}
                >
                  {(formData.images ?? []).map((img, index) => (
                    <button
                      key={`${img.sortOrder}-${index}`}
                      type="button"
                      onClick={() =>
                        setSelectedImageIndex((s) => (s === index ? null : index))
                      }
                      className={`relative w-full aspect-square rounded-lg overflow-hidden border-2 text-left transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                        selectedImageIndex === index
                          ? 'border-rose-500 ring-2 ring-rose-400 shadow-md'
                          : 'border-gray-300 dark:border-slate-600 hover:border-rose-300'
                      }`}
                    >
                      <img
                        src={resolveProductImageDisplayUrl(img.imagePath)}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      {img.isMainImage && (
                        <span
                          className={`absolute top-1 px-2 py-0.5 text-xs font-medium bg-amber-500 text-white rounded ${
                            isRTL ? 'right-1 left-auto' : 'left-1'
                          }`}
                        >
                          {isRTL ? 'رئيسية' : 'Main'}
                        </span>
                      )}
                    </button>
                  ))}
                  <label
                    htmlFor="productImage"
                    className={`flex flex-col items-center justify-center gap-2 w-full aspect-square border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 ${
                      imagesUploading
                        ? 'opacity-50 cursor-not-allowed pointer-events-none'
                        : 'hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer'
                    }`}
                  >
                    {imagesUploading ? (
                      <Loader2 className="w-10 h-10 text-gray-400 animate-spin" />
                    ) : (
                      <Upload className="w-10 h-10 text-gray-400" />
                    )}
                    <span className="text-sm text-gray-500 text-center px-1">
                      {imagesUploading
                        ? isRTL
                          ? 'جاري الرفع…'
                          : 'Uploading…'
                        : isRTL
                          ? 'إضافة (متعدد)'
                          : 'Add (multi)'}
                    </span>
                  </label>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                disabled={imagesUploading}
                onChange={handleImageUpload}
                className="hidden"
                id="productImage"
              />
            </div>
          )}
          </div>

          <div
            className={`shrink-0 border-t border-gray-200/90 dark:border-slate-700/90 bg-gradient-to-b from-gray-50/95 to-gray-100/90 dark:from-slate-900/95 dark:to-slate-950/90 px-5 sm:px-8 py-4 sm:py-5 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.12)] dark:shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.4)]`}
          >
            {error && (
              <div className={`${errorAlert} mb-4`}>{error}</div>
            )}
            <div className={`flex flex-col-reverse sm:flex-row gap-3 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className={`sm:flex-1 ${button.secondary}`}
              >
                {isRTL ? 'إلغاء' : 'Cancel'}
              </button>
              <button type="submit" disabled={saving} className={`sm:flex-[1.15] ${button.primary}`}>
                {saving && (
                  <Loader2
                    className={`w-4 h-4 animate-spin shrink-0 ${isRTL ? 'ml-2' : 'mr-2'}`}
                  />
                )}
                {editingProduct ? (isRTL ? 'حفظ التعديلات' : 'Save changes') : isRTL ? 'حفظ الصنف' : 'Save product'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {altPickerRow !== null && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50"
          role="presentation"
          onClick={() => {
            setAltPickerRow(null);
            setAltSearchQuery('');
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="alt-picker-title"
            dir={isRTL ? 'rtl' : 'ltr'}
            className={`bg-white dark:bg-slate-900 rounded-xl shadow-xl max-w-3xl w-full max-h-[88vh] flex flex-col border border-gray-200 dark:border-slate-600 ${isRTL ? 'text-right' : 'text-left'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between gap-2">
              <h4 id="alt-picker-title" className="font-semibold text-gray-900 dark:text-slate-100">
                {isRTL ? 'اختيار صنف بديل' : 'Pick alternative product'}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setAltPickerRow(null);
                  setAltSearchQuery('');
                }}
                className={`${button.icon} text-gray-600 dark:text-slate-300`}
                aria-label={isRTL ? 'إغلاق' : 'Close'}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className={`p-4 flex flex-wrap gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="text"
                className={`${inputClass} flex-1 min-w-[160px]`}
                value={altSearchQuery}
                onChange={(e) => setAltSearchQuery(e.target.value)}
                placeholder={
                  isRTL ? 'بحث بالاسم، الكود، الباركود...' : 'Search by name, code, barcode...'
                }
              />
              <button
                type="button"
                className={button.secondary}
                onClick={() => setAltSearchQuery('')}
              >
                {isRTL ? 'مسح البحث' : 'Clear'}
              </button>
            </div>
            <div className="flex-1 overflow-auto px-4 pb-2 min-h-[200px]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100 dark:bg-slate-800 sticky top-0">
                    <th className="p-2 text-start">{isRTL ? 'الكود' : 'Code'}</th>
                    <th className="p-2 text-start">{isRTL ? 'الاسم' : 'Name'}</th>
                    <th className="p-2 text-start">{isRTL ? 'الباركود الأساسي' : 'Primary barcode'}</th>
                    <th className="p-2 text-start">{isRTL ? 'باركود الوحدات' : 'Unit barcodes'}</th>
                  </tr>
                </thead>
                <tbody>
                  {altLookupFiltered.map((r) => (
                    <tr
                      key={r.productId}
                      className="border-t border-gray-200 dark:border-slate-600 cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      onClick={() => {
                        const pickIdx = altPickerRow;
                        if (pickIdx === null) return;
                        setFormData((p) => {
                          const a = [...(p.alternatives ?? [])];
                          a[pickIdx] = {
                            ...a[pickIdx],
                            alternativeProductId: r.productId,
                            alternativeProductName: r.productName,
                          };
                          return { ...p, alternatives: a };
                        });
                        setAltPickerRow(null);
                        setAltSearchQuery('');
                      }}
                    >
                      <td className="p-2 font-mono text-xs">{r.code || '—'}</td>
                      <td className="p-2 font-medium">{r.productName}</td>
                      <td className="p-2 font-mono text-xs">{r.primaryBarcode || '—'}</td>
                      <td className="p-2 font-mono text-xs break-all">{r.unitBarcodes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {altLookupFiltered.length === 0 && (
                <p className="text-center text-gray-500 dark:text-slate-400 py-10">
                  {isRTL ? 'لا نتائج' : 'No results'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
