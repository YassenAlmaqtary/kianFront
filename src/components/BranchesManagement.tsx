import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Store, MapPin, Phone, Hash, Loader2, Building2, Tag, CheckCircle, X } from 'lucide-react';
import { branchesApi, Branch, CreateBranchData } from '../lib/api';

interface BranchesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

export function BranchesManagement({ language, isDarkMode }: BranchesManagementProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h2 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {isRTL ? 'إدارة الفروع / الشركات' : 'Branches / Companies Management'}
            </h2>
            <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm mt-1`}>
              {isRTL
                ? 'إضافة وتعديل فروع المنشأة المتصلة بنظام KAYAN ERP'
                : 'Add and manage organization branches connected to KAYAN ERP'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg hover:shadow-xl hover:from-emerald-600 hover:to-teal-700 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>{isRTL ? 'فرع جديد' : 'New Branch'}</span>
        </button>
      </div>

      <div className="bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm p-4 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isRTL ? 'بحث باسم الفرع، الموقع، الهاتف...' : 'Search by name, location, phone...'}
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-sm focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none"
          />
        </div>
        <div className="text-sm text-slate-600 dark:text-slate-300">
          {isRTL ? 'عدد الفروع:' : 'Total branches:'} <span className="font-bold">{branches.length}</span>
        </div>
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

      <div className={`${isDarkMode ? 'bg-slate-900/70' : 'bg-white'} border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden`}>
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">{isRTL ? 'جاري تحميل الفروع...' : 'Loading branches...'}</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
              <Store className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-1`}>
              {isRTL ? 'لا توجد فروع مسجلة' : 'No branches found'}
            </h3>
            <p className="text-sm text-slate-500">
              {isRTL ? 'ابدأ بإضافة أول فرع باستخدام زر "فرع جديد"' : 'Start by adding your first branch.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className={`${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'} border-b border-slate-200 dark:border-slate-700`}>
                <tr>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">#</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'اسم الفرع' : 'Branch Name'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'الموقع' : 'Location'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'الهاتف' : 'Phone'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'كود الفرع' : 'Branch Code'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'الحالة' : 'Status'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'الإجراءات' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className={`${isDarkMode ? 'divide-slate-800' : 'divide-slate-100'} divide-y`}>
                {filtered.map((b, idx) => (
                  <tr key={b.id} className={`${isDarkMode ? 'hover:bg-slate-900' : 'hover:bg-slate-50'} transition-colors`}>
                    <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300">
                          <Store className="w-4 h-4" />
                        </div>
                        <div>
                          <div className={isDarkMode ? 'text-white font-semibold' : 'text-slate-900 font-semibold'}>
                            {b.branchName}
                          </div>
                          {b.brandId && (
                            <div className="text-xs text-slate-500">
                              {isRTL ? 'العلامة:' : 'Brand:'} {b.brandId}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span>{b.location || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span>{b.phone || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-slate-400" />
                        <span className="font-mono">{b.branchCode || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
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
                    <td className="px-4 py-3">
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
                          className="p-2 rounded-lg text-sky-600 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-900/40 transition-colors"
                          title={isRTL ? 'تعديل' : 'Edit'}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-900/40 transition-colors"
                          title={isRTL ? 'حذف' : 'Delete'}
                          disabled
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

      {showForm && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
              resetForm();
            }
          }}
        >
          <div 
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-sky-500 to-blue-600 text-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold">
                  {editingBranch 
                    ? (isRTL ? 'تعديل الفرع' : 'Edit Branch')
                    : (isRTL ? 'إضافة فرع جديد' : 'Add New Branch')
                  }
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="p-2 rounded-lg hover:bg-white/20 transition-colors"
                title={isRTL ? 'إغلاق' : 'Close'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
              {/* اسم الفرع - حقل مطلوب */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                  <Store className="w-4 h-4 text-sky-500" />
                  {isRTL ? 'اسم الفرع' : 'Branch Name'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.branchName}
                  onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                  placeholder={isRTL ? 'مثال: المصنع، بلاك فاشن' : 'Example: Factory, Black Fashion'}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                />
              </div>

              {/* الموقع والهاتف */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <MapPin className="w-4 h-4 text-sky-500" />
                    {isRTL ? 'الموقع' : 'Location'}
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder={isRTL ? 'مثال: الرياض، جدة' : 'Example: Riyadh, Jeddah'}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <Phone className="w-4 h-4 text-sky-500" />
                    {isRTL ? 'الهاتف' : 'Phone'}
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder={isRTL ? 'مثال: 0580052030' : 'Example: 0580052030'}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* الرقم الضريبي */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                  <Hash className="w-4 h-4 text-sky-500" />
                  {isRTL ? 'الرقم الضريبي / السجل التجاري' : 'Tax/Registration Number'}
                </label>
                <input
                  type="text"
                  value={formData.numberDF || ''}
                  onChange={(e) => setFormData({ ...formData, numberDF: e.target.value })}
                  placeholder={isRTL ? 'مثال: 310259928500003' : 'Example: 310259928500003'}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-1">
                  <span className="w-1 h-1 bg-sky-500 rounded-full"></span>
                  {isRTL ? 'سيتم إرساله كـ numberof في API' : 'Will be sent as numberof in API'}
                </p>
              </div>

              {/* كود الفرع، العلامة، والحالة */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <Tag className="w-4 h-4 text-sky-500" />
                    {isRTL ? 'كود الفرع' : 'Branch Code'}
                  </label>
                  <input
                    type="text"
                    value={formData.branchCode}
                    onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
                    placeholder={isRTL ? 'مثال: 123456' : 'Example: 123456'}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <Building2 className="w-4 h-4 text-sky-500" />
                    {isRTL ? 'العلامة (BrandId)' : 'Brand Id'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: Number(e.target.value) || 1 })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <CheckCircle className="w-4 h-4 text-sky-500" />
                    {isRTL ? 'الحالة' : 'Status'}
                  </label>
                  <select
                    value={formData.status ? '1' : '0'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value === '1' })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                  >
                    <option value="1">{isRTL ? 'نشط' : 'Active'}</option>
                    <option value="0">{isRTL ? 'موقوف' : 'Inactive'}</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-sm font-medium"
                  disabled={saving}
                >
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold flex items-center gap-2 disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingBranch ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


