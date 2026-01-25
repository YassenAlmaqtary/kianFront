import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Store, MapPin, Phone, Hash, Loader2, X } from 'lucide-react';
import { branchesApi, Branch, CreateBranchData } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface BranchesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function BranchesManagement({ language, isDarkMode, onClose }: BranchesManagementProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null); // ID of branch being deleted
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);
  const [formData, setFormData] = useState<CreateBranchData>({
    branchName: '',
    brandId: 1,
    location: '',
    phone: '',
    numberDF: '', // سيتم تحويله إلى numberof عند الإرسال
    numberOFF: '',
    branchCode: '',
    status: true,
    series: 0,
  });

  const isRTL = language === 'ar';

  // عند فتح النموذج، ثبت النافذة في المنتصف ومنع التمرير
  useEffect(() => {
    if (showForm) {
      // حفظ موضع التمرير الحالي
      const scrollY = window.scrollY;
      // منع التمرير في الخلفية
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
    } else {
      // إعادة التمرير عند إغلاق النافذة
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
    const load = async () => {
      // التحقق من وجود التوكن قبل محاولة جلب البيانات
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError(isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await branchesApi.getAll();
        setBranches(data);
      } catch (e: any) {
        console.error('Error loading branches:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب الفروع من الخادم' : 'Failed to load branches from server');
        
        // رسالة أوضح لخطأ 401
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

  const filtered = branches.filter((b) => {
    const term = searchTerm.toLowerCase();
    return (
      b.branchName.toLowerCase().includes(term) ||
      (b.location || '').toLowerCase().includes(term) ||
      (b.phone || '').toLowerCase().includes(term) ||
      (b.branchCode || '').toLowerCase().includes(term)
    );
  });

  const resetForm = () => {
    setEditingBranch(null);
    setFormData({
      branchName: '',
      brandId: 1,
      location: '',
      phone: '',
      numberDF: '',
      branchCode: '',
      status: true,
      series: 0,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.branchName?.trim()) return;

    setSaving(true);
    setError(null);
    try {
      if (editingBranch) {
        // تحديث فرع موجود
        if (!editingBranch.id) {
          throw new Error(isRTL ? 'معرف الفرع غير موجود' : 'Branch ID not found');
        }
        
        const updated = await branchesApi.update(editingBranch.id, formData);
        setBranches((prev) => prev.map(b => b.id === editingBranch.id ? updated : b));
        setShowForm(false);
        setEditingBranch(null);
        toast.updateSuccess(isRTL ? 'الفرع' : 'Branch');
        toast.updateSuccess(isRTL ? 'الفرع' : 'Branch');
        resetForm();
      } else {
        // إنشاء فرع جديد
        // حساب branchId التالي بناءً على الفروع الموجودة
        let nextBranchId = 0;
        if (branches.length > 0) {
          const branchIds = branches.map(b => b.branchId || 0).filter(id => id > 0);
          if (branchIds.length > 0) {
            const maxBranchId = Math.max(...branchIds);
            nextBranchId = maxBranchId + 1;
          } else {
            // إذا كانت جميع الفروع بـ ID = 0، ابدأ من 1
            nextBranchId = 1;
          }
        }
        
        // إرسال البيانات مع branchId المحسوب
        const dataToSend = {
          ...formData,
          branchId: nextBranchId,
        };
        
        const created = await branchesApi.create(dataToSend);
        setBranches((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'الفرع' : 'Branch');
        toast.addSuccess(isRTL ? 'الفرع' : 'Branch');
      }
    } catch (e: any) {
      console.error('Error saving branch:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات الفرع' : 'Failed to save branch');
      
      // رسائل خطأ أوضح
      if (errorMsg.includes('already exists') || errorMsg.includes('موجود')) {
        errorMsg = isRTL 
          ? 'الفرع موجود بالفعل. يرجى التحقق من البيانات وإعادة المحاولة.'
          : 'Branch already exists. Please check the data and try again.';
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

  const handleDeleteClick = (branch: Branch) => {
    setBranchToDelete(branch);
  };

  const handleDeleteConfirm = async () => {
    if (!branchToDelete || !branchToDelete.id) {
      setError(isRTL ? 'معرف الفرع غير موجود' : 'Branch ID not found');
      setBranchToDelete(null);
      return;
    }

    const branchIdToDelete = branchToDelete.id;
    
    setDeleting(branchIdToDelete);
    setError(null);
    
    try {
      await branchesApi.delete(branchIdToDelete);
      // إزالة الفرع من القائمة
      setBranches((prev) => prev.filter(b => b.id !== branchIdToDelete));
      toast.deleteSuccess(isRTL ? 'الفرع' : 'Branch');
      // إغلاق الـ dialog بعد الحذف الناجح
      setBranchToDelete(null);
    } catch (e: any) {
      console.error('Error deleting branch:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف الفرع' : 'Failed to delete branch');
      
      // رسائل خطأ أوضح
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('404') || errorMsg.includes('not found')) {
        // في حالة 404، الفرع غير موجود في الخادم - نعرض رسالة خطأ فقط
        errorMsg = isRTL 
          ? 'الفرع غير موجود في الخادم. لم يتم الحذف.'
          : 'Branch not found on server. Deletion failed.';
        // لا نحذف الفرع من القائمة المحلية في حالة 404
      }
      
      setError(errorMsg);
      // إغلاق الـ dialog بعد ثانيتين لعرض رسالة الخطأ
      setTimeout(() => {
        setBranchToDelete(null);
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
        <div className="bg-gradient-to-r from-sky-500 to-blue-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Store className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'إدارة الفروع / الشركات' : 'Branches / Companies Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إضافة وتعديل فروع المنشأة المتصلة بنظام KAYAN ERP'
                    : 'Add and manage organization branches connected to KAYAN ERP'}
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
                    placeholder={isRTL ? 'بحث باسم الفرع، الموقع، الهاتف...' : 'Search by name, location, phone...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-sky-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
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
                  <span className="text-sm">{isRTL ? 'جاري تحميل الفروع...' : 'Loading branches...'}</span>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                    <Store className="w-8 h-8 text-gray-400" />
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
                          {isRTL ? 'اسم الفرع' : 'Branch Name'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الموقع' : 'Location'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الهاتف' : 'Phone'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'كود الفرع' : 'Branch Code'}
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
                        <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300">
                                <Store className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900 dark:text-white">
                                  {b.branchName}
                                </div>
                                {b.brandId && (
                                  <div className="text-xs text-gray-500 dark:text-slate-400">
                                    {isRTL ? 'العلامة:' : 'Brand:'} {b.brandId}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span>{b.location || '-'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <span>{b.phone || '-'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            <div className="flex items-center gap-2">
                              <Hash className="w-4 h-4 text-gray-400" />
                              <span className="font-mono">{b.branchCode || '-'}</span>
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
                                  setEditingBranch(b);
                                  setFormData({
                                    branchName: b.branchName,
                                    brandId: b.brandId,
                                    location: b.location || '',
                                    phone: b.phone || '',
                                    numberDF: (b as any).numberof || (b as any).numberDF || '',
                                    branchCode: b.branchCode || '',
                                    status: b.status,
                                    series: b.series || 0,
                                    branchId: b.branchId,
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
                                disabled={deleting === b.id}
                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title={isRTL ? 'حذف' : 'Delete'}
                              >
                                {deleting === b.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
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
              <div className="bg-gradient-to-r from-sky-500 to-blue-600 p-6 text-white">
                <h3 className="text-2xl font-bold">
                  {editingBranch 
                    ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة الفروع' : 'Branches Management')
                    : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة الفروع' : 'Branches Management')
                  }
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* اسم الفرع - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم الفرع' : 'Branch Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.branchName}
                    onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                    placeholder={isRTL ? 'مثال: المصنع، بلاك فاشن' : 'Example: Factory, Black Fashion'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  />
                </div>

                {/* الموقع والهاتف */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الموقع' : 'Location'}
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder={isRTL ? 'مثال: الرياض، جدة' : 'Example: Riyadh, Jeddah'}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الهاتف' : 'Phone'}
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder={isRTL ? 'مثال: 0580052030' : 'Example: 0580052030'}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* الرقم الضريبي */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الرقم الضريبي / السجل التجاري' : 'Tax/Registration Number'}
                  </label>
                  <input
                    type="text"
                    value={formData.numberDF || ''}
                    onChange={(e) => setFormData({ ...formData, numberDF: e.target.value })}
                    placeholder={isRTL ? 'مثال: 310259928500003' : 'Example: 310259928500003'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">
                    {isRTL ? 'سيتم إرساله كـ numberof في API' : 'Will be sent as numberof in API'}
                  </p>
                </div>

                {/* كود الفرع، العلامة، والحالة */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'كود الفرع' : 'Branch Code'}
                    </label>
                    <input
                      type="text"
                      value={formData.branchCode}
                      onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
                      placeholder={isRTL ? 'مثال: 123456' : 'Example: 123456'}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'العلامة (BrandId)' : 'Brand Id'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formData.brandId}
                      onChange={(e) => setFormData({ ...formData, brandId: Number(e.target.value) || 1 })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                      {isRTL ? 'الحالة' : 'Status'}
                    </label>
                    <select
                      value={formData.status ? '1' : '0'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value === '1' })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-sky-500 focus:border-transparent"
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
                    className="flex-1 bg-gradient-to-r from-sky-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingBranch ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
        <ConfirmDialog
          isOpen={branchToDelete !== null}
          onClose={() => setBranchToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
          message={
            branchToDelete
              ? (isRTL
                  ? `هل أنت متأكد من حذف الفرع "${branchToDelete.branchName}"؟`
                  : `Are you sure you want to delete branch "${branchToDelete.branchName}"?`)
              : ''
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting !== null}
          isRTL={isRTL}
        />
      </div>
    </div>
  );
}


