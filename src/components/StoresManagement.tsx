import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Warehouse, Loader2, X, Store as StoreIcon, Users, MapPin } from 'lucide-react';
import { storesApi, Store, CreateStoreData, branchesApi, Branch, usersApi, ApiUser } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface StoresManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function StoresManagement({ language, isDarkMode, onClose }: StoresManagementProps) {
  const [stores, setStores] = useState<Store[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [storeToDelete, setStoreToDelete] = useState<Store | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateStoreData>({
    storeName: '',
    status: true,
    locationStore: '',
    branchId: 0,
    userId: 0,
    orderNumber: '',
  });

  const isRTL = language === 'ar';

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

  // جلب الفروع
  useEffect(() => {
    const loadBranches = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoadingBranches(false);
        return;
      }

      setLoadingBranches(true);
      try {
        const data = await branchesApi.getAll();
        setBranches(data);
        console.log('✅ Branches loaded successfully:', data.length, 'branches');
      } catch (e: any) {
        console.error('Error loading branches:', e);
        console.warn('⚠️ Failed to load branches, but continuing');
      } finally {
        setLoadingBranches(false);
      }
    };

    loadBranches();
  }, [isRTL]);

  // جلب المستخدمين
  useEffect(() => {
    const loadUsers = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoadingUsers(false);
        return;
      }

      setLoadingUsers(true);
      try {
        const data = await usersApi.getAll();
        setUsers(data);
        console.log('✅ Users loaded successfully:', data.length, 'users');
      } catch (e: any) {
        console.error('Error loading users:', e);
        console.warn('⚠️ Failed to load users, but continuing');
      } finally {
        setLoadingUsers(false);
      }
    };

    loadUsers();
  }, [isRTL]);

  // جلب المخازن
  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError(isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await storesApi.getAll();
        setStores(data);
      } catch (e: any) {
        console.error('Error loading stores:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب المخازن من الخادم' : 'Failed to load stores from server');
        
        if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
          errorMsg = isRTL 
            ? 'خطأ في المصادقة (401). التوكن منتهي الصلاحية أو غير صالح. يرجى تسجيل الدخول مرة أخرى.'
            : 'Authentication error (401). Token expired or invalid. Please login again.';
        }
        
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isRTL]);

  // دالة للحصول على اسم الفرع من branchId
  const getBranchName = (branchId: number): string => {
    const branch = branches.find(b => b.branchId === branchId || b.id === branchId);
    return branch ? branch.branchName : (isRTL ? 'غير محدد' : 'Not specified');
  };

  // دالة للحصول على اسم المستخدم من userId
  const getUserName = (userId: number): string => {
    const user = users.find(u => u.userId === userId);
    return user ? user.userName : (isRTL ? 'غير محدد' : 'Not specified');
  };

  const filtered = stores.filter((s) => {
    const term = searchTerm.toLowerCase();
    const branchName = getBranchName(s.branchId).toLowerCase();
    const userName = getUserName(s.userId).toLowerCase();
    return (
      s.storeName.toLowerCase().includes(term) ||
      s.locationStore.toLowerCase().includes(term) ||
      branchName.includes(term) ||
      userName.includes(term)
    );
  });

  const resetForm = () => {
    setEditingStore(null);
    setFormData({
      storeName: '',
      status: true,
      locationStore: '',
      branchId: 0,
      userId: 0,
      orderNumber: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.storeName?.trim() || !formData.locationStore?.trim()) {
      setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    if (!formData.branchId || formData.branchId === 0) {
      setError(isRTL ? 'يرجى اختيار الفرع' : 'Please select a branch');
      return;
    }

    if (!formData.userId || formData.userId === 0) {
      setError(isRTL ? 'يرجى اختيار المستخدم' : 'Please select a user');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // تنظيف البيانات قبل الإرسال
      const cleanData: CreateStoreData = {
        storeName: formData.storeName.trim(),
        status: formData.status !== undefined ? formData.status : true,
        locationStore: formData.locationStore.trim(),
        branchId: Number(formData.branchId) || 0,
        userId: Number(formData.userId) || 0,
        orderNumber: formData.orderNumber.trim(),
      };

      console.log('📝 Submitting store data:', cleanData);

      if (editingStore) {
        // تحديث مخزن موجود
        if (editingStore.storeId === undefined || editingStore.storeId === null) {
          throw new Error(isRTL ? 'معرف المخزن غير موجود' : 'Store ID not found');
        }
        
        console.log(`📝 Updating store with ID: ${editingStore.storeId}`);
        const updated = await storesApi.update(editingStore.storeId, cleanData);
        setStores((prev) => prev.map(s => s.storeId === editingStore.storeId ? updated : s));
        setShowForm(false);
        setEditingStore(null);
        resetForm();
        toast.updateSuccess(isRTL ? 'المخزن' : 'Store');
      } else {
        // إنشاء مخزن جديد
        const created = await storesApi.create(cleanData);
        setStores((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'المخزن' : 'Store');
      }
    } catch (e: any) {
      console.error('❌ Error saving store:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات المخزن' : 'Failed to save store');
      
      // معالجة أخطاء محددة
      if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL 
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      } else if (errorMsg.includes('already exists') || errorMsg.includes('موجود')) {
        errorMsg = isRTL 
          ? 'المخزن موجود بالفعل. يرجى التحقق من البيانات وإعادة المحاولة.'
          : 'Store already exists. Please check the data and try again.';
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

  const handleDeleteClick = (store: Store) => {
    setStoreToDelete(store);
    setError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!storeToDelete || (storeToDelete.storeId === undefined || storeToDelete.storeId === null)) {
      setError(isRTL ? 'معرف المخزن غير موجود' : 'Store ID not found');
      setStoreToDelete(null);
      return;
    }

    const storeIdToDelete = storeToDelete.storeId;
    
    setDeleting(storeIdToDelete);
    setError(null);
    
    try {
      await storesApi.delete(storeIdToDelete);
      // إزالة المخزن من القائمة
      setStores((prev) => prev.filter(s => s.storeId !== storeIdToDelete));
      toast.deleteSuccess(isRTL ? 'المخزن' : 'Store');
      // إغلاق الـ dialog بعد الحذف الناجح
      setStoreToDelete(null);
    } catch (e: any) {
      console.error('Error deleting store:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف المخزن' : 'Failed to delete store');
      
      // رسائل خطأ أوضح
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('404') || errorMsg.includes('not found')) {
        errorMsg = isRTL 
          ? 'المخزن غير موجود في الخادم. لم يتم الحذف.'
          : 'Store not found on server. Deletion failed.';
      }
      
      setError(errorMsg);
      // إغلاق الـ dialog بعد ثانيتين لعرض رسالة الخطأ
      setTimeout(() => {
        setStoreToDelete(null);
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
        <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Warehouse className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'إدارة المخازن' : 'Stores Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إضافة وتعديل المخازن في نظام KAYAN ERP'
                    : 'Add and manage stores in KAYAN ERP system'}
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
                    placeholder={isRTL ? 'بحث باسم المخزن، الموقع، الفرع، المستخدم...' : 'Search by store name, location, branch, user...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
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
                  <span className="text-sm">{isRTL ? 'جاري تحميل المخازن...' : 'Loading stores...'}</span>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                    <Warehouse className="w-8 h-8 text-gray-400" />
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
                          {isRTL ? 'اسم المخزن' : 'Store Name'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الموقع' : 'Location'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الفرع' : 'Branch'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'المستخدم' : 'User'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'رقم الطلب' : 'Order Number'}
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
                      {filtered.map((s, idx) => (
                        <tr key={s.storeId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-300">
                                <Warehouse className="w-4 h-4" />
                              </div>
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {s.storeName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-700 dark:text-slate-200">
                                {s.locationStore}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <StoreIcon className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-700 dark:text-slate-200">
                                {getBranchName(s.branchId)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-700 dark:text-slate-200">
                                {getUserName(s.userId)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            <span className="font-semibold">{s.orderNumber}</span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                s.status
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                              }`}
                            >
                              {s.status ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'موقوف' : 'Inactive')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingStore(s);
                                  setFormData({
                                    storeName: s.storeName,
                                    status: s.status,
                                    locationStore: s.locationStore,
                                    branchId: s.branchId,
                                    userId: s.userId,
                                    orderNumber: s.orderNumber,
                                  });
                                  setShowForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'تعديل' : 'Edit'}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(s)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'حذف' : 'Delete'}
                                disabled={deleting === s.storeId}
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
              <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 text-white">
                <h3 className="text-2xl font-bold">
                  {editingStore 
                    ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة المخازن' : 'Stores Management')
                    : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة المخازن' : 'Stores Management')
                  }
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* اسم المخزن - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم المخزن' : 'Store Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.storeName}
                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                    placeholder={isRTL ? 'مثال: مخزن الفساتين' : 'Example: Dresses Warehouse'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                {/* الموقع - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الموقع' : 'Location'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.locationStore}
                    onChange={(e) => setFormData({ ...formData, locationStore: e.target.value })}
                    placeholder={isRTL ? 'مثال: الرياض' : 'Example: Riyadh'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                {/* الفرع والمستخدم */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* الفرع - حقل مطلوب */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الفرع' : 'Branch'} <span className="text-red-500">*</span>
                    </label>
                    {loadingBranches ? (
                      <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        <span className="text-sm text-gray-500">{isRTL ? 'جاري تحميل الفروع...' : 'Loading branches...'}</span>
                      </div>
                    ) : branches.length === 0 ? (
                      <div className="px-4 py-2 border border-yellow-300 dark:border-yellow-700 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                        <p className="text-sm text-yellow-800 dark:text-yellow-300">
                          {isRTL ? 'لا توجد فروع متاحة. يرجى إضافة فروع أولاً من إدارة الفروع.' : 'No branches available. Please add branches first from Branch Management.'}
                        </p>
                      </div>
                    ) : (
                      <select
                        required
                        value={formData.branchId}
                        onChange={(e) => setFormData({ ...formData, branchId: Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      >
                        <option value="0">{isRTL ? 'اختر الفرع' : 'Select Branch'}</option>
                        {branches.map((branch) => (
                          <option key={branch.branchId || branch.id} value={branch.branchId || branch.id}>
                            {branch.branchName}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* المستخدم - حقل مطلوب */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'المستخدم' : 'User'} <span className="text-red-500">*</span>
                    </label>
                    {loadingUsers ? (
                      <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        <span className="text-sm text-gray-500">{isRTL ? 'جاري تحميل المستخدمين...' : 'Loading users...'}</span>
                      </div>
                    ) : users.length === 0 ? (
                      <div className="px-4 py-2 border border-yellow-300 dark:border-yellow-700 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                        <p className="text-sm text-yellow-800 dark:text-yellow-300">
                          {isRTL ? 'لا يوجد مستخدمون متاحون. يرجى إضافة مستخدمين أولاً من إدارة المستخدمين.' : 'No users available. Please add users first from Users Management.'}
                        </p>
                      </div>
                    ) : (
                      <select
                        required
                        value={formData.userId}
                        onChange={(e) => setFormData({ ...formData, userId: Number(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      >
                        <option value="0">{isRTL ? 'اختر المستخدم' : 'Select User'}</option>
                        {users.map((user) => (
                          <option key={user.userId} value={user.userId}>
                            {user.userName}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* رقم الطلب والحالة */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'رقم الطلب' : 'Order Number'}
                    </label>
                    <input
                      type="text"
                      value={formData.orderNumber}
                      onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                      placeholder={isRTL ? 'مثال: 1, 16' : 'Example: 1, 16'}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الحالة' : 'Status'}
                    </label>
                    <select
                      value={formData.status ? '1' : '0'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value === '1' })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                    className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingStore ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
        {storeToDelete && (
          <ConfirmDialog
            isOpen={!!storeToDelete}
            onClose={() => setStoreToDelete(null)}
            onConfirm={handleDeleteConfirm}
            title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
            message={
              isRTL
                ? `هل أنت متأكد من حذف المخزن "${storeToDelete.storeName}"؟`
                : `Are you sure you want to delete the store "${storeToDelete.storeName}"?`
            }
            confirmText={isRTL ? 'حذف' : 'Delete'}
            cancelText={isRTL ? 'إلغاء' : 'Cancel'}
            confirmButtonColor="red"
            isLoading={deleting === storeToDelete.storeId}
            isRTL={isRTL}
            icon={<Trash2 className="w-6 h-6" />}
          />
        )}
      </div>
    </div>
  );
}

