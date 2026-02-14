import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, CreditCard, Loader2, X, CheckCircle, AlertCircle } from 'lucide-react';
import { paymentTypesApi, PaymentType, CreatePaymentTypeData, accountsApi, Account } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';
import { useAuth } from '../contexts/AuthContext';

interface PaymentMethodsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function PaymentMethodsManagement({ language, isDarkMode, onClose }: PaymentMethodsManagementProps) {
  const { user } = useAuth();
  
  // --- State ---
  const [paymentTypes, setPaymentTypes] = useState<PaymentType[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPaymentType, setEditingPaymentType] = useState<PaymentType | null>(null);
  const [paymentTypeToDelete, setPaymentTypeToDelete] = useState<PaymentType | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreatePaymentTypeData>({
    paymentTypeName: '',
    defaultAccountId: undefined,
  });
  /** الفئة المختارة من قائمة نوع الدفع - منفصلة عن الاسم حتى يبقى الاختيار ظاهراً */
  const [selectedCategory, setSelectedCategory] = useState<string>('other');

  const isRTL = language === 'ar';

  const getPaymentCategoryFromName = (name: string): string => {
    const n = (name || '').toLowerCase();
    if (n.includes('نقد') || n.includes('cash')) return 'cash';
    if (n.includes('بنك') || n.includes('bank')) return 'bank';
    if (n.includes('بطاقة') || n.includes('card')) return 'card';
    if (n.includes('شيك') || n.includes('check')) return 'check';
    if (n.includes('تحويل') || n.includes('transfer')) return 'transfer';
    return 'other';
  };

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
        setLoadingAccounts(false);
        return;
      }

      setLoading(true);
      setLoadingAccounts(true);
      setError(null);
      try {
        const [paymentTypesData, accountsData] = await Promise.all([
          paymentTypesApi.getAll(),
          accountsApi.getAll()
        ]);
        setPaymentTypes(paymentTypesData);
        setAccounts(accountsData);
      } catch (e: any) {
        console.error('Error loading data:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب البيانات من الخادم' : 'Failed to load data from server');
        
        if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
          errorMsg = isRTL 
            ? 'خطأ في المصادقة (401). التوكن منتهي الصلاحية أو غير صالح. يرجى تسجيل الدخول مرة أخرى.'
            : 'Authentication error (401). Token expired or invalid. Please login again.';
        }
        
        setError(errorMsg);
        toast.loadError(isRTL ? 'فشل في جلب طرق الدفع' : 'Failed to load payment types');
      } finally {
        setLoading(false);
        setLoadingAccounts(false);
      }
    };

    load();
  }, [isRTL]);

  // --- Helpers ---
  const filtered = paymentTypes.filter((pt) => {
    const term = searchTerm.toLowerCase();
    return (
      pt.paymentTypeName.toLowerCase().includes(term) ||
      (pt.paymentTypeId.toString().includes(term))
    );
  });

  const getAccountName = (accountId?: number): string => {
    if (!accountId) return isRTL ? 'غير محدد' : 'Not specified';
    const account = accounts.find(a => a.accId === accountId);
    return account ? account.accName : (isRTL ? 'غير محدد' : 'Not specified');
  };

  const resetForm = () => {
    setEditingPaymentType(null);
    setFormData({
      paymentTypeName: '',
      defaultAccountId: undefined,
    });
    setSelectedCategory('other');
  };

  // --- Handlers ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.paymentTypeName?.trim()) {
      setError(isRTL ? 'يرجى إدخال اسم طريقة الدفع' : 'Please enter payment type name');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (editingPaymentType) {
        await paymentTypesApi.update(editingPaymentType.paymentTypeId, formData);
        toast.updateSuccess(isRTL ? 'طريقة الدفع' : 'Payment Type');
      } else {
        await paymentTypesApi.create(formData);
        toast.addSuccess(isRTL ? 'طريقة الدفع' : 'Payment Type');
      }

      // إعادة تحميل البيانات
      const data = await paymentTypesApi.getAll();
      setPaymentTypes(data);
      resetForm();
      setShowForm(false);
    } catch (err: any) {
      console.error('Error saving payment type:', err);
      const errorMsg = err?.message || (isRTL ? 'فشل في حفظ طريقة الدفع' : 'Failed to save payment type');
      setError(errorMsg);
      toast.saveError(isRTL ? 'طريقة الدفع' : 'Payment Type');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (paymentType: PaymentType) => {
    setEditingPaymentType(paymentType);
    setFormData({
      paymentTypeName: paymentType.paymentTypeName,
      defaultAccountId: paymentType.defaultAccountId,
    });
    setSelectedCategory(getPaymentCategoryFromName(paymentType.paymentTypeName));
    setShowForm(true);
  };

  const handleDeleteClick = (paymentType: PaymentType) => {
    setPaymentTypeToDelete(paymentType);
  };

  const handleDeleteConfirm = async () => {
    if (!paymentTypeToDelete) return;

    setDeleting(paymentTypeToDelete.paymentTypeId);
    try {
      await paymentTypesApi.delete(paymentTypeToDelete.paymentTypeId);
      toast.deleteSuccess(isRTL ? 'طريقة الدفع' : 'Payment Type');
      
      // إعادة تحميل البيانات
      const data = await paymentTypesApi.getAll();
      setPaymentTypes(data);
      setPaymentTypeToDelete(null);
    } catch (err: any) {
      console.error('Error deleting payment type:', err);
      toast.deleteError(isRTL ? 'طريقة الدفع' : 'Payment Type');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <div className={`min-h-screen ${isDarkMode ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-gradient-to-br from-slate-50 via-white to-slate-50'} p-6`}>
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-2`}>
                {isRTL ? 'إدارة طرق الدفع' : 'Payment Methods Management'}
              </h1>
              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                {isRTL ? 'إدارة وإضافة طرق الدفع المختلفة في النظام' : 'Manage and add different payment methods in the system'}
              </p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                isDarkMode
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/20'
              }`}
            >
              <Plus className="w-5 h-5" />
              {isRTL ? 'إضافة طريقة دفع' : 'Add Payment Method'}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className={`mb-4 p-4 rounded-lg ${isDarkMode ? 'bg-red-900/30 border border-red-700' : 'bg-red-50 border border-red-200'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-red-300' : 'text-red-700'}`}>{error}</p>
            </div>
          )}

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 transform -translate-y-1/2 w-5 h-5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
              <input
                type="text"
                placeholder={isRTL ? 'ابحث عن طريقة دفع...' : 'Search payment method...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full ${isRTL ? 'pr-12' : 'pl-12'} py-3 rounded-xl border-2 ${
                  isDarkMode
                    ? 'bg-slate-800/50 border-slate-700 text-white placeholder-slate-400'
                    : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
                } focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all`}
              />
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className={`text-center py-20 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <CreditCard className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">{isRTL ? 'لا توجد طرق دفع' : 'No payment methods found'}</p>
            </div>
          ) : (
            <div className={`rounded-2xl overflow-hidden border-2 ${isDarkMode ? 'border-slate-700 bg-slate-800/30' : 'border-slate-200 bg-white shadow-lg'}`}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={isDarkMode ? 'bg-slate-800/80' : 'bg-gradient-to-r from-emerald-50 to-teal-50'}>
                    <tr>
                      <th className={`px-6 py-4 text-right font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        #
                      </th>
                      <th className={`px-6 py-4 text-right font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {isRTL ? 'اسم طريقة الدفع' : 'Payment Type Name'}
                      </th>
                      <th className={`px-6 py-4 text-right font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {isRTL ? 'الحساب الافتراضي' : 'Default Account'}
                      </th>
                      <th className={`px-6 py-4 text-center font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {isRTL ? 'الإجراءات' : 'Actions'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((paymentType, index) => (
                      <tr
                        key={paymentType.paymentTypeId}
                        className={`border-b ${isDarkMode ? 'border-slate-700 hover:bg-slate-800/50' : 'border-slate-100 hover:bg-slate-50'} transition-colors`}
                      >
                        <td className={`px-6 py-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'} font-medium`}>
                          {index + 1}
                        </td>
                        <td className={`px-6 py-4 ${isDarkMode ? 'text-white' : 'text-slate-900'} font-semibold`}>
                          {paymentType.paymentTypeName}
                        </td>
                        <td className={`px-6 py-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                          {getAccountName(paymentType.defaultAccountId)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEdit(paymentType)}
                              className={`p-2 rounded-lg transition-all ${
                                isDarkMode
                                  ? 'bg-blue-600/20 hover:bg-blue-600/30 text-blue-400'
                                  : 'bg-blue-50 hover:bg-blue-100 text-blue-600'
                              }`}
                              title={isRTL ? 'تعديل' : 'Edit'}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(paymentType)}
                              disabled={deleting === paymentType.paymentTypeId}
                              className={`p-2 rounded-lg transition-all ${
                                deleting === paymentType.paymentTypeId
                                  ? 'opacity-50 cursor-not-allowed'
                                  : isDarkMode
                                  ? 'bg-red-600/20 hover:bg-red-600/30 text-red-400'
                                  : 'bg-red-50 hover:bg-red-100 text-red-600'
                              }`}
                              title={isRTL ? 'حذف' : 'Delete'}
                            >
                              {deleting === paymentType.paymentTypeId ? (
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
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-2xl rounded-2xl shadow-2xl ${isDarkMode ? 'bg-slate-800' : 'bg-white'} border-2 ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
            {/* Modal Header */}
            <div className={`flex items-center justify-between p-6 border-b-2 ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              <h2 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {editingPaymentType
                  ? (isRTL ? 'تعديل طريقة الدفع' : 'Edit Payment Method')
                  : (isRTL ? 'إضافة طريقة دفع جديدة' : 'Add New Payment Method')}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className={`p-2 rounded-lg transition-colors ${
                  isDarkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Payment Type Name */}
              <div>
                <label className={`block text-sm font-semibold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  {isRTL ? 'اسم طريقة الدفع' : 'Payment Type Name'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.paymentTypeName}
                  onChange={(e) => setFormData({ ...formData, paymentTypeName: e.target.value })}
                  required
                  className={`w-full px-4 py-3 rounded-xl border-2 ${
                    isDarkMode
                      ? 'bg-slate-700/50 border-slate-600 text-white placeholder-slate-400'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                  } focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all`}
                  placeholder={isRTL ? 'أدخل اسم طريقة الدفع' : 'Enter payment type name'}
                />
              </div>

              {/* Payment Category/Type */}
              <div>
                <label className={`block text-sm font-semibold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  {isRTL ? 'نوع الدفع' : 'Payment Category'}
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    const category = e.target.value;
                    setSelectedCategory(category);
                    if (!formData.paymentTypeName.trim()) {
                      const categoryNames: Record<string, string> = {
                        cash: isRTL ? 'نقدي' : 'Cash',
                        bank: isRTL ? 'بنكي' : 'Bank',
                        card: isRTL ? 'بطاقة' : 'Card',
                        check: isRTL ? 'شيك' : 'Check',
                        transfer: isRTL ? 'تحويل' : 'Transfer',
                        other: '',
                      };
                      setFormData({ ...formData, paymentTypeName: categoryNames[category] || '' });
                    }
                  }}
                  className={`w-full px-4 py-3 rounded-xl border-2 ${
                    isDarkMode
                      ? 'bg-slate-700/50 border-slate-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all`}
                >
                  <option value="cash">{isRTL ? 'نقدي' : 'Cash'}</option>
                  <option value="bank">{isRTL ? 'بنكي' : 'Bank'}</option>
                  <option value="card">{isRTL ? 'بطاقة' : 'Card'}</option>
                  <option value="check">{isRTL ? 'شيك' : 'Check'}</option>
                  <option value="transfer">{isRTL ? 'تحويل' : 'Transfer'}</option>
                  <option value="other">{isRTL ? 'أخرى' : 'Other'}</option>
                </select>
                <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {isRTL ? 'اختر نوع الدفع للمساعدة في التصنيف (اختياري)' : 'Select payment category for classification (optional)'}
                </p>
              </div>

              {/* Default Account */}
              <div>
                <label className={`block text-sm font-semibold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  {isRTL ? 'الحساب الافتراضي' : 'Default Account'}
                </label>
                <select
                  value={formData.defaultAccountId || ''}
                  onChange={(e) => setFormData({ ...formData, defaultAccountId: e.target.value ? Number(e.target.value) : undefined })}
                  className={`w-full px-4 py-3 rounded-xl border-2 ${
                    isDarkMode
                      ? 'bg-slate-700/50 border-slate-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  } focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all`}
                >
                  <option value="">{isRTL ? 'اختر الحساب' : 'Select Account'}</option>
                  {accounts.map((account) => (
                    <option key={account.accId} value={account.accId}>
                      {account.accName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Error Message */}
              {error && (
                <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-red-900/30 border border-red-700' : 'bg-red-50 border border-red-200'}`}>
                  <p className={`text-sm ${isDarkMode ? 'text-red-300' : 'text-red-700'}`}>{error}</p>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                    isDarkMode
                      ? 'bg-slate-700 hover:bg-slate-600 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                    saving
                      ? 'opacity-50 cursor-not-allowed'
                      : isDarkMode
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/20'
                  }`}
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {isRTL ? 'جاري الحفظ...' : 'Saving...'}
                    </span>
                  ) : (
                    isRTL ? 'حفظ' : 'Save'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {paymentTypeToDelete && (
        <ConfirmDialog
          isOpen={!!paymentTypeToDelete}
          onClose={() => setPaymentTypeToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف طريقة الدفع "${paymentTypeToDelete.paymentTypeName}"؟`
              : `Are you sure you want to delete payment type "${paymentTypeToDelete.paymentTypeName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
        />
      )}
    </>
  );
}
