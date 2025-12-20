import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, DollarSign, Globe, Loader2, CheckCircle, X, Hash, TrendingUp } from 'lucide-react';
import { currenciesApi, Currency, CreateCurrencyData } from '../lib/api';

interface CurrenciesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

export function CurrenciesManagement({ language, isDarkMode }: CurrenciesManagementProps) {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCurrency, setEditingCurrency] = useState<Currency | null>(null);
  const [formData, setFormData] = useState<CreateCurrencyData>({
    code: '',
    name: '',
    nameEn: '',
    symbol: '',
    exchangeRate: 1.0,
    isBase: false,
    isActive: true,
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
        const data = await currenciesApi.getAll();
        setCurrencies(data);
      } catch (e: any) {
        console.error('Error loading currencies:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب العملات من الخادم' : 'Failed to load currencies from server');
        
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

  const filtered = currencies.filter((c) => {
    const term = searchTerm.toLowerCase();
    return (
      c.code.toLowerCase().includes(term) ||
      c.name.toLowerCase().includes(term) ||
      (c.nameEn || '').toLowerCase().includes(term) ||
      c.symbol.toLowerCase().includes(term)
    );
  });

  const resetForm = () => {
    setEditingCurrency(null);
    setFormData({
      code: '',
      name: '',
      nameEn: '',
      symbol: '',
      exchangeRate: 1.0,
      isBase: false,
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code?.trim() || !formData.name?.trim() || !formData.symbol?.trim()) return;

    setSaving(true);
    setError(null);
    try {
      if (editingCurrency) {
        if (!editingCurrency.id) {
          throw new Error(isRTL ? 'معرف العملة غير موجود' : 'Currency ID not found');
        }
        
        const updated = await currenciesApi.update(editingCurrency.id, formData);
        setCurrencies((prev) => prev.map(c => c.id === editingCurrency.id ? updated : c));
        setShowForm(false);
        setEditingCurrency(null);
        resetForm();
      } else {
        const created = await currenciesApi.create(formData);
        setCurrencies((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
      }
    } catch (e: any) {
      console.error('Error saving currency:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات العملة' : 'Failed to save currency');
      
      if (errorMsg.includes('already exists') || errorMsg.includes('موجود')) {
        errorMsg = isRTL 
          ? 'العملة موجودة بالفعل. يرجى التحقق من البيانات وإعادة المحاولة.'
          : 'Currency already exists. Please check the data and try again.';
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
          <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h2 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {isRTL ? 'إدارة العملات' : 'Currencies Management'}
            </h2>
            <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-sm mt-1`}>
              {isRTL
                ? 'إضافة وتعديل العملات المتاحة في النظام'
                : 'Add and manage currencies available in the system'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg hover:shadow-xl hover:from-emerald-600 hover:to-teal-700 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>{isRTL ? 'عملة جديدة' : 'New Currency'}</span>
        </button>
      </div>

      <div className="bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm p-4 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isRTL ? 'بحث بالرمز، الاسم، الرمز...' : 'Search by code, name, symbol...'}
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
          />
        </div>
        <div className="text-sm text-slate-600 dark:text-slate-300">
          {isRTL ? 'عدد العملات:' : 'Total currencies:'} <span className="font-bold">{currencies.length}</span>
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
            <span className="text-sm">{isRTL ? 'جاري تحميل العملات...' : 'Loading currencies...'}</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
              <DollarSign className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-1`}>
              {isRTL ? 'لا توجد عملات مسجلة' : 'No currencies found'}
            </h3>
            <p className="text-sm text-slate-500">
              {isRTL ? 'ابدأ بإضافة أول عملة باستخدام زر "عملة جديدة"' : 'Start by adding your first currency.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className={`${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'} border-b border-slate-200 dark:border-slate-700`}>
                <tr>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">#</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'الرمز' : 'Code'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'الاسم' : 'Name'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'الرمز' : 'Symbol'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'سعر الصرف' : 'Exchange Rate'}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">
                    {isRTL ? 'أساسية' : 'Base'}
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
                {filtered.map((c, idx) => (
                  <tr key={c.id} className={`${isDarkMode ? 'hover:bg-slate-900' : 'hover:bg-slate-50'} transition-colors`}>
                    <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                          <Hash className="w-4 h-4" />
                        </div>
                        <div>
                          <div className={isDarkMode ? 'text-white font-semibold' : 'text-slate-900 font-semibold'}>
                            {c.code}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className={isDarkMode ? 'text-white font-semibold' : 'text-slate-900 font-semibold'}>
                        {c.name}
                      </div>
                      {c.nameEn && (
                        <div className="text-xs text-slate-500">
                          {c.nameEn}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg">{c.symbol}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-slate-400" />
                        <span>{c.exchangeRate.toFixed(6)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {c.isBase ? (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                          {isRTL ? 'أساسية' : 'Base'}
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          -
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          c.isActive
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                        }`}
                      >
                        {c.isActive ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'موقوف' : 'Inactive')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingCurrency(c);
                            setFormData({
                              code: c.code,
                              name: c.name,
                              nameEn: c.nameEn || '',
                              symbol: c.symbol,
                              exchangeRate: c.exchangeRate,
                              isBase: c.isBase,
                              isActive: c.isActive,
                            });
                            setShowForm(true);
                          }}
                          className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-900/40 transition-colors"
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
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-emerald-500 to-teal-600 text-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <DollarSign className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold">
                  {editingCurrency 
                    ? (isRTL ? 'تعديل العملة' : 'Edit Currency')
                    : (isRTL ? 'إضافة عملة جديدة' : 'Add New Currency')
                  }
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="p-2 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50"
                title={isRTL ? 'إغلاق' : 'Close'}
                disabled={saving}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
              {/* الرمز - حقل مطلوب */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                  <Hash className="w-4 h-4 text-emerald-500" />
                  {isRTL ? 'رمز العملة' : 'Currency Code'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder={isRTL ? 'مثال: SAR, USD, EUR' : 'Example: SAR, USD, EUR'}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>

              {/* الاسم والاسم الإنجليزي */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <Globe className="w-4 h-4 text-emerald-500" />
                    {isRTL ? 'الاسم (عربي)' : 'Name (Arabic)'} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={isRTL ? 'مثال: ريال سعودي' : 'Example: Saudi Riyal'}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <Globe className="w-4 h-4 text-emerald-500" />
                    {isRTL ? 'الاسم (إنجليزي)' : 'Name (English)'}
                  </label>
                  <input
                    type="text"
                    value={formData.nameEn}
                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                    placeholder={isRTL ? 'مثال: Saudi Riyal' : 'Example: Saudi Riyal'}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* الرمز وسعر الصرف */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <DollarSign className="w-4 h-4 text-emerald-500" />
                    {isRTL ? 'الرمز' : 'Symbol'} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={formData.symbol}
                    onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                    placeholder={isRTL ? 'مثال: ر.س، $، €' : 'Example: ر.س, $, €'}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    {isRTL ? 'سعر الصرف' : 'Exchange Rate'}
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    min="0"
                    value={formData.exchangeRate}
                    onChange={(e) => setFormData({ ...formData, exchangeRate: parseFloat(e.target.value) || 1.0 })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* أساسية والحالة */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    {isRTL ? 'عملة أساسية' : 'Base Currency'}
                  </label>
                  <select
                    value={formData.isBase ? '1' : '0'}
                    onChange={(e) => setFormData({ ...formData, isBase: e.target.value === '1' })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  >
                    <option value="0">{isRTL ? 'لا' : 'No'}</option>
                    <option value="1">{isRTL ? 'نعم' : 'Yes'}</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    {isRTL ? 'الحالة' : 'Status'}
                  </label>
                  <select
                    value={formData.isActive ? '1' : '0'}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.value === '1' })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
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
                  <span>{editingCurrency ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



