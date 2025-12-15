import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Edit, Trash2, AlertCircle, CheckCircle, TrendingUp, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Currency {
  id: string;
  code: string;
  name: string;
  symbol: string;
  exchange_rate: number;
  is_base: boolean;
  is_active: boolean;
  decimal_places: number;
  created_at: string;
  updated_at: string;
}

interface CurrencyManagementProps {
  language: string;
  isDarkMode: boolean;
}

export const CurrencyManagement: React.FC<CurrencyManagementProps> = ({ language, isDarkMode }) => {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingCurrency, setEditingCurrency] = useState<Currency | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    symbol: '',
    exchange_rate: 1,
    is_base: false,
    is_active: true,
    decimal_places: 2
  });

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      const { data, error } = await supabase
        .from('currencies')
        .select('*')
        .order('is_base', { ascending: false })
        .order('code', { ascending: true });

      if (error) throw error;
      setCurrencies(data || []);
    } catch (error) {
      console.error('Error fetching currencies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (editingCurrency) {
        const { error } = await supabase
          .from('currencies')
          .update(formData)
          .eq('id', editingCurrency.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('currencies')
          .insert([formData]);
        if (error) throw error;
      }

      fetchCurrencies();
      setShowForm(false);
      setEditingCurrency(null);
      setFormData({
        code: '',
        name: '',
        symbol: '',
        exchange_rate: 1,
        is_base: false,
        is_active: true,
        decimal_places: 2
      });
    } catch (error) {
      console.error('Error saving currency:', error);
    }
  };

  const handleEdit = (currency: Currency) => {
    setEditingCurrency(currency);
    setFormData({
      code: currency.code,
      name: currency.name,
      symbol: currency.symbol,
      exchange_rate: currency.exchange_rate,
      is_base: currency.is_base,
      is_active: currency.is_active,
      decimal_places: currency.decimal_places
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذه العملة؟' : 'Are you sure you want to delete this currency?')) {
      try {
        const { error } = await supabase
          .from('currencies')
          .delete()
          .eq('id', id);

        if (error) throw error;
        fetchCurrencies();
      } catch (error) {
        console.error('Error deleting currency:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          {language === 'ar' ? 'إدارة العملات' : 'Currency Management'}
        </h2>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingCurrency(null);
            setFormData({
              code: '',
              name: '',
              symbol: '',
              exchange_rate: 1,
              is_base: false,
              is_active: true,
              decimal_places: 2
            });
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'
          } text-white transition-colors`}
        >
          <Plus className="w-5 h-5" />
          {language === 'ar' ? 'إضافة عملة' : 'Add Currency'}
        </button>
      </div>

      {showForm && (
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg p-6 shadow-lg`}>
          <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {editingCurrency ? (language === 'ar' ? 'تعديل عملة' : 'Edit Currency') : (language === 'ar' ? 'إضافة عملة جديدة' : 'Add New Currency')}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'رمز العملة' : 'Currency Code'}
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
                placeholder={language === 'ar' ? 'مثل: SAR, USD, EUR' : 'e.g: SAR, USD, EUR'}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'اسم العملة' : 'Currency Name'}
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
                placeholder={language === 'ar' ? 'الريال السعودي' : 'Saudi Riyal'}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'رمز العملة' : 'Currency Symbol'}
              </label>
              <input
                type="text"
                value={formData.symbol}
                onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
                placeholder={language === 'ar' ? 'ر.س' : '$'}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'سعر الصرف' : 'Exchange Rate'}
              </label>
              <input
                type="number"
                step="0.000001"
                value={formData.exchange_rate}
                onChange={(e) => setFormData({ ...formData, exchange_rate: parseFloat(e.target.value) })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'عدد الأرقام العشرية' : 'Decimal Places'}
              </label>
              <input
                type="number"
                min="0"
                max="6"
                value={formData.decimal_places}
                onChange={(e) => setFormData({ ...formData, decimal_places: parseInt(e.target.value) })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
              />
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_base}
                onChange={(e) => setFormData({ ...formData, is_base: e.target.checked })}
                className="w-4 h-4 rounded"
              />
              <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'عملة أساسية' : 'Base Currency'}
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 rounded"
              />
              <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'نشط' : 'Active'}
              </span>
            </label>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSave}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              {language === 'ar' ? 'حفظ' : 'Save'}
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingCurrency(null);
              }}
              className={`flex-1 ${
                isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
              } ${isDarkMode ? 'text-white' : 'text-gray-900'} px-4 py-2 rounded-lg transition-colors`}
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className={`${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <tr>
              <th className={`px-4 py-3 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'الرمز' : 'Code'}
              </th>
              <th className={`px-4 py-3 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'الاسم' : 'Name'}
              </th>
              <th className={`px-4 py-3 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'الرمز' : 'Symbol'}
              </th>
              <th className={`px-4 py-3 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'سعر الصرف' : 'Exchange Rate'}
              </th>
              <th className={`px-4 py-3 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'الحالة' : 'Status'}
              </th>
              <th className={`px-4 py-3 text-right ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'الإجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody>
            {currencies.map((currency) => (
              <tr
                key={currency.id}
                className={`${isDarkMode ? 'bg-gray-800/50' : 'bg-white'} border-b ${
                  isDarkMode ? 'border-gray-700' : 'border-gray-200'
                }`}
              >
                <td className={`px-4 py-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  <div className="flex items-center gap-2">
                    {currency.code}
                    {currency.is_base && (
                      <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded">
                        {language === 'ar' ? 'أساسي' : 'Base'}
                      </span>
                    )}
                  </div>
                </td>
                <td className={`px-4 py-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {currency.name}
                </td>
                <td className={`px-4 py-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {currency.symbol}
                </td>
                <td className={`px-4 py-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {currency.exchange_rate.toFixed(6)}
                </td>
                <td className="px-4 py-3">
                  {currency.is_active ? (
                    <span className="flex items-center gap-1 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      {language === 'ar' ? 'نشط' : 'Active'}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-red-600">
                      <AlertCircle className="w-4 h-4" />
                      {language === 'ar' ? 'غير نشط' : 'Inactive'}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(currency)}
                      className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {!currency.is_base && (
                      <button
                        onClick={() => handleDelete(currency.id)}
                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
