import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, Edit, Trash2, AlertCircle, CheckCircle, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PaymentMethod {
  id: string;
  code: string;
  name_ar: string;
  name_en: string;
  type: string;
  account_id?: string;
  is_active: boolean;
  requires_reference: boolean;
  configuration: any;
  created_at: string;
}

interface PaymentMethodsManagementProps {
  language: string;
  isDarkMode: boolean;
}

export const PaymentMethodsManagement: React.FC<PaymentMethodsManagementProps> = ({ language, isDarkMode }) => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name_ar: '',
    name_en: '',
    type: 'cash',
    is_active: true,
    requires_reference: false
  });

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .order('type', { ascending: true });

      if (error) throw error;
      setPaymentMethods(data || []);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (editingMethod) {
        const { error } = await supabase
          .from('payment_methods')
          .update(formData)
          .eq('id', editingMethod.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('payment_methods')
          .insert([formData]);
        if (error) throw error;
      }

      fetchPaymentMethods();
      setShowForm(false);
      setEditingMethod(null);
      setFormData({
        code: '',
        name_ar: '',
        name_en: '',
        type: 'cash',
        is_active: true,
        requires_reference: false
      });
    } catch (error) {
      console.error('Error saving payment method:', error);
    }
  };

  const handleEdit = (method: PaymentMethod) => {
    setEditingMethod(method);
    setFormData({
      code: method.code,
      name_ar: method.name_ar,
      name_en: method.name_en,
      type: method.type,
      is_active: method.is_active,
      requires_reference: method.requires_reference
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm(language === 'ar' ? 'هل تريد حذف هذه الطريقة؟' : 'Delete this payment method?')) {
      try {
        const { error } = await supabase
          .from('payment_methods')
          .delete()
          .eq('id', id);

        if (error) throw error;
        fetchPaymentMethods();
      } catch (error) {
        console.error('Error deleting payment method:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          {language === 'ar' ? 'إدارة طرق الدفع' : 'Payment Methods Management'}
        </h2>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingMethod(null);
            setFormData({
              code: '',
              name_ar: '',
              name_en: '',
              type: 'cash',
              is_active: true,
              requires_reference: false
            });
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'
          } text-white transition-colors`}
        >
          <Plus className="w-5 h-5" />
          {language === 'ar' ? 'إضافة طريقة دفع' : 'Add Payment Method'}
        </button>
      </div>

      {showForm && (
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg p-6 shadow-lg`}>
          <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {editingMethod ? (language === 'ar' ? 'تعديل طريقة دفع' : 'Edit Payment Method') : (language === 'ar' ? 'إضافة طريقة دفع جديدة' : 'Add New Payment Method')}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'الرمز' : 'Code'}
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'الاسم بالعربية' : 'Arabic Name'}
              </label>
              <input
                type="text"
                value={formData.name_ar}
                onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'الاسم بالإنجليزية' : 'English Name'}
              </label>
              <input
                type="text"
                value={formData.name_en}
                onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'النوع' : 'Type'}
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg ${
                  isDarkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'
                } border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}
              >
                <option value="cash">{language === 'ar' ? 'نقدي' : 'Cash'}</option>
                <option value="bank">{language === 'ar' ? 'بنكي' : 'Bank'}</option>
                <option value="card">{language === 'ar' ? 'بطاقة' : 'Card'}</option>
                <option value="check">{language === 'ar' ? 'شيك' : 'Check'}</option>
                <option value="transfer">{language === 'ar' ? 'تحويل' : 'Transfer'}</option>
                <option value="other">{language === 'ar' ? 'أخرى' : 'Other'}</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4">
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

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.requires_reference}
                onChange={(e) => setFormData({ ...formData, requires_reference: e.target.checked })}
                className="w-4 h-4 rounded"
              />
              <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'يتطلب رقم مرجعي' : 'Requires Reference'}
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
                setEditingMethod(null);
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
                {language === 'ar' ? 'النوع' : 'Type'}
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
            {paymentMethods.map((method) => (
              <tr
                key={method.id}
                className={`${isDarkMode ? 'bg-gray-800/50' : 'bg-white'} border-b ${
                  isDarkMode ? 'border-gray-700' : 'border-gray-200'
                }`}
              >
                <td className={`px-4 py-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {method.code}
                </td>
                <td className={`px-4 py-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {language === 'ar' ? method.name_ar : method.name_en}
                </td>
                <td className={`px-4 py-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {method.type}
                </td>
                <td className="px-4 py-3">
                  {method.is_active ? (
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
                      onClick={() => handleEdit(method)}
                      className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(method.id)}
                      className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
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
    </div>
  );
};
