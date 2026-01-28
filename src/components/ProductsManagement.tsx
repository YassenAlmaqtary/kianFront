import React, { useEffect, useState, useRef } from 'react';
import { Plus, Search, Edit, Trash2, Package, Loader2, X, Image as ImageIcon, Upload, Trash } from 'lucide-react';
import { 
  inventoryProductsApi, 
  InventoryProduct, 
  CreateInventoryProductData,
  unitsApi,
  Unit,
  productGroupsApi,
  ProductGroup,
  brandsApi,
  Brand
} from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';
import { useAuth } from '../contexts/AuthContext';

interface ProductsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function ProductsManagement({ language, isDarkMode, onClose }: ProductsManagementProps) {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // --- State ---
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [groups, setGroups] = useState<ProductGroup[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingLookups, setLoadingLookups] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<InventoryProduct | null>(null);
  const [productToDelete, setProductToDelete] = useState<InventoryProduct | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [productImage, setProductImage] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateInventoryProductData>({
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
    createdUserId: user?.id ? Number(user.id) : 0,
    productImage: undefined,
  });

  const isRTL = language === 'ar';

  // --- Effects ---
  useEffect(() => {
    if (showForm) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
    } else {
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
    }
    
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
    };
  }, [showForm]);

  useEffect(() => {
    // --- Loading Functions ---
    const load = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError(isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
        setLoading(false);
        setLoadingLookups(false);
        return;
      }

      setLoading(true);
      setLoadingLookups(true);
      setError(null);
      try {
        const [productsData, unitsData, groupsData, brandsData] = await Promise.all([
          inventoryProductsApi.getAll(),
          unitsApi.getAll(),
          productGroupsApi.getAll(),
          brandsApi.getAll()
        ]);
        setProducts(productsData);
        setUnits(unitsData);
        setGroups(groupsData);
        setBrands(brandsData);
      } catch (e: any) {
        console.error('Error loading data:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب البيانات من الخادم' : 'Failed to load data from server');
        
        if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
          errorMsg = isRTL 
            ? 'خطأ في المصادقة (401). التوكن منتهي الصلاحية أو غير صالح. يرجى تسجيل الدخول مرة أخرى.'
            : 'Authentication error (401). Token expired or invalid. Please login again.';
        }
        
        setError(errorMsg);
      } finally {
        setLoading(false);
        setLoadingLookups(false);
      }
    };

    load();
  }, [isRTL]);

  // --- Helpers ---
  const filtered = products.filter((p) => {
    const term = searchTerm.toLowerCase();
    return (
      p.productName.toLowerCase().includes(term) ||
      p.barcode.toLowerCase().includes(term) ||
      (p.groupName || '').toLowerCase().includes(term) ||
      (p.brandName || '').toLowerCase().includes(term)
    );
  });

  const getUnitName = (unitId: number): string => {
    const unit = units.find(u => u.unitId === unitId);
    return unit ? unit.unitName : (isRTL ? 'غير محدد' : 'Not specified');
  };

  const getGroupName = (groupId: number): string => {
    const group = groups.find(g => g.groupId === groupId);
    return group ? group.groupName : (isRTL ? 'غير محدد' : 'Not specified');
  };

  const getBrandName = (brandId: number): string => {
    const brand = brands.find(b => b.brandId === brandId);
    return brand ? brand.brandArName : (isRTL ? 'غير محدد' : 'Not specified');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProductImage(base64String);
        setFormData({ ...formData, productImage: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = () => {
    setProductImage(null);
    setFormData({ ...formData, productImage: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setProductImage(null);
    setFormData({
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
      createdUserId: user?.id ? Number(user.id) : 0,
      productImage: undefined,
    });
  };

  // --- Handlers ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productName?.trim()) {
      setError(isRTL ? 'يرجى إدخال اسم المنتج' : 'Please enter product name');
      return;
    }
    if (!formData.groupId || formData.groupId === 0) {
      setError(isRTL ? 'يرجى اختيار المجموعة المخزنية' : 'Please select inventory group');
      return;
    }
    if (!formData.brandId || formData.brandId === 0) {
      setError(isRTL ? 'يرجى اختيار العلامة التجارية' : 'Please select brand');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const cleanData: CreateInventoryProductData = {
        productName: formData.productName.trim(),
        barcode: formData.barcode.trim(),
        minQty: formData.minQty !== undefined ? Number(formData.minQty) : 0,
        maxDiscount: formData.maxDiscount !== undefined ? Number(formData.maxDiscount) : 0,
        isTax: formData.isTax || 'غير خاضع للضريبة',
        groupId: formData.groupId !== undefined ? Number(formData.groupId) : 0,
        mainUnitId: formData.mainUnitId !== undefined ? Number(formData.mainUnitId) : 0,
        saleUnitId: formData.saleUnitId !== undefined ? Number(formData.saleUnitId) : 0,
        buyUnitId: formData.buyUnitId !== undefined ? Number(formData.buyUnitId) : 0,
        hasExpiry: formData.hasExpiry !== undefined ? formData.hasExpiry : false,
        warningExpiry: formData.warningExpiry !== undefined ? Number(formData.warningExpiry) : 0,
        shelfsName: formData.shelfsName?.trim() || '',
        productNameScientific: formData.productNameScientific?.trim() || '',
        brandId: formData.brandId !== undefined ? Number(formData.brandId) : 0,
        status: formData.status !== undefined ? formData.status : true,
        typeId: formData.typeId !== undefined ? Number(formData.typeId) : 1,
        createdUserId: formData.createdUserId !== undefined ? Number(formData.createdUserId) : 0,
        productImage: formData.productImage,
      };

      console.log('📝 Submitting product data:', cleanData);

      if (editingProduct) {
        const updated = await inventoryProductsApi.update(editingProduct.productId, cleanData);
        setProducts((prev) => prev.map(p => p.productId === editingProduct.productId ? updated : p));
        setShowForm(false);
        setEditingProduct(null);
        resetForm();
        toast.updateSuccess(isRTL ? 'المنتج' : 'Product');
      } else {
        const created = await inventoryProductsApi.create(cleanData);
        setProducts((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'المنتج' : 'Product');
      }
    } catch (e: any) {
      console.error('❌ Error saving product:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات المنتج' : 'Failed to save product');
      
      if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL 
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      } else if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      }
      
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (product: InventoryProduct) => {
    setProductToDelete(product);
    setError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete || !productToDelete.productId) {
      setError(isRTL ? 'معرف المنتج غير موجود' : 'Product ID not found');
      setProductToDelete(null);
      return;
    }

    const productIdToDelete = productToDelete.productId;
    
    setDeleting(productIdToDelete);
    setError(null);
    
    try {
      await inventoryProductsApi.delete(productIdToDelete);
      setProducts((prev) => prev.filter(p => p.productId !== productIdToDelete));
      toast.deleteSuccess(isRTL ? 'المنتج' : 'Product');
      setProductToDelete(null);
    } catch (e: any) {
      console.error('Error deleting product:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف المنتج' : 'Failed to delete product');
      
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      }
      
      setError(errorMsg);
      setTimeout(() => {
        setProductToDelete(null);
      }, 2000);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <div 
        className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) {
            onClose();
          }
        }}
      >
        <div 
          className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Package className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'إدارة المنتجات' : 'Products Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إضافة وتعديل المنتجات المتاحة في نظام KAYAN ERP'
                    : 'Add and manage products available in KAYAN ERP system'}
                </p>
              </div>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500 w-5 h-5" />
                  <input
                    type="text"
                    placeholder={isRTL ? 'بحث باسم المنتج، الباركود...' : 'Search by product name, barcode...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">{isRTL ? 'إضافة جديد' : 'Add New'}</span>
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 px-4 py-3 text-sm flex items-center justify-between gap-4">
                <span>{error}</span>
                {error.includes('401') || error.includes('Unauthorized') || error.includes('المصادقة') ? (
                  <button
                    onClick={() => {
                      localStorage.removeItem('auth_token');
                      localStorage.removeItem('user');
                      window.location.reload();
                    }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors whitespace-nowrap"
                  >
                    {isRTL ? 'تسجيل الدخول مرة أخرى' : 'Login Again'}
                  </button>
                ) : null}
              </div>
            )}

            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
              {loading ? (
                <div className="flex items-center justify-center py-16 gap-3 text-gray-500">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm">{isRTL ? 'جاري تحميل المنتجات...' : 'Loading products...'}</span>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                    <Package className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
                    {isRTL ? 'لا توجد بيانات' : 'No data found'}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    {isRTL ? 'ابدأ بإضافة البيانات باستخدام زر "إضافة جديد"' : 'Start by adding data using the "Add New" button'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
                      <tr>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">#</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'اسم المنتج' : 'Product Name'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الباركود' : 'Barcode'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'المجموعة' : 'Group'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'العلامة التجارية' : 'Brand'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الحالة' : 'Status'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الإجراءات' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                      {filtered.map((p, idx) => (
                        <tr key={p.productId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              {p.productImage ? (
                                <img src={p.productImage} alt={p.productName} className="w-10 h-10 rounded-lg object-cover" />
                              ) : (
                                <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                                  <Package className="w-4 h-4" />
                                </div>
                              )}
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {p.productName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200 font-mono">
                            {p.barcode || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            {getGroupName(p.groupId)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            {getBrandName(p.brandId)}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                p.status
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                              }`}
                            >
                              {p.status ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'موقوف' : 'Inactive')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingProduct(p);
                                  setProductImage(p.productImage || null);
                                  setFormData({
                                    productName: p.productName,
                                    barcode: p.barcode,
                                    minQty: p.minQty || 0,
                                    maxDiscount: p.maxDiscount || 0,
                                    isTax: p.isTax || 'غير خاضع للضريبة',
                                    groupId: p.groupId,
                                    mainUnitId: p.mainUnitId,
                                    saleUnitId: p.saleUnitId,
                                    buyUnitId: p.buyUnitId,
                                    hasExpiry: p.hasExpiry,
                                    warningExpiry: p.warningExpiry || 0,
                                    shelfsName: p.shelfsName || '',
                                    productNameScientific: p.productNameScientific || '',
                                    brandId: p.brandId,
                                    status: p.status,
                                    typeId: p.typeId,
                                    createdUserId: p.createdUserId,
                                    productImage: p.productImage || undefined,
                                  });
                                  setShowForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'تعديل' : 'Edit'}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(p)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'حذف' : 'Delete'}
                                disabled={deleting === p.productId}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-slate-400">
              <span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {filtered.length}</span>
              <span>{isRTL ? 'آخر تحديث: الآن' : 'Last updated: Now'}</span>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-6 text-white">
              <h3 className="text-2xl font-bold">
                {editingProduct 
                  ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة المنتجات' : 'Products Management')
                  : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة المنتجات' : 'Products Management')
                }
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* البيانات الأساسية */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم المنتج' : 'Product Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.productName}
                    onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                    placeholder={isRTL ? 'مثال: حليب المراعي' : 'Example: Al Marai Milk'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الاسم العلمي' : 'Scientific Name'}
                  </label>
                  <input
                    type="text"
                    value={formData.productNameScientific}
                    onChange={(e) => setFormData({ ...formData, productNameScientific: e.target.value })}
                    placeholder={isRTL ? 'الاسم العلمي للمنتج' : 'Product scientific name'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الباركود' : 'Barcode'}
                  </label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder={isRTL ? 'باركود المنتج' : 'Product barcode'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent font-mono"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'موقع الصنف' : 'Item Location'}
                  </label>
                  <input
                    type="text"
                    value={formData.shelfsName}
                    onChange={(e) => setFormData({ ...formData, shelfsName: e.target.value })}
                    placeholder={isRTL ? 'مثال: stand A' : 'Example: stand A'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* إعدادات الوحدات */}
              <div className="border-t pt-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {isRTL ? 'إعدادات الوحدات' : 'Unit Settings'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الوحدة الكبرى' : 'Main Unit'} <span className="text-red-500">*</span>
                    </label>
                    {loadingLookups ? (
                      <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        <span className="text-sm text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                      </div>
                    ) : (
                      <select
                        required
                        value={formData.mainUnitId}
                        onChange={(e) => setFormData({ ...formData, mainUnitId: Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      >
                        <option value="0">{isRTL ? 'اختر الوحدة الكبرى' : 'Select Main Unit'}</option>
                        {units.map((unit) => (
                          <option key={unit.unitId} value={unit.unitId}>
                            {unit.unitName}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'وحدة الشراء' : 'Purchase Unit'} <span className="text-red-500">*</span>
                    </label>
                    {loadingLookups ? (
                      <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        <span className="text-sm text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                      </div>
                    ) : (
                      <select
                        required
                        value={formData.buyUnitId}
                        onChange={(e) => setFormData({ ...formData, buyUnitId: Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      >
                        <option value="0">{isRTL ? 'اختر وحدة الشراء' : 'Select Purchase Unit'}</option>
                        {units.map((unit) => (
                          <option key={unit.unitId} value={unit.unitId}>
                            {unit.unitName}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'وحدة البيع' : 'Sale Unit'} <span className="text-red-500">*</span>
                    </label>
                    {loadingLookups ? (
                      <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        <span className="text-sm text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                      </div>
                    ) : (
                      <select
                        required
                        value={formData.saleUnitId}
                        onChange={(e) => setFormData({ ...formData, saleUnitId: Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      >
                        <option value="0">{isRTL ? 'اختر وحدة البيع' : 'Select Sale Unit'}</option>
                        {units.map((unit) => (
                          <option key={unit.unitId} value={unit.unitId}>
                            {unit.unitName}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'حد الطلب' : 'Reorder Level'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.minQty}
                      onChange={(e) => setFormData({ ...formData, minQty: Number(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الخصم المسموح' : 'Allowed Discount (%)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: Number(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* تصنيف الصنف */}
              <div className="border-t pt-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {isRTL ? 'تصنيف الصنف' : 'Item Classification'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'المجموعة المخزنية' : 'Inventory Group'} <span className="text-red-500">*</span>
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
                        onChange={(e) => setFormData({ ...formData, groupId: Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      >
                        <option value="0">{isRTL ? 'اختر المجموعة المخزنية' : 'Select Inventory Group'}</option>
                        {groups.map((group) => (
                          <option key={group.groupId} value={group.groupId}>
                            {group.groupName}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'العلامة التجارية' : 'Brand'} <span className="text-red-500">*</span>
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
                        onChange={(e) => setFormData({ ...formData, brandId: Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      >
                        <option value="0">{isRTL ? 'اختر العلامة التجارية' : 'Select Brand'}</option>
                        {brands.map((brand) => (
                          <option key={brand.brandId} value={brand.brandId}>
                            {brand.brandArName}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'نوع الصنف' : 'Item Type'}
                    </label>
                    <select
                      value={formData.typeId}
                      onChange={(e) => setFormData({ ...formData, typeId: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    >
                      <option value="1">{isRTL ? 'عادي' : 'Normal'}</option>
                      <option value="2">{isRTL ? 'خدمة' : 'Service'}</option>
                      <option value="3">{isRTL ? 'مجمّع' : 'Composite'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الضريبة' : 'Tax'}
                    </label>
                    <select
                      value={formData.isTax}
                      onChange={(e) => setFormData({ ...formData, isTax: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    >
                      <option value="غير خاضع للضريبة">{isRTL ? 'غير خاضع للضريبة' : 'Not Taxable'}</option>
                      <option value="خاضع للضريبة">{isRTL ? 'خاضع للضريبة' : 'Taxable'}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* إعدادات الصلاحية */}
              <div className="border-t pt-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {isRTL ? 'إعدادات الصلاحية' : 'Expiry Settings'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="hasExpiry"
                      checked={formData.hasExpiry}
                      onChange={(e) => setFormData({ ...formData, hasExpiry: e.target.checked })}
                      className="w-5 h-5 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
                    />
                    <label htmlFor="hasExpiry" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                      {isRTL ? 'له صلاحية' : 'Has Expiry Date'}
                    </label>
                  </div>
                  {formData.hasExpiry && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                        {isRTL ? 'تنبيه قبل الصلاحية (بالأيام)' : 'Warning Before Expiry (Days)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.warningExpiry}
                        onChange={(e) => setFormData({ ...formData, warningExpiry: Number(e.target.value) || 0 })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* صورة المنتج */}
              <div className="border-t pt-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {isRTL ? 'صورة المنتج' : 'Product Image'}
                </h4>
                <div className="flex flex-col items-center gap-4">
                  {productImage ? (
                    <div className="relative">
                      <img src={productImage} alt="Product" className="w-48 h-48 object-cover rounded-lg border-2 border-gray-300 dark:border-slate-700" />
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
                        <p className="text-sm text-gray-500">{isRTL ? 'لا توجد صورة' : 'No image'}</p>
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

              {/* الحالة */}
              <div className="border-t pt-4">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="status"
                    checked={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.checked })}
                    className="w-5 h-5 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
                  />
                  <label htmlFor="status" className="text-sm font-medium text-gray-700 dark:text-slate-200">
                    {isRTL ? 'تفعيل المنتج' : 'Activate Product'}
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-gradient-to-r from-rose-500 to-pink-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingProduct ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 px-6 py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors font-medium"
                  disabled={saving}
                >
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {productToDelete && (
        <ConfirmDialog
          isOpen={!!productToDelete}
          onClose={() => setProductToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف المنتج "${productToDelete.productName}"؟`
              : `Are you sure you want to delete the product "${productToDelete.productName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === productToDelete.productId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
        />
      )}
    </>
  );
}
