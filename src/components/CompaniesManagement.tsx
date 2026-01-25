import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Building2, Loader2, X, Globe } from 'lucide-react';
import { companiesApi, Company, CreateCompanyData } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface CompaniesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function CompaniesManagement({ language, isDarkMode, onClose }: CompaniesManagementProps) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateCompanyData>({
    companyArName: '',
    companyEnName: '',
    websiteAddress: '',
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
        const data = await companiesApi.getAll();
        setCompanies(data);
      } catch (e: any) {
        console.error('Error loading companies:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب الشركات من الخادم' : 'Failed to load companies from server');
        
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

  const filtered = companies.filter((c) => {
    const term = searchTerm.toLowerCase();
    return (
      c.companyArName.toLowerCase().includes(term) ||
      c.companyEnName.toLowerCase().includes(term) ||
      (c.websiteAddress || '').toLowerCase().includes(term)
    );
  });

  const resetForm = () => {
    setEditingCompany(null);
    setFormData({
      companyArName: '',
      companyEnName: '',
      websiteAddress: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyArName?.trim() || !formData.companyEnName?.trim()) {
      setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // تنظيف البيانات قبل الإرسال
      const cleanData: CreateCompanyData = {
        companyArName: formData.companyArName.trim(),
        companyEnName: formData.companyEnName.trim(),
        websiteAddress: formData.websiteAddress?.trim() || '',
      };

      console.log('📝 Submitting company data:', cleanData);

      if (editingCompany) {
        // تحديث شركة موجودة
        // التحقق من أن ID موجود (يمكن أن يكون 0، لذا نتحقق من undefined/null فقط)
        if (editingCompany.companyId === undefined || editingCompany.companyId === null) {
          throw new Error(isRTL ? 'معرف الشركة غير موجود' : 'Company ID not found');
        }
        
        console.log(`📝 Updating company with ID: ${editingCompany.companyId}`);
        const updated = await companiesApi.update(editingCompany.companyId, cleanData);
        setCompanies((prev) => prev.map(c => c.companyId === editingCompany.companyId ? updated : c));
        setShowForm(false);
        setEditingCompany(null);
        resetForm();
        toast.updateSuccess(isRTL ? 'الشركة' : 'Company');
        toast.updateSuccess(isRTL ? 'الشركة' : 'Company');
      } else {
        // إنشاء شركة جديدة
        const created = await companiesApi.create(cleanData);
        setCompanies((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'الشركة' : 'Company');
        toast.addSuccess(isRTL ? 'الشركة' : 'Company');
      }
    } catch (e: any) {
      console.error('❌ Error saving company:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات الشركة' : 'Failed to save company');
      
      // معالجة أخطاء محددة
      if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL 
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      } else if (errorMsg.includes('already exists') || errorMsg.includes('موجود')) {
        errorMsg = isRTL 
          ? 'الشركة موجودة بالفعل. يرجى التحقق من البيانات وإعادة المحاولة.'
          : 'Company already exists. Please check the data and try again.';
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

  const handleDeleteClick = (company: Company) => {
    setCompanyToDelete(company);
    setError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!companyToDelete || (companyToDelete.companyId === undefined || companyToDelete.companyId === null)) {
      setError(isRTL ? 'معرف الشركة غير موجود' : 'Company ID not found');
      setCompanyToDelete(null);
      return;
    }

    const companyIdToDelete = companyToDelete.companyId;
    
    setDeleting(companyIdToDelete);
    setError(null);
    
    try {
      await companiesApi.delete(companyIdToDelete);
      // إزالة الشركة من القائمة
      setCompanies((prev) => prev.filter(c => c.companyId !== companyIdToDelete));
      toast.deleteSuccess(isRTL ? 'الشركة' : 'Company');
      // إغلاق الـ dialog بعد الحذف الناجح
      setCompanyToDelete(null);
    } catch (e: any) {
      console.error('Error deleting company:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف الشركة' : 'Failed to delete company');
      
      // رسائل خطأ أوضح
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('404') || errorMsg.includes('not found')) {
        // في حالة 404، الشركة غير موجودة في الخادم - نعرض رسالة خطأ فقط
        errorMsg = isRTL 
          ? 'الشركة غير موجودة في الخادم. لم يتم الحذف.'
          : 'Company not found on server. Deletion failed.';
        // لا نحذف الشركة من القائمة المحلية في حالة 404
      }
      
      setError(errorMsg);
      // إغلاق الـ dialog بعد ثانيتين لعرض رسالة الخطأ
      setTimeout(() => {
        setCompanyToDelete(null);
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
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Building2 className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'إدارة بيانات الشركة' : 'Company Data Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إضافة وتعديل بيانات الشركة في نظام KAYAN ERP'
                    : 'Add and manage company data in KAYAN ERP system'}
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
                    placeholder={isRTL ? 'بحث باسم الشركة، الموقع...' : 'Search by company name, website...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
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
                  <span className="text-sm">{isRTL ? 'جاري تحميل الشركات...' : 'Loading companies...'}</span>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                    <Building2 className="w-8 h-8 text-gray-400" />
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
                          {isRTL ? 'الاسم بالعربية' : 'Arabic Name'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الاسم بالإنجليزية' : 'English Name'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الموقع الإلكتروني' : 'Website'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الإجراءات' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                      {filtered.map((c, idx) => (
                        <tr key={c.companyId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                                <Building2 className="w-4 h-4" />
                              </div>
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {c.companyArName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-gray-700 dark:text-slate-200">
                            {c.companyEnName}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {c.websiteAddress ? (
                              <div className="flex items-center gap-2">
                                <Globe className="w-4 h-4 text-gray-400" />
                                <a
                                  href={c.websiteAddress.startsWith('http') ? c.websiteAddress : `https://${c.websiteAddress}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 dark:text-blue-400 hover:underline"
                                >
                                  {c.websiteAddress}
                                </a>
                              </div>
                            ) : (
                              <span className="text-gray-400 dark:text-slate-500">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingCompany(c);
                                  setFormData({
                                    companyArName: c.companyArName,
                                    companyEnName: c.companyEnName,
                                    websiteAddress: c.websiteAddress || '',
                                  });
                                  setShowForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'تعديل' : 'Edit'}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(c)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'حذف' : 'Delete'}
                                disabled={deleting === c.companyId}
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
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">
                <h3 className="text-2xl font-bold">
                  {editingCompany 
                    ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة بيانات الشركة' : 'Company Data Management')
                    : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة بيانات الشركة' : 'Company Data Management')
                  }
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* الاسم بالعربية - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الاسم بالعربية' : 'Arabic Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.companyArName}
                    onChange={(e) => setFormData({ ...formData, companyArName: e.target.value })}
                    placeholder={isRTL ? 'مثال: شركة كيان للتجارة' : 'Example: Kayan Trading Company'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* الاسم بالإنجليزية - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الاسم بالإنجليزية' : 'English Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.companyEnName}
                    onChange={(e) => setFormData({ ...formData, companyEnName: e.target.value })}
                    placeholder={isRTL ? 'Example: Kayan Trading Company' : 'Example: Kayan Trading Company'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* الموقع الإلكتروني - حقل اختياري */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الموقع الإلكتروني' : 'Website Address'}
                  </label>
                  <input
                    type="url"
                    value={formData.websiteAddress}
                    onChange={(e) => setFormData({ ...formData, websiteAddress: e.target.value })}
                    placeholder={isRTL ? 'مثال: www.kayan.com' : 'Example: www.kayan.com'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingCompany ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
        {companyToDelete && (
          <ConfirmDialog
            isOpen={!!companyToDelete}
            onClose={() => setCompanyToDelete(null)}
            onConfirm={handleDeleteConfirm}
            title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
            message={
              isRTL
                ? `هل أنت متأكد من حذف الشركة "${companyToDelete.companyArName}" (${companyToDelete.companyEnName})؟`
                : `Are you sure you want to delete the company "${companyToDelete.companyArName}" (${companyToDelete.companyEnName})?`
            }
            confirmText={isRTL ? 'حذف' : 'Delete'}
            cancelText={isRTL ? 'إلغاء' : 'Cancel'}
            confirmButtonColor="red"
            isLoading={deleting === companyToDelete.companyId}
            isRTL={isRTL}
            icon={<Trash2 className="w-6 h-6" />}
          />
        )}
      </div>
    </div>
  );
}

