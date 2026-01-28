import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Tag, Loader2, X, Building2 } from 'lucide-react';
import { brandsApi, Brand, CreateBrandData, companiesApi, Company } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';
import { useAuth } from '../contexts/AuthContext';

interface BrandsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function BrandsManagement({ language, isDarkMode, onClose }: BrandsManagementProps) {
  const { user } = useAuth();
  
  // --- State ---
  const [brands, setBrands] = useState<Brand[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [brandToDelete, setBrandToDelete] = useState<Brand | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateBrandData>({
    brandArName: '',
    brandEnName: '',
    details: '',
    companyId: 0,
    status: true,
    userId: user?.id ? Number(user.id) : 0,
    factoryInsertId: 0,
  });

  const isRTL = language === 'ar';

  // --- Effects ---
  // عند فتح النموذج، ثبت النافذة في المنتصف ومنع التمرير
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
        setLoadingCompanies(false);
        return;
      }

      setLoading(true);
      setLoadingCompanies(true);
      setError(null);
      try {
        const [brandsData, companiesData] = await Promise.all([
          brandsApi.getAll(),
          companiesApi.getAll()
        ]);
        setBrands(brandsData);
        setCompanies(companiesData);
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
        setLoadingCompanies(false);
      }
    };

    load();
  }, [isRTL]);

  // --- Helpers ---
  const filtered = brands.filter((b) => {
    const term = searchTerm.toLowerCase();
    return (
      b.brandArName.toLowerCase().includes(term) ||
      b.brandEnName.toLowerCase().includes(term) ||
      (b.details || '').toLowerCase().includes(term)
    );
  });

  const getCompanyName = (companyId: number): string => {
    const company = companies.find(c => c.companyId === companyId);
    return company ? company.companyArName : (isRTL ? 'غير محدد' : 'Not specified');
  };

  const resetForm = () => {
    setEditingBrand(null);
    setFormData({
      brandArName: '',
      brandEnName: '',
      details: '',
      companyId: 0,
      status: true,
      userId: user?.id ? Number(user.id) : 0,
      factoryInsertId: 0,
    });
  };

  // --- Handlers ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.brandArName?.trim() || !formData.brandEnName?.trim()) {
      setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }
    if (!formData.companyId || formData.companyId === 0) {
      setError(isRTL ? 'يرجى اختيار الشركة' : 'Please select a company');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // تنظيف البيانات قبل الإرسال
      const cleanData: CreateBrandData = {
        brandArName: formData.brandArName.trim(),
        brandEnName: formData.brandEnName.trim(),
        details: formData.details?.trim() || '',
        companyId: formData.companyId !== undefined ? Number(formData.companyId) : 1,
        status: formData.status !== undefined ? formData.status : true,
        userId: formData.userId !== undefined ? Number(formData.userId) : 0,
        factoryInsertId: formData.factoryInsertId !== undefined ? Number(formData.factoryInsertId) : 0,
      };

      console.log('📝 Submitting brand data:', cleanData);

      if (editingBrand) {
        // تحديث براند موجود
        // التحقق من أن ID موجود
        if (editingBrand.brandId === undefined || editingBrand.brandId === null) {
          throw new Error(isRTL ? 'معرف البراند غير موجود' : 'Brand ID not found');
        }
        
        console.log(`📝 Updating brand with ID: ${editingBrand.brandId}`);
        const updated = await brandsApi.update(editingBrand.brandId, cleanData);
        setBrands((prev) => prev.map(b => b.brandId === editingBrand.brandId ? updated : b));
        setShowForm(false);
        setEditingBrand(null);
        resetForm();
        toast.updateSuccess(isRTL ? 'البراند' : 'Brand');
      } else {
        // إنشاء براند جديد
        const created = await brandsApi.create(cleanData);
        setBrands((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'البراند' : 'Brand');
      }
    } catch (e: any) {
      console.error('❌ Error saving brand:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات البراند' : 'Failed to save brand');
      
      // معالجة أخطاء محددة
      if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL 
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      } else if (errorMsg.includes('already exists') || errorMsg.includes('موجود')) {
        errorMsg = isRTL 
          ? 'البراند موجود بالفعل. يرجى التحقق من البيانات وإعادة المحاولة.'
          : 'Brand already exists. Please check the data and try again.';
      } else if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('مطلوب') || errorMsg.includes('required')) {
        errorMsg = isRTL 
          ? 'يرجى ملء جميع الحقول المطلوبة'
          : 'Please fill all required fields';
      }
      
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (brand: Brand) => {
    setBrandToDelete(brand);
    setError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!brandToDelete || !brandToDelete.brandId) {
      setError(isRTL ? 'معرف البراند غير موجود' : 'Brand ID not found');
      setBrandToDelete(null);
      return;
    }

    const brandIdToDelete = brandToDelete.brandId;
    
    setDeleting(brandIdToDelete);
    setError(null);
    
    try {
      await brandsApi.delete(brandIdToDelete);
      // إزالة البراند من القائمة
      setBrands((prev) => prev.filter(b => b.brandId !== brandIdToDelete));
      toast.deleteSuccess(isRTL ? 'البراند' : 'Brand');
      // إغلاق الـ dialog بعد الحذف الناجح
      setBrandToDelete(null);
    } catch (e: any) {
      console.error('Error deleting brand:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف البراند' : 'Failed to delete brand');
      
      // رسائل خطأ أوضح
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('404') || errorMsg.includes('not found')) {
        // في حالة 404، البراند غير موجود في الخادم - نعرض رسالة خطأ فقط
        errorMsg = isRTL 
          ? 'البراند غير موجود في الخادم. لم يتم الحذف.'
          : 'Brand not found on server. Deletion failed.';
        // لا نحذف البراند من القائمة المحلية في حالة 404
      }
      
      setError(errorMsg);
      // إغلاق الـ dialog بعد ثانيتين لعرض رسالة الخطأ
      setTimeout(() => {
        setBrandToDelete(null);
      }, 2000);
    } finally {
      setDeleting(null);
    }
  };

  return (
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
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Tag className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'إدارة البراندات' : 'Brands Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إضافة وتعديل البراندات المتاحة في نظام KAYAN ERP'
                    : 'Add and manage brands available in KAYAN ERP system'}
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
                    placeholder={isRTL ? 'بحث باسم البراند...' : 'Search by brand name...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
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
                  <span className="text-sm">{isRTL ? 'جاري تحميل البراندات...' : 'Loading brands...'}</span>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                    <Tag className="w-8 h-8 text-gray-400" />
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
                          {isRTL ? 'اسم البراند (عربي)' : 'Brand Name (Arabic)'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'اسم البراند (إنجليزي)' : 'Brand Name (English)'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'التفاصيل' : 'Details'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الشركة' : 'Company'}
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
                      {filtered.map((b, idx) => (
                        <tr key={b.brandId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-lg bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300">
                                <Tag className="w-4 h-4" />
                              </div>
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {b.brandArName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-gray-400" />
                              <span className="font-semibold text-gray-700 dark:text-slate-200">
                                {b.brandEnName}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            {b.details || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-700 dark:text-slate-200">
                                {getCompanyName(b.companyId)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                b.status
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                              }`}
                            >
                              {b.status ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'موقوف' : 'Inactive')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingBrand(b);
                                  setFormData({
                                    brandArName: b.brandArName,
                                    brandEnName: b.brandEnName,
                                    details: b.details || '',
                                    companyId: b.companyId,
                                    status: b.status,
                                    userId: b.userId,
                                    factoryInsertId: b.factoryInsertId,
                                  });
                                  setShowForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'تعديل' : 'Edit'}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(b)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'حذف' : 'Delete'}
                                disabled={deleting === b.brandId}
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

        {/* Add/Edit Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
                <h3 className="text-2xl font-bold">
                  {editingBrand 
                    ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة البراندات' : 'Brands Management')
                    : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة البراندات' : 'Brands Management')
                  }
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* اسم البراند بالعربية - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم البراند (عربي)' : 'Brand Name (Arabic)'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.brandArName}
                    onChange={(e) => setFormData({ ...formData, brandArName: e.target.value })}
                    placeholder={isRTL ? 'مثال: شركة كيان للبرمجيات' : 'Example: Kian Software Company'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* اسم البراند بالإنجليزية - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم البراند (إنجليزي)' : 'Brand Name (English)'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.brandEnName}
                    onChange={(e) => setFormData({ ...formData, brandEnName: e.target.value })}
                    placeholder={isRTL ? 'مثال: Kian Soft' : 'Example: Kian Soft'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* التفاصيل */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'التفاصيل' : 'Details'}
                  </label>
                  <textarea
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    placeholder={isRTL ? 'معلومات إضافية عن البراند...' : 'Additional information about the brand...'}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* معرف الشركة والحالة */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الشركة' : 'Company'} <span className="text-red-500">*</span>
                    </label>
                    {loadingCompanies ? (
                      <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        <span className="text-sm text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                      </div>
                    ) : (
                      <select
                        required
                        value={formData.companyId}
                        onChange={(e) => setFormData({ ...formData, companyId: Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        <option value="0">{isRTL ? 'اختر الشركة' : 'Select Company'}</option>
                        {companies.map((company) => (
                          <option key={company.companyId} value={company.companyId}>
                            {company.companyArName}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الحالة' : 'Status'}
                    </label>
                    <select
                      value={formData.status ? '1' : '0'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value === '1' })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="1">{isRTL ? 'نشط' : 'Active'}</option>
                      <option value="0">{isRTL ? 'موقوف' : 'Inactive'}</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingBrand ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
        {brandToDelete && (
          <ConfirmDialog
            isOpen={!!brandToDelete}
            onClose={() => setBrandToDelete(null)}
            onConfirm={handleDeleteConfirm}
            title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
            message={
              isRTL
                ? `هل أنت متأكد من حذف البراند "${brandToDelete.brandArName}" (${brandToDelete.brandEnName})؟`
                : `Are you sure you want to delete the brand "${brandToDelete.brandArName}" (${brandToDelete.brandEnName})?`
            }
            confirmText={isRTL ? 'حذف' : 'Delete'}
            cancelText={isRTL ? 'إلغاء' : 'Cancel'}
            confirmButtonColor="red"
            isLoading={deleting === brandToDelete.brandId}
            isRTL={isRTL}
            icon={<Trash2 className="w-6 h-6" />}
          />
        )}
      </div>
    </div>
  );
}
