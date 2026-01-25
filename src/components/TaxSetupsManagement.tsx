import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Receipt, Loader2, X } from 'lucide-react';
import { taxSetupsApi, TaxSetup, CreateTaxSetupData, accountsApi, ApiAccount } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface TaxSetupsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function TaxSetupsManagement({ language, isDarkMode, onClose }: TaxSetupsManagementProps) {
  const [taxSetups, setTaxSetups] = useState<TaxSetup[]>([]);
  const [accounts, setAccounts] = useState<ApiAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTaxSetup, setEditingTaxSetup] = useState<TaxSetup | null>(null);
  const [taxSetupToDelete, setTaxSetupToDelete] = useState<TaxSetup | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateTaxSetupData>({
    taxCode: '',
    taxType: 'Sales',
    accountId: 0,
    taxRate: 0,
    isActive: true,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
    createdBy: '',
    notes: '',
  });

  const isRTL = language === 'ar';

  // جلب الحسابات
  useEffect(() => {
    const loadAccounts = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoadingAccounts(false);
        return;
      }
      setLoadingAccounts(true);
      try {
        const data = await accountsApi.getAll();
        setAccounts(data);
        console.log('✅ Accounts loaded successfully for TaxSetupsManagement:', data);
      } catch (e: any) {
        console.error('Error loading accounts for TaxSetupsManagement:', e);
        setError(isRTL ? 'فشل في جلب الحسابات.' : 'Failed to load accounts.');
      } finally {
        setLoadingAccounts(false);
      }
    };
    loadAccounts();
  }, []);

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
        const data = await taxSetupsApi.getAll();
        setTaxSetups(data);
      } catch (e: any) {
        console.error('Error loading tax setups:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب إعدادات الضرائب من الخادم' : 'Failed to load tax setups from server');
        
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

  const filtered = taxSetups.filter((t) => {
    const term = searchTerm.toLowerCase();
    return (
      t.taxCode.toLowerCase().includes(term) ||
      t.taxType.toLowerCase().includes(term) ||
      (t.notes || '').toLowerCase().includes(term)
    );
  });

  const resetForm = () => {
    setEditingTaxSetup(null);
    setFormData({
      taxCode: '',
      taxType: 'Sales',
      accountId: 0,
      taxRate: 0,
      isActive: true,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      createdBy: '',
      notes: '',
    });
  };

  const handleNew = () => {
    resetForm();
    setShowForm(true);
    setError(null);
  };

  const handleEdit = (taxSetup: TaxSetup) => {
    setEditingTaxSetup(taxSetup);
    setFormData({
      taxCode: taxSetup.taxCode,
      taxType: taxSetup.taxType,
      accountId: taxSetup.accountId,
      taxRate: taxSetup.taxRate,
      isActive: taxSetup.isActive,
      startDate: taxSetup.startDate.split('T')[0],
      endDate: taxSetup.endDate.split('T')[0],
      createdBy: taxSetup.createdBy || '',
      notes: taxSetup.notes || '',
    });
    setShowForm(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // التحقق من الحقول المطلوبة
    if (!formData.taxCode?.trim()) {
      setError(isRTL ? 'رمز الضريبة مطلوب' : 'Tax code is required');
      return;
    }
    if (!formData.accountId || formData.accountId === 0) {
      setError(isRTL ? 'الحساب مطلوب' : 'Account is required');
      return;
    }
    if (formData.taxRate === undefined || formData.taxRate === null || formData.taxRate < 0) {
      setError(isRTL ? 'معدل الضريبة مطلوب ويجب أن يكون أكبر من أو يساوي صفر' : 'Tax rate is required and must be greater than or equal to zero');
      return;
    }
    if (!formData.startDate || formData.startDate.trim() === '') {
      setError(isRTL ? 'تاريخ البداية مطلوب' : 'Start date is required');
      return;
    }
    if (!formData.endDate || formData.endDate.trim() === '') {
      setError(isRTL ? 'تاريخ النهاية مطلوب' : 'End date is required');
      return;
    }

    // التحقق من أن تاريخ النهاية بعد تاريخ البداية
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    
    if (endDate <= startDate) {
      setError(isRTL ? 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية (لا يمكن أن يكونا متساويين)' : 'End date must be after start date (cannot be equal)');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const cleanData: CreateTaxSetupData = {
        taxCode: formData.taxCode.trim(),
        taxType: formData.taxType,
        accountId: Number(formData.accountId),
        taxRate: Number(formData.taxRate),
        isActive: formData.isActive !== undefined ? formData.isActive : true,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        createdBy: formData.createdBy || '',
        notes: formData.notes || '',
      };

      if (editingTaxSetup) {
        const updated = await taxSetupsApi.update(editingTaxSetup.taxSetupId, cleanData);
        setTaxSetups((prev) => prev.map(t => t.taxSetupId === editingTaxSetup.taxSetupId ? updated : t));
        setShowForm(false);
        setEditingTaxSetup(null);
        resetForm();
        toast.updateSuccess(isRTL ? 'إعداد الضريبة' : 'Tax Setup');
      } else {
        const created = await taxSetupsApi.create(cleanData);
        setTaxSetups((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'إعداد الضريبة' : 'Tax Setup');
      }
    } catch (e: any) {
      console.error('Error saving tax setup:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ إعداد الضريبة' : 'Failed to save tax setup');
      
      if (errorMsg.includes('StartDate must be before EndDate') || errorMsg.includes('تاريخ البداية يجب أن يكون قبل تاريخ النهاية')) {
        errorMsg = isRTL 
          ? 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية. يرجى التحقق من التواريخ.'
          : 'Start date must be before end date. Please check the dates.';
      } else if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL 
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      }
      
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (taxSetup: TaxSetup) => {
    setTaxSetupToDelete(taxSetup);
  };

  const handleDeleteConfirm = async () => {
    if (!taxSetupToDelete) return;

    setDeleting(taxSetupToDelete.taxSetupId);
    setError(null);

    try {
      await taxSetupsApi.delete(taxSetupToDelete.taxSetupId);
      setTaxSetups((prev) => prev.filter(t => t.taxSetupId !== taxSetupToDelete.taxSetupId));
      setTaxSetupToDelete(null);
      toast.deleteSuccess(isRTL ? 'إعداد الضريبة' : 'Tax Setup');
    } catch (e: any) {
      console.error('Error deleting tax setup:', e);
      setError(e?.message || (isRTL ? 'فشل في حذف إعداد الضريبة' : 'Failed to delete tax setup'));
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US');
    } catch {
      return dateString;
    }
  };

  const getAccountName = (accountId: number) => {
    const account = accounts.find(a => a.accId === accountId);
    if (account) {
      return isRTL ? account.accDescAr || account.accDescEn : account.accDescEn || account.accDescAr;
    }
    return `${isRTL ? 'الحساب' : 'Account'} ${accountId}`;
  };

  return (
    <div className={`fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center p-4 ${isRTL ? 'text-right' : 'text-left'}`}>
      <div className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Receipt className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{isRTL ? 'إدارة الضرائب' : 'Tax Setups Management'}</h2>
                <p className="text-blue-100 text-sm mt-1">
                  {isRTL ? 'إدارة إعدادات الضرائب للمبيعات والمشتريات' : 'Manage tax setups for sales and purchases'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Search and Actions */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5`} />
              <input
                type="text"
                placeholder={isRTL ? 'بحث في الضرائب...' : 'Search tax setups...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full ${isRTL ? 'pr-10' : 'pl-10'} py-2 px-4 rounded-lg border ${
                  isDarkMode 
                    ? 'bg-slate-800 border-slate-700 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
            </div>
            <button
              onClick={handleNew}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {isRTL ? 'إضافة جديد' : 'Add New'}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : (
            /* Table */
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={`border-b ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                    <th className={`px-6 py-3 text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'رمز الضريبة' : 'Tax Code'}
                    </th>
                    <th className={`px-6 py-3 text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'نوع الضريبة' : 'Tax Type'}
                    </th>
                    <th className={`px-6 py-3 text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'الحساب' : 'Account'}
                    </th>
                    <th className={`px-6 py-3 text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'معدل الضريبة (%)' : 'Tax Rate (%)'}
                    </th>
                    <th className={`px-6 py-3 text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'تاريخ البداية' : 'Start Date'}
                    </th>
                    <th className={`px-6 py-3 text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'تاريخ النهاية' : 'End Date'}
                    </th>
                    <th className={`px-6 py-3 text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'الحالة' : 'Status'}
                    </th>
                    <th className={`px-6 py-3 text-sm font-semibold ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'الإجراءات' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className={`px-6 py-8 text-center ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                        {isRTL ? 'لا توجد إعدادات ضرائب' : 'No tax setups found'}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((taxSetup) => (
                      <tr
                        key={taxSetup.taxSetupId}
                        className={`border-b ${isDarkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-gray-200 hover:bg-gray-50'} transition-colors`}
                      >
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200 font-medium">
                          {taxSetup.taxCode}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                          {taxSetup.taxType === 'Sales' ? (isRTL ? 'مبيعات' : 'Sales') : (isRTL ? 'مشتريات' : 'Purchases')}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                          {loadingAccounts ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            getAccountName(taxSetup.accountId)
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                          {taxSetup.taxRate}%
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                          {formatDate(taxSetup.startDate)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                          {formatDate(taxSetup.endDate)}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            taxSetup.isActive 
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' 
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                          }`}>
                            {taxSetup.isActive ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'غير نشط' : 'Inactive')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(taxSetup)}
                              className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                              title={isRTL ? 'تعديل' : 'Edit'}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(taxSetup)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                              title={isRTL ? 'حذف' : 'Delete'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add/Edit Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
                <h3 className="text-2xl font-bold">
                  {editingTaxSetup 
                    ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة الضرائب' : 'Tax Setups Management')
                    : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة الضرائب' : 'Tax Setups Management')
                  }
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Tax Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'رمز الضريبة *' : 'Tax Code *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.taxCode}
                    onChange={(e) => setFormData({ ...formData, taxCode: e.target.value })}
                    placeholder={isRTL ? 'مثال: input, output' : 'Example: input, output'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Tax Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'نوع الضريبة *' : 'Tax Type *'}
                  </label>
                  <select
                    required
                    value={formData.taxType}
                    onChange={(e) => setFormData({ ...formData, taxType: e.target.value as 'Sales' | 'Purchases' })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Sales">{isRTL ? 'مبيعات' : 'Sales'}</option>
                    <option value="Purchases">{isRTL ? 'مشتريات' : 'Purchases'}</option>
                  </select>
                </div>

                {/* Account */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الحساب *' : 'Account *'}
                  </label>
                  {loadingAccounts ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm text-gray-500">{isRTL ? 'جاري تحميل الحسابات...' : 'Loading accounts...'}</span>
                    </div>
                  ) : (
                    <select
                      required
                      value={formData.accountId}
                      onChange={(e) => setFormData({ ...formData, accountId: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="0">{isRTL ? 'اختر الحساب' : 'Select Account'}</option>
                      {accounts.map((account) => (
                        <option key={account.accId} value={account.accId}>
                          {isRTL ? account.accDescAr || account.accDescEn : account.accDescEn || account.accDescAr} ({account.accCode})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Tax Rate */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'معدل الضريبة (%) *' : 'Tax Rate (%) *'}
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.taxRate}
                    onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                    placeholder={isRTL ? 'مثال: 15' : 'Example: 15'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Start Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'تاريخ البداية *' : 'Start Date *'}
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => {
                      const newStartDate = e.target.value;
                      setFormData({ ...formData, startDate: newStartDate });
                      // إذا كان تاريخ النهاية قبل تاريخ البداية الجديد، قم بتحديثه
                      if (formData.endDate && new Date(formData.endDate) <= new Date(newStartDate)) {
                        const newEndDate = new Date(newStartDate);
                        newEndDate.setDate(newEndDate.getDate() + 1);
                        setFormData(prev => ({ ...prev, startDate: newStartDate, endDate: newEndDate.toISOString().split('T')[0] }));
                      }
                    }}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* End Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'تاريخ النهاية *' : 'End Date *'}
                  </label>
                  <input
                    type="date"
                    required
                    min={formData.startDate}
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Is Active */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.isActive || false}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-5 h-5 rounded"
                  />
                  <label className="text-sm font-medium text-gray-700 dark:text-slate-200">
                    {isRTL ? 'نشط' : 'Active'}
                  </label>
                </div>

                {/* Created By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'أنشأ بواسطة' : 'Created By'}
                  </label>
                  <input
                    type="text"
                    value={formData.createdBy}
                    onChange={(e) => setFormData({ ...formData, createdBy: e.target.value })}
                    placeholder={isRTL ? 'اسم المستخدم' : 'User name'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'ملاحظات' : 'Notes'}
                  </label>
                  <textarea
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder={isRTL ? 'ملاحظات إضافية...' : 'Additional notes...'}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
                    {error}
                  </div>
                )}

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      resetForm();
                      setError(null);
                    }}
                    className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                      saving
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                    }`}
                  >
                    {saving ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {isRTL ? 'جاري الحفظ...' : 'Saving...'}
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        {isRTL ? 'حفظ' : 'Save'}
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        {taxSetupToDelete && (
          <ConfirmDialog
            isOpen={true}
            onClose={() => setTaxSetupToDelete(null)}
            onConfirm={handleDeleteConfirm}
            title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
            message={isRTL
              ? `هل أنت متأكد من حذف إعداد الضريبة "${taxSetupToDelete.taxCode}"؟`
              : `Are you sure you want to delete tax setup "${taxSetupToDelete.taxCode}"?`
            }
            confirmText={isRTL ? 'حذف' : 'Delete'}
            cancelText={isRTL ? 'إلغاء' : 'Cancel'}
            confirmButtonColor="red"
            isLoading={deleting === taxSetupToDelete.taxSetupId}
          />
        )}
      </div>
    </div>
  );
}










