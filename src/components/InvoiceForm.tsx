import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface InvoiceFormProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  type: 'sale' | 'purchase';
  onClose: () => void;
  onSuccess: (invoiceId: string, invoiceNumber: string) => void;
}

interface InvoiceItem {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  discount: number;
  tax_rate: number;
  total: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address?: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  selling_price: number;
  cost_price: number;
  current_stock: number;
}

export function InvoiceForm({ language, isDarkMode, type, onClose, onSuccess }: InvoiceFormProps) {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [discount, setDiscount] = useState(0);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    await Promise.all([
      loadCustomers(),
      loadProducts(),
      generateInvoiceNumber()
    ]);
  };

  const generateInvoiceNumber = async () => {
    const prefix = type === 'sale' ? 'INV' : 'PO';
    const { data, error } = await supabase
      .from('invoices')
      .select('invoice_number')
      .like('invoice_number', `${prefix}%`)
      .order('created_at', { ascending: false })
      .limit(1);

    if (error || !data || data.length === 0) {
      setInvoiceNumber(`${prefix}-0001`);
      return;
    }

    const lastNumber = data[0].invoice_number;
    const numberMatch = lastNumber.match(/\d+$/);
    if (numberMatch) {
      const nextNumber = parseInt(numberMatch[0]) + 1;
      setInvoiceNumber(`${prefix}-${nextNumber.toString().padStart(4, '0')}`);
    } else {
      setInvoiceNumber(`${prefix}-0001`);
    }
  };

  const loadCustomers = async () => {
    const table = type === 'sale' ? 'customers' : 'suppliers';
    const { data, error } = await supabase
      .from(table)
      .select('id, name, phone, email, address')
      .order('name');

    if (!error && data) {
      setCustomers(data);
    }
  };

  const loadProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('id, name, sku, selling_price, cost_price, current_stock')
      .order('name');

    if (!error && data) {
      setProducts(data);
    }
  };

  const addProduct = (product: Product) => {
    const existingItem = items.find(item => item.product_id === product.id);

    if (existingItem) {
      updateItemQuantity(existingItem.id, existingItem.quantity + 1);
    } else {
      const newItem: InvoiceItem = {
        id: Date.now().toString(),
        product_id: product.id,
        product_name: product.name,
        quantity: 1,
        unit_price: type === 'sale' ? product.selling_price : product.cost_price,
        discount: 0,
        tax_rate: 15,
        total: type === 'sale' ? product.selling_price : product.cost_price
      };
      setItems([...items, newItem]);
    }
  };

  const updateItemQuantity = (itemId: string, quantity: number) => {
    setItems(items.map(item => {
      if (item.id === itemId) {
        const subtotal = item.unit_price * quantity;
        const afterDiscount = subtotal - item.discount;
        const total = afterDiscount + (afterDiscount * item.tax_rate / 100);
        return { ...item, quantity, total };
      }
      return item;
    }));
  };

  const updateItemPrice = (itemId: string, price: number) => {
    setItems(items.map(item => {
      if (item.id === itemId) {
        const subtotal = price * item.quantity;
        const afterDiscount = subtotal - item.discount;
        const total = afterDiscount + (afterDiscount * item.tax_rate / 100);
        return { ...item, unit_price: price, total };
      }
      return item;
    }));
  };

  const removeItem = (itemId: string) => {
    setItems(items.filter(item => item.id !== itemId));
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
    const tax = items.reduce((sum, item) => {
      const itemSubtotal = item.unit_price * item.quantity;
      return sum + (itemSubtotal * item.tax_rate / 100);
    }, 0);
    const total = subtotal + tax - discount;
    return { subtotal, tax, total };
  };

  const handleSave = async () => {
    if (!selectedCustomer) {
      alert(language === 'ar' ? 'الرجاء اختيار العميل' : 'Please select a customer');
      return;
    }

    if (items.length === 0) {
      alert(language === 'ar' ? 'الرجاء إضافة منتج واحد على الأقل' : 'Please add at least one product');
      return;
    }

    setSaving(true);

    try {
      const { subtotal, tax, total } = calculateTotals();

      const invoiceData = {
        invoice_number: invoiceNumber,
        invoice_date: invoiceDate,
        invoice_type: type,
        customer_id: type === 'sale' ? selectedCustomer.id : null,
        supplier_id: type === 'purchase' ? selectedCustomer.id : null,
        subtotal: subtotal,
        discount_amount: discount,
        tax_amount: tax,
        total_amount: total,
        paid_amount: paymentMethod === 'cash' || paymentMethod === 'card' ? total : 0,
        payment_status: paymentMethod === 'cash' || paymentMethod === 'card' ? 'paid' : 'unpaid',
        notes
      };

      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert([invoiceData])
        .select()
        .single();

      if (invoiceError) throw invoiceError;

      const itemsData = items.map(item => ({
        invoice_id: invoice.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount_rate: item.discount,
        tax_rate: item.tax_rate,
        total: item.total
      }));

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(itemsData);

      if (itemsError) throw itemsError;

      onSuccess(invoice.id, invoice.invoice_number);
    } catch (error) {
      console.error('Error saving invoice:', error);
      alert(language === 'ar' ? 'حدث خطأ أثناء الحفظ' : 'Error saving invoice');
    } finally {
      setSaving(false);
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
    c.phone.includes(customerSearchTerm)
  );

  const { subtotal, tax, total } = calculateTotals();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col`}>

        <div className="bg-gradient-to-r from-teal-500 to-teal-600 text-white p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            {type === 'sale'
              ? (language === 'ar' ? 'فاتورة مبيعات جديدة' : 'New Sales Invoice')
              : (language === 'ar' ? 'فاتورة مشتريات جديدة' : 'New Purchase Invoice')}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {language === 'ar' ? 'رقم الفاتورة' : 'Invoice Number'}
                </label>
                <input
                  type="text"
                  value={invoiceNumber}
                  readOnly
                  className={`w-full px-4 py-3 rounded-lg border-2 font-bold ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-gray-100 border-gray-300 text-gray-800'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {language === 'ar' ? 'تاريخ الفاتورة' : 'Invoice Date'}
                </label>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-800'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {type === 'sale'
                  ? (language === 'ar' ? 'اسم العميل' : 'Customer Name')
                  : (language === 'ar' ? 'اسم المورد' : 'Supplier Name')}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={selectedCustomer?.name || customerSearchTerm}
                  onChange={(e) => {
                    setCustomerSearchTerm(e.target.value);
                    setShowCustomerSearch(true);
                    setSelectedCustomer(null);
                  }}
                  onFocus={() => setShowCustomerSearch(true)}
                  placeholder={language === 'ar' ? 'ابحث عن العميل...' : 'Search customer...'}
                  className={`w-full px-4 py-3 rounded-lg border-2 ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-800'
                  }`}
                />
                <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />

                {showCustomerSearch && filteredCustomers.length > 0 && (
                  <div className={`absolute z-10 w-full mt-2 rounded-lg shadow-lg max-h-60 overflow-y-auto ${
                    isDarkMode ? 'bg-gray-700' : 'bg-white'
                  }`}>
                    {filteredCustomers.map((customer) => (
                      <button
                        key={customer.id}
                        onClick={() => {
                          setSelectedCustomer(customer);
                          setShowCustomerSearch(false);
                          setCustomerSearchTerm('');
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-teal-500 hover:text-white transition-colors ${
                          isDarkMode ? 'text-white' : 'text-gray-800'
                        }`}
                      >
                        <div className="font-bold">{customer.name}</div>
                        <div className="text-sm opacity-75">{customer.phone}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className={`text-sm font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {language === 'ar' ? 'المنتجات' : 'Products'}
                </label>
              </div>

              <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4 max-h-60 overflow-y-auto p-3 rounded-lg ${
                isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                {products.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => addProduct(product)}
                    className={`p-3 rounded-lg border-2 text-left hover:border-teal-500 hover:bg-teal-50 transition-all ${
                      isDarkMode
                        ? 'bg-gray-800 border-gray-600 text-white hover:bg-teal-900'
                        : 'bg-white border-gray-300'
                    }`}
                  >
                    <div className="font-bold text-sm mb-1">{product.name}</div>
                    <div className="text-xs opacity-75">{product.sku}</div>
                    <div className="text-teal-600 font-bold mt-1">
                      ${(type === 'sale' ? product.selling_price : product.cost_price).toFixed(2)}
                    </div>
                  </button>
                ))}
              </div>

              {items.length > 0 && (
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border-2 ${
                        isDarkMode
                          ? 'bg-gray-700 border-gray-600'
                          : 'bg-white border-gray-300'
                      }`}
                    >
                      <div className="flex-1">
                        <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                          {item.product_name}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItemQuantity(item.id, parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                          className={`w-20 px-2 py-1 rounded border text-center ${
                            isDarkMode
                              ? 'bg-gray-800 border-gray-600 text-white'
                              : 'bg-white border-gray-300'
                          }`}
                        />
                        <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>×</span>
                        <input
                          type="number"
                          value={item.unit_price}
                          onChange={(e) => updateItemPrice(item.id, parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                          className={`w-24 px-2 py-1 rounded border ${
                            isDarkMode
                              ? 'bg-gray-800 border-gray-600 text-white'
                              : 'bg-white border-gray-300'
                          }`}
                        />
                        <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>=</span>
                        <div className={`w-24 text-right font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                          ${item.total.toFixed(2)}
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 hover:bg-red-500 hover:text-white rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {language === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-800'
                  }`}
                >
                  <option value="cash">{language === 'ar' ? 'نقداً' : 'Cash'}</option>
                  <option value="card">{language === 'ar' ? 'بطاقة' : 'Card'}</option>
                  <option value="bank_transfer">{language === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</option>
                  <option value="credit">{language === 'ar' ? 'آجل' : 'Credit'}</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {language === 'ar' ? 'الخصم' : 'Discount'}
                </label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className={`w-full px-4 py-3 rounded-lg border-2 ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-800'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {language === 'ar' ? 'ملاحظات' : 'Notes'}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder={language === 'ar' ? 'أدخل ملاحظات إضافية...' : 'Enter additional notes...'}
                className={`w-full px-4 py-3 rounded-lg border-2 resize-none ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-800'
                }`}
              />
            </div>

            <div className={`p-6 rounded-lg border-2 ${
              isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-teal-50 border-teal-200'
            }`}>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className={`font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {language === 'ar' ? 'المجموع الفرعي:' : 'Subtotal:'}
                  </span>
                  <span className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {language === 'ar' ? 'الضريبة (15%):' : 'Tax (15%):'}
                  </span>
                  <span className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    ${tax.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {language === 'ar' ? 'الخصم:' : 'Discount:'}
                  </span>
                  <span className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    ${discount.toFixed(2)}
                  </span>
                </div>
                <div className="border-t-2 border-teal-300 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className={`font-bold text-xl ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {language === 'ar' ? 'الإجمالي:' : 'Total:'}
                    </span>
                    <span className="font-bold text-2xl text-teal-600">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={`p-6 border-t-2 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-end gap-4">
            <button
              onClick={onClose}
              className={`px-6 py-3 rounded-xl font-bold transition-colors ${
                isDarkMode
                  ? 'bg-gray-700 text-white hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !selectedCustomer || items.length === 0}
              className="px-8 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-bold hover:from-teal-600 hover:to-teal-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {saving
                ? (language === 'ar' ? 'جاري الحفظ...' : 'Saving...')
                : (language === 'ar' ? 'حفظ الفاتورة' : 'Save Invoice')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
