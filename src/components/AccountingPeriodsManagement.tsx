import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Calendar, Loader2, X } from 'lucide-react';
import { accountingPeriodsApi, AccountingPeriod, CreateAccountingPeriodData } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface AccountingPeriodsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function AccountingPeriodsManagement({ language, isDarkMode, onClose }: AccountingPeriodsManagementProps) {
  const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<AccountingPeriod | null>(null);
  const [periodToDelete, setPeriodToDelete] = useState<AccountingPeriod | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateAccountingPeriodData>({
    periodName: '',
    startDate: '',
    endDate: '',
    isClosed: false,
    fiscalYear: new Date().getFullYear(),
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
        const data = await accountingPeriodsApi.getAll();
        setPeriods(data);
      } catch (e: any) {
        console.error('Error loading accounting periods:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب الفترات المالية من الخادم' : 'Failed to load accounting periods from server');
        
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

  const filtered = periods.filter((period) => {
    const term = searchTerm.toLowerCase();
    return (
      period.periodName.toLowerCase().includes(term) ||
      period.fiscalYear.toString().includes(term) ||
      period.startDate.toLowerCase().includes(term) ||
      period.endDate.toLowerCase().includes(term)
    );
  });

  const resetForm = () => {
    setEditingPeriod(null);
    const currentYear = new Date().getFullYear();
    setFormData({
      periodName: '',
      startDate: '',
      endDate: '',
      isClosed: false,
      fiscalYear: currentYear, // سيتم تحديثه تلقائياً من تاريخ البداية
    });
  };

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString(isRTL ? 'ar-SA' : 'en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.periodName?.trim() || !formData.startDate || !formData.endDate) {
      setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    // التحقق من أن تاريخ النهاية بعد تاريخ البداية (وليس مساوياً)
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    
    // إزالة الوقت من التواريخ للمقارنة الصحيحة
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    
    if (endDate <= startDate) {
      setError(isRTL ? 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية (لا يمكن أن يكونا متساويين)' : 'End date must be after start date (cannot be equal)');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // حساب السنة المالية من تاريخ البداية
      const startDateObj = new Date(formData.startDate);
      const calculatedFiscalYear = startDateObj.getFullYear();
      
      // تحويل التواريخ إلى ISO format
      const cleanData: CreateAccountingPeriodData = {
        periodName: formData.periodName.trim(),
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        isClosed: formData.isClosed !== undefined ? formData.isClosed : false,
        fiscalYear: calculatedFiscalYear, // استخدام السنة المحسوبة من تاريخ البداية
      };
      
      console.log('📅 Calculated fiscal year from start date:', calculatedFiscalYear);

      console.log('📝 Submitting accounting period data:', cleanData);

      if (editingPeriod) {
        if (editingPeriod.periodId === undefined || editingPeriod.periodId === null) {
          throw new Error(isRTL ? 'معرف الفترة المالية غير موجود' : 'Accounting period ID not found');
        }
        
        console.log(`📝 Updating accounting period with ID: ${editingPeriod.periodId}`);
        const updated = await accountingPeriodsApi.update(editingPeriod.periodId, cleanData);
        setPeriods((prev) => prev.map(p => p.periodId === editingPeriod.periodId ? updated : p));
        setShowForm(false);
        setEditingPeriod(null);
        resetForm();
        toast.updateSuccess(isRTL ? 'الفترة المحاسبية' : 'Accounting Period');
      } else {
        const created = await accountingPeriodsApi.create(cleanData);
        setPeriods((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'الفترة المحاسبية' : 'Accounting Period');
      }
    } catch (e: any) {
      console.error('❌ Error saving accounting period:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات الفترة المالية' : 'Failed to save accounting period');
      
      if (errorMsg.includes('Fiscal year') && errorMsg.includes('not found')) {
        errorMsg = isRTL 
          ? 'السنة المالية غير موجودة في النظام. يرجى التأكد من أن السنة المالية موجودة قبل إنشاء الفترة المالية.'
          : 'Fiscal year not found in the system. Please ensure the fiscal year exists before creating the accounting period.';
      } else if (errorMsg.includes('StartDate must be before EndDate') || errorMsg.includes('تاريخ البداية يجب أن يكون قبل تاريخ النهاية')) {
        errorMsg = isRTL 
          ? 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية. يرجى التحقق من التواريخ.'
          : 'Start date must be before end date. Please check the dates.';
      } else if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL 
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      } else if (errorMsg.includes('already exists') || errorMsg.includes('موجود')) {
        errorMsg = isRTL 
          ? 'الفترة المالية موجودة بالفعل. يرجى التحقق من البيانات وإعادة المحاولة.'
          : 'Accounting period already exists. Please check the data and try again.';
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

  const handleDeleteClick = (period: AccountingPeriod) => {
    setPeriodToDelete(period);
    setError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!periodToDelete || (periodToDelete.periodId === undefined || periodToDelete.periodId === null)) {
      setError(isRTL ? 'معرف الفترة المالية غير موجود' : 'Accounting period ID not found');
      setPeriodToDelete(null);
      return;
    }

    const periodIdToDelete = periodToDelete.periodId;
    
    setDeleting(periodIdToDelete);
    setError(null);
    
    try {
      await accountingPeriodsApi.delete(periodIdToDelete);
      setPeriods((prev) => prev.filter(p => p.periodId !== periodIdToDelete));
      setPeriodToDelete(null);
      toast.deleteSuccess(isRTL ? 'الفترة المحاسبية' : 'Accounting Period');
    } catch (e: any) {
      console.error('Error deleting accounting period:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف الفترة المالية' : 'Failed to delete accounting period');
      
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('404') || errorMsg.includes('not found')) {
        errorMsg = isRTL 
          ? 'الفترة المالية غير موجودة في الخادم. لم يتم الحذف.'
          : 'Accounting period not found on server. Deletion failed.';
      }
      
      setError(errorMsg);
      setTimeout(() => {
        setPeriodToDelete(null);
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
                <Calendar className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'إدارة الفترات المالية' : 'Accounting Periods Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إضافة وتعديل الفترات المالية في نظام KAYAN ERP'
                    : 'Add and manage accounting periods in KAYAN ERP system'}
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
                    placeholder={isRTL ? 'بحث بالاسم، السنة، التاريخ...' : 'Search by name, year, date...'}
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
                  <span className="text-sm">{isRTL ? 'جاري تحميل الفترات المالية...' : 'Loading accounting periods...'}</span>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                    <Calendar className="w-8 h-8 text-gray-400" />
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
                          {isRTL ? 'اسم الفترة' : 'Period Name'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'السنة المالية' : 'Fiscal Year'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'تاريخ البداية' : 'Start Date'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'تاريخ النهاية' : 'End Date'}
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
                      {filtered.map((period, idx) => (
                        <tr key={period.periodId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-lg bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300">
                                <Calendar className="w-4 h-4" />
                              </div>
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {period.periodName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            {period.fiscalYear}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            {formatDate(period.startDate)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            {formatDate(period.endDate)}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              period.isClosed 
                                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' 
                                : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            }`}>
                              {period.isClosed ? (isRTL ? 'مغلقة' : 'Closed') : (isRTL ? 'مفتوحة' : 'Open')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingPeriod(period);
                                  setFormData({
                                    periodName: period.periodName,
                                    startDate: formatDate(period.startDate),
                                    endDate: formatDate(period.endDate),
                                    isClosed: period.isClosed,
                                    fiscalYear: period.fiscalYear,
                                  });
                                  setShowForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'تعديل' : 'Edit'}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(period)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'حذف' : 'Delete'}
                                disabled={deleting === period.periodId}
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
                  {editingPeriod 
                    ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة الفترات المالية' : 'Accounting Periods Management')
                    : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة الفترات المالية' : 'Accounting Periods Management')
                  }
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* اسم الفترة - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم الفترة المالية' : 'Period Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.periodName}
                    onChange={(e) => setFormData({ ...formData, periodName: e.target.value })}
                    placeholder={isRTL ? 'مثال: 2025 الفترة السنوية' : 'Example: 2025 Annual Period'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* السنة المالية - للعرض فقط (تُحسب تلقائياً من تاريخ البداية) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'السنة المالية' : 'Fiscal Year'} <span className="text-gray-500 text-xs">({isRTL ? 'محسوبة تلقائياً' : 'Auto-calculated'})</span>
                  </label>
                  <input
                    type="number"
                    readOnly
                    value={formData.startDate ? new Date(formData.startDate).getFullYear() : formData.fiscalYear}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed"
                    title={isRTL ? 'السنة المالية تُحسب تلقائياً من تاريخ البداية' : 'Fiscal year is automatically calculated from start date'}
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                    {isRTL ? 'السنة المالية تُحسب تلقائياً من تاريخ البداية' : 'Fiscal year is automatically calculated from start date'}
                  </p>
                </div>

                {/* تاريخ البداية - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'تاريخ البداية' : 'Start Date'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => {
                      const newStartDate = e.target.value;
                      // إذا كان تاريخ النهاية أقل من أو يساوي تاريخ البداية الجديد، قم بتحديثه
                      if (formData.endDate && newStartDate && formData.endDate <= newStartDate) {
                        const minEndDate = new Date(newStartDate);
                        minEndDate.setDate(minEndDate.getDate() + 1);
                        setFormData({ 
                          ...formData, 
                          startDate: newStartDate,
                          endDate: minEndDate.toISOString().split('T')[0]
                        });
                      } else {
                        setFormData({ ...formData, startDate: newStartDate });
                      }
                    }}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* تاريخ النهاية - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'تاريخ النهاية' : 'End Date'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    min={formData.startDate ? (() => {
                      // تعيين min لتاريخ البداية + يوم واحد (لأن API يتطلب أن يكون بعد وليس مساوياً)
                      const minDate = new Date(formData.startDate);
                      minDate.setDate(minDate.getDate() + 1);
                      return minDate.toISOString().split('T')[0];
                    })() : undefined}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  {formData.startDate && formData.endDate && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                      {isRTL ? 'يجب أن يكون تاريخ النهاية بعد تاريخ البداية' : 'End date must be after start date'}
                    </p>
                  )}
                </div>

                {/* الحالة */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الحالة' : 'Status'}
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isClosed}
                      onChange={(e) => setFormData({ ...formData, isClosed: e.target.checked })}
                      className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-slate-200">
                      {isRTL ? 'مغلقة' : 'Closed'}
                    </span>
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingPeriod ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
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
        {periodToDelete && (
          <ConfirmDialog
            isOpen={!!periodToDelete}
            onClose={() => setPeriodToDelete(null)}
            onConfirm={handleDeleteConfirm}
            title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
            message={
              isRTL
                ? `هل أنت متأكد من حذف الفترة المالية "${periodToDelete.periodName}" (${periodToDelete.fiscalYear})؟`
                : `Are you sure you want to delete the accounting period "${periodToDelete.periodName}" (${periodToDelete.fiscalYear})?`
            }
            confirmText={isRTL ? 'حذف' : 'Delete'}
            cancelText={isRTL ? 'إلغاء' : 'Cancel'}
            confirmButtonColor="red"
            isLoading={deleting === periodToDelete.periodId}
            isRTL={isRTL}
            icon={<Trash2 className="w-6 h-6" />}
          />
        )}
      </div>
    </div>
  );
}

