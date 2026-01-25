import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Users, Loader2, X, Store } from 'lucide-react';
import { usersApi, ApiUser, CreateUserData, branchesApi, Branch } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface UsersManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function UsersManagement({ language, isDarkMode, onClose }: UsersManagementProps) {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<ApiUser | null>(null);
  const [userToDelete, setUserToDelete] = useState<ApiUser | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateUserData>({
    userName: '',
    userPassword: '',
    typeId: 0,
    stockId: 0,
    rb7h: 0,
    branchId: 0,
    roleId: null,
    employeeId: null,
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
      // التحقق من وجود التوكن قبل محاولة جلب البيانات
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoadingBranches(false);
        return;
      }

      setLoadingBranches(true);
      setError(null);
      try {
        const data = await branchesApi.getAll();
        setBranches(data);
        console.log('✅ Branches loaded successfully:', data.length, 'branches');
      } catch (e: any) {
        console.error('Error loading branches:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب الفروع من الخادم' : 'Failed to load branches from server');
        
        // رسالة أوضح لخطأ 401
        if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
          errorMsg = isRTL 
            ? 'خطأ في المصادقة (401). التوكن منتهي الصلاحية أو غير صالح. يرجى تسجيل الدخول مرة أخرى.'
            : 'Authentication error (401). Token expired or invalid. Please login again.';
        }
        
        // لا نعرض خطأ في حالة فشل جلب الفروع، فقط نُسجّل في console
        // لأن المستخدمين يمكنهم العمل حتى لو لم تُجلب الفروع
        console.warn('⚠️ Failed to load branches, but continuing:', errorMsg);
      } finally {
        setLoadingBranches(false);
      }
    };

    loadBranches();
  }, [isRTL]);

  // جلب المستخدمين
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
        const data = await usersApi.getAll();
        setUsers(data);
      } catch (e: any) {
        console.error('Error loading users:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب المستخدمين من الخادم' : 'Failed to load users from server');
        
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

  const filtered = users.filter((u) => {
    const term = searchTerm.toLowerCase();
    const branchName = getBranchName(u.branchId).toLowerCase();
    return (
      u.userName.toLowerCase().includes(term) ||
      branchName.includes(term)
    );
  });

  const resetForm = () => {
    setEditingUser(null);
    setFormData({
      userName: '',
      userPassword: '',
      typeId: 0,
      stockId: 0,
      rb7h: 0,
      branchId: 0,
      roleId: null,
      employeeId: null,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.userName?.trim() || !formData.userPassword) {
      setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    if (!formData.branchId || formData.branchId === 0) {
      setError(isRTL ? 'يرجى اختيار الفرع' : 'Please select a branch');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // تنظيف البيانات قبل الإرسال
      const cleanData: CreateUserData = {
        userName: formData.userName.trim(),
        userPassword: formData.userPassword,
        typeId: Number(formData.typeId) || 0,
        stockId: Number(formData.stockId) || 0,
        rb7h: Number(formData.rb7h) || 0,
        branchId: Number(formData.branchId) || 0,
        roleId: formData.roleId !== undefined ? (formData.roleId === null ? null : Number(formData.roleId)) : null,
        employeeId: formData.employeeId !== undefined ? (formData.employeeId === null ? null : Number(formData.employeeId)) : null,
      };

      console.log('📝 Submitting user data:', cleanData);

      if (editingUser) {
        // تحديث مستخدم موجود
        if (editingUser.userId === undefined || editingUser.userId === null) {
          throw new Error(isRTL ? 'معرف المستخدم غير موجود' : 'User ID not found');
        }
        
        console.log(`📝 Updating user with ID: ${editingUser.userId}`);
        const updated = await usersApi.update(editingUser.userId, cleanData);
        setUsers((prev) => prev.map(u => u.userId === editingUser.userId ? updated : u));
        setShowForm(false);
        setEditingUser(null);
        resetForm();
        toast.updateSuccess(isRTL ? 'المستخدم' : 'User');
      } else {
        // إنشاء مستخدم جديد
        const created = await usersApi.create(cleanData);
        setUsers((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'المستخدم' : 'User');
      }
    } catch (e: any) {
      console.error('❌ Error saving user:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات المستخدم' : 'Failed to save user');
      
      // معالجة أخطاء محددة
      if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL 
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      } else if (errorMsg.includes('already exists') || errorMsg.includes('موجود')) {
        errorMsg = isRTL 
          ? 'المستخدم موجود بالفعل. يرجى التحقق من البيانات وإعادة المحاولة.'
          : 'User already exists. Please check the data and try again.';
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

  const handleDeleteClick = (user: ApiUser) => {
    setUserToDelete(user);
    setError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete || (userToDelete.userId === undefined || userToDelete.userId === null)) {
      setError(isRTL ? 'معرف المستخدم غير موجود' : 'User ID not found');
      setUserToDelete(null);
      return;
    }

    const userIdToDelete = userToDelete.userId;
    
    setDeleting(userIdToDelete);
    setError(null);
    
    try {
      await usersApi.delete(userIdToDelete);
      // إزالة المستخدم من القائمة
      setUsers((prev) => prev.filter(u => u.userId !== userIdToDelete));
      toast.deleteSuccess(isRTL ? 'المستخدم' : 'User');
      // إغلاق الـ dialog بعد الحذف الناجح
      setUserToDelete(null);
    } catch (e: any) {
      console.error('Error deleting user:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف المستخدم' : 'Failed to delete user');
      
      // رسائل خطأ أوضح
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('404') || errorMsg.includes('not found')) {
        errorMsg = isRTL 
          ? 'المستخدم غير موجود في الخادم. لم يتم الحذف.'
          : 'User not found on server. Deletion failed.';
      }
      
      setError(errorMsg);
      // إغلاق الـ dialog بعد ثانيتين لعرض رسالة الخطأ
      setTimeout(() => {
        setUserToDelete(null);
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
        <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'إدارة المستخدمين' : 'Users Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إضافة وتعديل المستخدمين في نظام KAYAN ERP'
                    : 'Add and manage users in KAYAN ERP system'}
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
                    placeholder={isRTL ? 'بحث باسم المستخدم، الفرع...' : 'Search by user name, branch...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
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
                  <span className="text-sm">{isRTL ? 'جاري تحميل المستخدمين...' : 'Loading users...'}</span>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                    <Users className="w-8 h-8 text-gray-400" />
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
                          {isRTL ? 'اسم المستخدم' : 'User Name'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الفرع' : 'Branch'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'نوع المستخدم' : 'User Type'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الإجراءات' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                      {filtered.map((u, idx) => (
                        <tr key={u.userId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-lg bg-cyan-100 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-300">
                                <Users className="w-4 h-4" />
                              </div>
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {u.userName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Store className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-700 dark:text-slate-200">
                                {getBranchName(u.branchId)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            <span className="font-semibold">{u.typeId}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingUser(u);
                                  setFormData({
                                    userName: u.userName,
                                    userPassword: '', // لا نعرض كلمة المرور
                                    typeId: u.typeId,
                                    stockId: u.stockId,
                                    rb7h: u.rb7h,
                                    branchId: u.branchId,
                                    roleId: u.roleId,
                                    employeeId: u.employeeId,
                                  });
                                  setShowForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'تعديل' : 'Edit'}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(u)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'حذف' : 'Delete'}
                                disabled={deleting === u.userId}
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
              <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-6 text-white">
                <h3 className="text-2xl font-bold">
                  {editingUser 
                    ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة المستخدمين' : 'Users Management')
                    : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة المستخدمين' : 'Users Management')
                  }
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* اسم المستخدم - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم المستخدم' : 'User Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.userName}
                    onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                    placeholder={isRTL ? 'مثال: admin, user1' : 'Example: admin, user1'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>

                {/* كلمة المرور - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'كلمة المرور' : 'Password'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.userPassword}
                    onChange={(e) => setFormData({ ...formData, userPassword: e.target.value })}
                    placeholder={isRTL ? 'أدخل كلمة المرور' : 'Enter password'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                  {editingUser && (
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                      {isRTL ? 'اتركه فارغاً إذا لم ترد تغيير كلمة المرور' : 'Leave empty if you don\'t want to change the password'}
                    </p>
                  )}
                </div>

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
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    >
                      <option value="0">{isRTL ? 'اختر الفرع' : 'Select Branch'}</option>
                      {branches.map((branch) => (
                        <option key={branch.branchId || branch.id} value={branch.branchId || branch.id}>
                          {branch.branchCode}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* الحقول الأخرى */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'نوع المستخدم' : 'User Type'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.typeId}
                      onChange={(e) => setFormData({ ...formData, typeId: Number(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'معرف المخزون' : 'Stock ID'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.stockId}
                      onChange={(e) => setFormData({ ...formData, stockId: Number(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'ربح' : 'Profit'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.rb7h}
                      onChange={(e) => setFormData({ ...formData, rb7h: Number(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingUser ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
        {userToDelete && (
          <ConfirmDialog
            isOpen={!!userToDelete}
            onClose={() => setUserToDelete(null)}
            onConfirm={handleDeleteConfirm}
            title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
            message={
              isRTL
                ? `هل أنت متأكد من حذف المستخدم "${userToDelete.userName}"؟`
                : `Are you sure you want to delete the user "${userToDelete.userName}"?`
            }
            confirmText={isRTL ? 'حذف' : 'Delete'}
            cancelText={isRTL ? 'إلغاء' : 'Cancel'}
            confirmButtonColor="red"
            isLoading={deleting === userToDelete.userId}
            isRTL={isRTL}
            icon={<Trash2 className="w-6 h-6" />}
          />
        )}
      </div>
    </div>
  );
}

