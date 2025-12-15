import React, { useState, useEffect } from 'react';
import { ShoppingCart, Search, Plus, Minus, Trash2, X, CreditCard, DollarSign, User, Package, Users, Sparkles, Zap, TrendingUp, Star, Percent, Calculator, Receipt, Clock, ChevronDown, FileText, BarChart3, Boxes, ShoppingBag, Wallet, UserCircle, Settings } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface POSSystemProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  selling_price: number;
  current_stock: number;
  unit: string;
  tax_rate: number;
}

interface CartItem extends Product {
  quantity: number;
  discount: number;
  total: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  current_balance: number;
}

export function POSSystem({ language, isDarkMode }: POSSystemProps) {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCustomerSelect, setShowCustomerSelect] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'credit'>('cash');
  const [amountPaid, setAmountPaid] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [activeSubMenu, setActiveSubMenu] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
    loadCustomers();
  }, []);

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name');

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const loadCustomers = async () => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('name');

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.barcode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      if (existingItem.quantity >= product.current_stock) {
        alert('المخزون غير كافي');
        return;
      }
      updateQuantity(product.id, existingItem.quantity + 1);
    } else {
      if (product.current_stock <= 0) {
        alert('المنتج غير متوفر في المخزون');
        return;
      }
      const newItem: CartItem = {
        ...product,
        quantity: 1,
        discount: 0,
        total: product.selling_price
      };
      setCart([...cart, newItem]);
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const product = products.find(p => p.id === productId);
    if (product && newQuantity > product.current_stock) {
      alert('المخزون غير كافي');
      return;
    }

    setCart(cart.map(item => {
      if (item.id === productId) {
        const itemTotal = (item.selling_price * newQuantity) - item.discount;
        return { ...item, quantity: newQuantity, total: itemTotal };
      }
      return item;
    }));
  };

  const updateDiscount = (productId: string, discountValue: number) => {
    setCart(cart.map(item => {
      if (item.id === productId) {
        const itemTotal = (item.selling_price * item.quantity) - discountValue;
        return { ...item, discount: discountValue, total: itemTotal };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.selling_price * item.quantity), 0);
  };

  const calculateItemDiscounts = () => {
    return cart.reduce((sum, item) => sum + item.discount, 0);
  };

  const calculateCartDiscount = () => {
    const subtotal = calculateSubtotal();
    if (discountType === 'percentage') {
      return (subtotal * discount) / 100;
    }
    return discount;
  };

  const calculateTax = () => {
    const subtotal = calculateSubtotal();
    const totalDiscount = calculateItemDiscounts() + calculateCartDiscount();
    const afterDiscount = subtotal - totalDiscount;
    return afterDiscount * 0.15;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const totalDiscount = calculateItemDiscounts() + calculateCartDiscount();
    const tax = calculateTax();
    return subtotal - totalDiscount + tax;
  };

  const calculateChange = () => {
    return amountPaid - calculateTotal();
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('السلة فارغة');
      return;
    }

    if (!selectedCustomer) {
      alert('الرجاء اختيار العميل');
      return;
    }

    if (paymentMethod === 'cash' && amountPaid < calculateTotal()) {
      alert('المبلغ المدفوع غير كافٍ');
      return;
    }

    setLoading(true);
    try {
      const invoiceNumber = `INV-${Date.now()}`;
      const subtotal = calculateSubtotal();
      const totalDiscount = calculateItemDiscounts() + calculateCartDiscount();
      const taxAmount = calculateTax();
      const totalAmount = calculateTotal();

      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert([{
          invoice_number: invoiceNumber,
          invoice_type: 'sale',
          invoice_date: new Date().toISOString().split('T')[0],
          customer_id: selectedCustomer.id,
          subtotal: subtotal,
          discount_amount: totalDiscount,
          tax_amount: taxAmount,
          total_amount: totalAmount,
          payment_method: paymentMethod,
          payment_status: paymentMethod === 'credit' ? 'unpaid' : 'paid',
          notes: `نقطة البيع - ${paymentMethod === 'cash' ? 'نقدي' : paymentMethod === 'card' ? 'بطاقة' : 'آجل'}`,
          created_by: user?.id
        }])
        .select()
        .single();

      if (invoiceError) throw invoiceError;

      const invoiceItems = cart.map(item => ({
        invoice_id: invoice.id,
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.selling_price,
        discount: item.discount,
        tax_rate: 0.15,
        tax_amount: (item.selling_price * item.quantity - item.discount) * 0.15,
        total: item.total + ((item.selling_price * item.quantity - item.discount) * 0.15)
      }));

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(invoiceItems);

      if (itemsError) throw itemsError;

      for (const item of cart) {
        const { error: stockError } = await supabase
          .from('products')
          .update({
            current_stock: item.current_stock - item.quantity
          })
          .eq('id', item.id);

        if (stockError) throw stockError;
      }

      if (paymentMethod === 'credit') {
        const { error: balanceError } = await supabase
          .from('customers')
          .update({
            current_balance: selectedCustomer.current_balance - totalAmount
          })
          .eq('id', selectedCustomer.id);

        if (balanceError) throw balanceError;
      }

      alert('تمت عملية البيع بنجاح!');

      setCart([]);
      setSelectedCustomer(null);
      setDiscount(0);
      setAmountPaid(0);
      setShowPayment(false);
      loadProducts();

    } catch (error) {
      console.error('Error processing sale:', error);
      alert('حدث خطأ أثناء معالجة عملية البيع');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col" style={{
      background: isDarkMode
        ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'
        : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
    }}>

      {/* CLEAN ELEGANT HEADER */}
      <div className={`${isDarkMode ? 'bg-slate-900' : 'bg-white'} border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'} shadow-sm`}>
        <div className="px-6 py-3">

          {/* Single Clean Row */}
          <div className="flex items-center gap-3 flex-wrap">

            {/* Customer Info */}
            <button
              onClick={() => setShowCustomerSelect(true)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white transition-colors shadow-md`}
            >
              <User className="w-5 h-5" />
              <span className="text-sm font-bold">
                {selectedCustomer ? selectedCustomer.name : 'اسم المستخدم'}
              </span>
            </button>

            {/* Invoice Number */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800 border border-slate-700' : 'bg-slate-50 border border-slate-200'} shadow-sm`}>
              <Receipt className={`w-5 h-5 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                رقم الفاتورة
              </span>
            </div>

            {/* Time */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800 border border-slate-700' : 'bg-slate-50 border border-slate-200'} shadow-sm`}>
              <Clock className={`w-5 h-5 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                {new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {/* Customer Name */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-pink-600' : 'bg-pink-500'} text-white shadow-md`}>
              <Users className="w-5 h-5" />
              <span className="text-sm font-bold">رقم الحافظة</span>
            </div>

            {/* Cart Count */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-purple-600' : 'bg-purple-500'} text-white shadow-md`}>
              <ShoppingCart className="w-5 h-5" />
              <span className="text-sm font-bold">
                {cart.length} منتج | {cart.reduce((sum, item) => sum + item.quantity, 0)} قطعة
              </span>
            </div>

            {/* Spacer */}
            <div className="flex-1"></div>

            {/* Sales Reports */}
            <button
              onClick={() => {
                setActiveMenu(activeMenu === 'sales' ? null : 'sales');
                setActiveSubMenu(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                activeMenu === 'sales'
                  ? isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
                  : isDarkMode ? 'bg-slate-800 hover:bg-slate-700 border border-slate-700' : 'bg-slate-100 hover:bg-slate-200 border border-slate-200'
              } transition-colors shadow-sm`}
            >
              <ShoppingBag className={`w-5 h-5 ${activeMenu === 'sales' ? 'text-white' : isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className={`text-sm font-bold ${activeMenu === 'sales' ? 'text-white' : isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>تقارير المبيعات</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${activeMenu === 'sales' ? 'rotate-180' : ''}`} />
            </button>

            {/* Purchase Reports */}
            <button
              onClick={() => {
                setActiveMenu(activeMenu === 'purchases' ? null : 'purchases');
                setActiveSubMenu(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                activeMenu === 'purchases'
                  ? isDarkMode ? 'bg-green-600 text-white' : 'bg-green-500 text-white'
                  : isDarkMode ? 'bg-slate-800 hover:bg-slate-700 border border-slate-700' : 'bg-slate-100 hover:bg-slate-200 border border-slate-200'
              } transition-colors shadow-sm`}
            >
              <ShoppingCart className={`w-5 h-5 ${activeMenu === 'purchases' ? 'text-white' : isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className={`text-sm font-bold ${activeMenu === 'purchases' ? 'text-white' : isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>تقارير المشتريات</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${activeMenu === 'purchases' ? 'rotate-180' : ''}`} />
            </button>

            {/* Inventory Reports */}
            <button
              onClick={() => {
                setActiveMenu(activeMenu === 'inventory' ? null : 'inventory');
                setActiveSubMenu(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                activeMenu === 'inventory'
                  ? isDarkMode ? 'bg-amber-600 text-white' : 'bg-amber-500 text-white'
                  : isDarkMode ? 'bg-slate-800 hover:bg-slate-700 border border-slate-700' : 'bg-slate-100 hover:bg-slate-200 border border-slate-200'
              } transition-colors shadow-sm`}
            >
              <Boxes className={`w-5 h-5 ${activeMenu === 'inventory' ? 'text-white' : isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className={`text-sm font-bold ${activeMenu === 'inventory' ? 'text-white' : isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>تقارير المخزون</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${activeMenu === 'inventory' ? 'rotate-180' : ''}`} />
            </button>

            {/* Financial Reports */}
            <button
              onClick={() => {
                setActiveMenu(activeMenu === 'financial' ? null : 'financial');
                setActiveSubMenu(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                activeMenu === 'financial'
                  ? isDarkMode ? 'bg-emerald-600 text-white' : 'bg-emerald-500 text-white'
                  : isDarkMode ? 'bg-slate-800 hover:bg-slate-700 border border-slate-700' : 'bg-slate-100 hover:bg-slate-200 border border-slate-200'
              } transition-colors shadow-sm`}
            >
              <Wallet className={`w-5 h-5 ${activeMenu === 'financial' ? 'text-white' : isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className={`text-sm font-bold ${activeMenu === 'financial' ? 'text-white' : isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>التقارير المالية</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${activeMenu === 'financial' ? 'rotate-180' : ''}`} />
            </button>

            {/* Customer Reports */}
            <button
              onClick={() => {
                setActiveMenu(activeMenu === 'customers' ? null : 'customers');
                setActiveSubMenu(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                activeMenu === 'customers'
                  ? isDarkMode ? 'bg-purple-600 text-white' : 'bg-purple-500 text-white'
                  : isDarkMode ? 'bg-slate-800 hover:bg-slate-700 border border-slate-700' : 'bg-slate-100 hover:bg-slate-200 border border-slate-200'
              } transition-colors shadow-sm`}
            >
              <UserCircle className={`w-5 h-5 ${activeMenu === 'customers' ? 'text-white' : isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
              <span className={`text-sm font-bold ${activeMenu === 'customers' ? 'text-white' : isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>تقارير العملاء</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${activeMenu === 'customers' ? 'rotate-180' : ''}`} />
            </button>

            {/* Connected Status */}
            <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white transition-colors shadow-md`}>
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              <span className="text-sm font-bold">متصل</span>
            </button>

            {/* Clear Cart */}
            {cart.length > 0 && (
              <button
                onClick={() => {
                  setCart([]);
                  setDiscount(0);
                  setAmountPaid(0);
                  setSelectedCustomer(null);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600'} text-white transition-colors shadow-md`}
              >
                <X className="w-5 h-5" />
                <span className="text-sm font-bold">إغلاق</span>
              </button>
            )}

          </div>

          {/* Submenu Row - Sales Reports */}
          {activeMenu === 'sales' && (
            <div className="mt-3 flex items-center gap-3 flex-wrap animate-in fade-in duration-200">
              <button
                onClick={() => setActiveSubMenu(activeSubMenu === 'sales-total' ? null : 'sales-total')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                  activeSubMenu === 'sales-total'
                    ? isDarkMode ? 'bg-blue-500 text-white' : 'bg-blue-400 text-white'
                    : isDarkMode ? 'bg-slate-800/50 border border-blue-500/50 text-blue-300 hover:bg-slate-700' : 'bg-blue-50 border border-blue-300 text-blue-700 hover:bg-blue-100'
                } transition-colors shadow-sm text-sm font-bold`}
              >
                <BarChart3 className="w-4 h-4" />
                تقرير المبيعات الإجمالي
              </button>
              <button
                onClick={() => setActiveSubMenu(activeSubMenu === 'sales-invoice' ? null : 'sales-invoice')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                  activeSubMenu === 'sales-invoice'
                    ? isDarkMode ? 'bg-blue-500 text-white' : 'bg-blue-400 text-white'
                    : isDarkMode ? 'bg-slate-800/50 border border-blue-500/50 text-blue-300 hover:bg-slate-700' : 'bg-blue-50 border border-blue-300 text-blue-700 hover:bg-blue-100'
                } transition-colors shadow-sm text-sm font-bold`}
              >
                <Receipt className="w-4 h-4" />
                تقرير المبيعات بالفاتورة
              </button>
              <button
                onClick={() => setActiveSubMenu(activeSubMenu === 'sales-category' ? null : 'sales-category')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                  activeSubMenu === 'sales-category'
                    ? isDarkMode ? 'bg-blue-500 text-white' : 'bg-blue-400 text-white'
                    : isDarkMode ? 'bg-slate-800/50 border border-blue-500/50 text-blue-300 hover:bg-slate-700' : 'bg-blue-50 border border-blue-300 text-blue-700 hover:bg-blue-100'
                } transition-colors shadow-sm text-sm font-bold`}
              >
                <Boxes className="w-4 h-4" />
                تقرير المبيعات حسب الفئة
              </button>
              <button
                onClick={() => setActiveSubMenu(activeSubMenu === 'sales-customer' ? null : 'sales-customer')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                  activeSubMenu === 'sales-customer'
                    ? isDarkMode ? 'bg-blue-500 text-white' : 'bg-blue-400 text-white'
                    : isDarkMode ? 'bg-slate-800/50 border border-blue-500/50 text-blue-300 hover:bg-slate-700' : 'bg-blue-50 border border-blue-300 text-blue-700 hover:bg-blue-100'
                } transition-colors shadow-sm text-sm font-bold`}
              >
                <User className="w-4 h-4" />
                تقرير المبيعات حسب العميل
              </button>
              <button
                onClick={() => setActiveSubMenu(activeSubMenu === 'sales-daily' ? null : 'sales-daily')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                  activeSubMenu === 'sales-daily'
                    ? isDarkMode ? 'bg-blue-500 text-white' : 'bg-blue-400 text-white'
                    : isDarkMode ? 'bg-slate-800/50 border border-blue-500/50 text-blue-300 hover:bg-slate-700' : 'bg-blue-50 border border-blue-300 text-blue-700 hover:bg-blue-100'
                } transition-colors shadow-sm text-sm font-bold`}
              >
                <Clock className="w-4 h-4" />
                تقرير المبيعات اليومي
              </button>
            </div>
          )}

          {/* Submenu Row - Purchase Reports */}
          {activeMenu === 'purchases' && (
            <div className="mt-3 flex items-center gap-3 flex-wrap animate-in fade-in duration-200">
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-green-500/50 text-green-300 hover:bg-slate-700' : 'bg-green-50 border border-green-300 text-green-700 hover:bg-green-100'} transition-colors shadow-sm text-sm font-bold`}>
                <BarChart3 className="w-4 h-4" />
                تقرير المشتريات الإجمالي
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-green-500/50 text-green-300 hover:bg-slate-700' : 'bg-green-50 border border-green-300 text-green-700 hover:bg-green-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Receipt className="w-4 h-4" />
                تقرير المشتريات بالفاتورة
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-green-500/50 text-green-300 hover:bg-slate-700' : 'bg-green-50 border border-green-300 text-green-700 hover:bg-green-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Users className="w-4 h-4" />
                تقرير المشتريات حسب المورد
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-green-500/50 text-green-300 hover:bg-slate-700' : 'bg-green-50 border border-green-300 text-green-700 hover:bg-green-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Boxes className="w-4 h-4" />
                تقرير المشتريات حسب الصنف
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-green-500/50 text-green-300 hover:bg-slate-700' : 'bg-green-50 border border-green-300 text-green-700 hover:bg-green-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Clock className="w-4 h-4" />
                تقرير المشتريات الشهري
              </button>
            </div>
          )}

          {/* Submenu Row - Inventory Reports */}
          {activeMenu === 'inventory' && (
            <div className="mt-3 flex items-center gap-3 flex-wrap animate-in fade-in duration-200">
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-amber-500/50 text-amber-300 hover:bg-slate-700' : 'bg-amber-50 border border-amber-300 text-amber-700 hover:bg-amber-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Package className="w-4 h-4" />
                تقرير المخزون الحالي
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-amber-500/50 text-amber-300 hover:bg-slate-700' : 'bg-amber-50 border border-amber-300 text-amber-700 hover:bg-amber-100'} transition-colors shadow-sm text-sm font-bold`}>
                <TrendingUp className="w-4 h-4" />
                تقرير حركة المخزون
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-amber-500/50 text-amber-300 hover:bg-slate-700' : 'bg-amber-50 border border-amber-300 text-amber-700 hover:bg-amber-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Star className="w-4 h-4" />
                تقرير المنتجات الأكثر مبيعاً
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-amber-500/50 text-amber-300 hover:bg-slate-700' : 'bg-amber-50 border border-amber-300 text-amber-700 hover:bg-amber-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Zap className="w-4 h-4" />
                تقرير المنتجات الراكدة
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-amber-500/50 text-amber-300 hover:bg-slate-700' : 'bg-amber-50 border border-amber-300 text-amber-700 hover:bg-amber-100'} transition-colors shadow-sm text-sm font-bold`}>
                <X className="w-4 h-4" />
                تقرير النواقص والعجز
              </button>
            </div>
          )}

          {/* Submenu Row - Financial Reports */}
          {activeMenu === 'financial' && (
            <div className="mt-3 flex items-center gap-3 flex-wrap animate-in fade-in duration-200">
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-emerald-500/50 text-emerald-300 hover:bg-slate-700' : 'bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Wallet className="w-4 h-4" />
                تقرير الإيرادات والمصروفات
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-emerald-500/50 text-emerald-300 hover:bg-slate-700' : 'bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100'} transition-colors shadow-sm text-sm font-bold`}>
                <DollarSign className="w-4 h-4" />
                تقرير الأرباح والخسائر
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-emerald-500/50 text-emerald-300 hover:bg-slate-700' : 'bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100'} transition-colors shadow-sm text-sm font-bold`}>
                <FileText className="w-4 h-4" />
                تقرير الميزانية العمومية
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-emerald-500/50 text-emerald-300 hover:bg-slate-700' : 'bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Calculator className="w-4 h-4" />
                تقرير الضرائب
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-emerald-500/50 text-emerald-300 hover:bg-slate-700' : 'bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100'} transition-colors shadow-sm text-sm font-bold`}>
                <TrendingUp className="w-4 h-4" />
                تقرير التدفقات النقدية
              </button>
            </div>
          )}

          {/* Submenu Row - Customer Reports */}
          {activeMenu === 'customers' && (
            <div className="mt-3 flex items-center gap-3 flex-wrap animate-in fade-in duration-200">
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-purple-500/50 text-purple-300 hover:bg-slate-700' : 'bg-purple-50 border border-purple-300 text-purple-700 hover:bg-purple-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Users className="w-4 h-4" />
                تقرير حسابات العملاء
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-purple-500/50 text-purple-300 hover:bg-slate-700' : 'bg-purple-50 border border-purple-300 text-purple-700 hover:bg-purple-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Wallet className="w-4 h-4" />
                تقرير أرصدة العملاء
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-purple-500/50 text-purple-300 hover:bg-slate-700' : 'bg-purple-50 border border-purple-300 text-purple-700 hover:bg-purple-100'} transition-colors shadow-sm text-sm font-bold`}>
                <Star className="w-4 h-4" />
                تقرير أفضل العملاء
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-purple-500/50 text-purple-300 hover:bg-slate-700' : 'bg-purple-50 border border-purple-300 text-purple-700 hover:bg-purple-100'} transition-colors shadow-sm text-sm font-bold`}>
                <CreditCard className="w-4 h-4" />
                تقرير المديونيات
              </button>
              <button className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDarkMode ? 'bg-slate-800/50 border border-purple-500/50 text-purple-300 hover:bg-slate-700' : 'bg-purple-50 border border-purple-300 text-purple-700 hover:bg-purple-100'} transition-colors shadow-sm text-sm font-bold`}>
                <BarChart3 className="w-4 h-4" />
                تقرير تحليل سلوك العملاء
              </button>
            </div>
          )}

          {/* Search Bar Row */}
          <div className="mt-3">
            <div className={`flex items-center gap-2 px-4 py-3 rounded-xl ${isDarkMode ? 'bg-slate-800 border border-slate-700' : 'bg-slate-50 border border-slate-200'} shadow-sm`}>
              <Search className={`w-5 h-5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث عن المنتجات..."
                className={`flex-1 bg-transparent ${isDarkMode ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'} text-base font-medium focus:outline-none`}
              />
              <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                {filteredProducts.length} نتيجة
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex gap-6 p-6 overflow-hidden">

        {/* LEFT SECTION: Products Grid - 65% */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">

          {/* Products Grid */}
          <div className={`flex-1 ${isDarkMode ? 'bg-slate-900/40' : 'bg-white/40'} backdrop-blur-2xl rounded-3xl border-4 ${isDarkMode ? 'border-cyan-500/30' : 'border-blue-400/30'} shadow-2xl overflow-hidden p-6`}>
            <div className="h-full overflow-y-auto pr-4 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 content-start">
              {filteredProducts.slice(0, 100).map((product) => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={product.current_stock <= 0}
                  className={`group relative ${isDarkMode ? 'bg-gradient-to-br from-slate-800 to-slate-900' : 'bg-gradient-to-br from-white to-blue-50'} rounded-2xl p-5 border-3 ${
                    product.current_stock > 0
                      ? isDarkMode ? 'border-cyan-500/40 hover:border-cyan-400 hover:shadow-2xl hover:shadow-cyan-500/50' : 'border-blue-400/50 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-500/50'
                      : 'border-gray-500/30 opacity-50 cursor-not-allowed'
                  } transform hover:scale-105 transition-all duration-300`}
                >

                  {/* Stock Badge */}
                  <div className={`absolute -top-3 -right-3 w-14 h-14 ${
                    product.current_stock > 10 ? 'bg-gradient-to-br from-green-500 to-emerald-600' :
                    product.current_stock > 0 ? 'bg-gradient-to-br from-yellow-500 to-orange-600' :
                    'bg-gradient-to-br from-red-500 to-pink-600'
                  } rounded-2xl shadow-xl flex items-center justify-center border-4 ${isDarkMode ? 'border-slate-900' : 'border-white'} transform group-hover:rotate-12 transition-transform`}>
                    <span className="text-white font-black text-lg">{product.current_stock}</span>
                  </div>

                  {/* Product Icon */}
                  <div className={`w-20 h-20 mx-auto mb-4 ${
                    product.current_stock > 10 ? 'bg-gradient-to-br from-green-400 to-emerald-600' :
                    product.current_stock > 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-600' :
                    'bg-gradient-to-br from-red-400 to-pink-600'
                  } rounded-2xl shadow-lg flex items-center justify-center transform group-hover:rotate-6 transition-transform`}>
                    <Package className="w-10 h-10 text-white" />
                  </div>

                  {/* Product Info */}
                  <div className="text-center space-y-2">
                    <h3 className={`text-base font-black ${isDarkMode ? 'text-white' : 'text-slate-900'} line-clamp-2 min-h-[3rem]`}>
                      {product.name}
                    </h3>
                    <p className={`text-sm font-bold ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>
                      {product.sku}
                    </p>

                    {/* Price */}
                    <div className={`mt-3 pt-3 border-t-2 ${isDarkMode ? 'border-cyan-500/30' : 'border-blue-400/30'}`}>
                      <div className="flex items-baseline justify-center gap-2">
                        <span className={`text-3xl font-black ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>
                          {product.selling_price.toFixed(2)}
                        </span>
                        <span className={`text-base font-bold ${isDarkMode ? 'text-cyan-300' : 'text-blue-500'}`}>ر.س</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT SECTION: Cart - 35% */}
        <div className="w-[35%] flex flex-col gap-4 overflow-hidden">

          {/* Cart Container */}
          <div className={`flex-1 ${isDarkMode ? 'bg-gradient-to-br from-purple-900/40 to-pink-900/40' : 'bg-gradient-to-br from-purple-100/60 to-pink-100/60'} backdrop-blur-2xl rounded-3xl border-4 ${isDarkMode ? 'border-purple-500/50' : 'border-purple-400/50'} shadow-2xl overflow-hidden flex flex-col`}>

            {/* Cart Header */}
            <div className={`${isDarkMode ? 'bg-gradient-to-r from-purple-700 to-pink-700' : 'bg-gradient-to-r from-purple-500 to-pink-500'} px-6 py-5 border-b-4 ${isDarkMode ? 'border-purple-500' : 'border-purple-600'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className={`w-16 h-16 ${isDarkMode ? 'bg-white/20' : 'bg-white/40'} backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-xl`}>
                      <ShoppingCart className="w-8 h-8 text-white" />
                    </div>
                    {cart.length > 0 && (
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center text-white text-sm font-black shadow-lg animate-bounce border-2 border-white">
                        {cart.length}
                      </div>
                    )}
                  </div>
                  <div className="text-white">
                    <div className="text-3xl font-black">سلة المشتريات</div>
                    <div className="text-lg font-bold opacity-90">{cart.reduce((sum, item) => sum + item.quantity, 0)} قطعة</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center">
                  <div className={`w-40 h-40 ${isDarkMode ? 'bg-purple-800/30' : 'bg-purple-200/50'} rounded-full flex items-center justify-center mb-6 shadow-xl`}>
                    <ShoppingCart className={`w-20 h-20 ${isDarkMode ? 'text-purple-500' : 'text-purple-400'}`} />
                  </div>
                  <p className={`text-2xl font-black ${isDarkMode ? 'text-purple-300' : 'text-purple-600'} mb-2`}>
                    السلة فارغة
                  </p>
                  <p className={`text-lg ${isDarkMode ? 'text-purple-400/70' : 'text-purple-500/70'}`}>
                    أضف منتجات للبدء
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className={`${isDarkMode ? 'bg-slate-800/60' : 'bg-white/60'} backdrop-blur-xl rounded-2xl p-5 border-2 ${isDarkMode ? 'border-purple-500/30' : 'border-purple-400/40'} shadow-xl hover:shadow-2xl transition-all`}
                  >
                    {/* Item Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 text-right pr-3">
                        <h4 className={`text-lg font-black ${isDarkMode ? 'text-white' : 'text-slate-900'} line-clamp-2`}>
                          {item.name}
                        </h4>
                        <p className={`text-sm font-bold mt-1 ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>
                          {item.selling_price.toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="bg-gradient-to-br from-red-500 to-pink-600 text-white p-3 rounded-xl hover:scale-110 shadow-lg transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mb-4">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className={`flex-1 ${isDarkMode ? 'bg-gradient-to-br from-red-600 to-pink-700' : 'bg-gradient-to-br from-red-500 to-pink-600'} text-white py-3 rounded-xl font-black text-xl hover:scale-105 shadow-lg transition-all`}
                      >
                        <Minus className="w-6 h-6 mx-auto" />
                      </button>
                      <div className={`flex-1 ${isDarkMode ? 'bg-gradient-to-br from-purple-700 to-pink-700' : 'bg-gradient-to-br from-purple-500 to-pink-500'} text-white py-3 rounded-xl text-center text-3xl font-black shadow-lg`}>
                        {item.quantity}
                      </div>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className={`flex-1 ${isDarkMode ? 'bg-gradient-to-br from-green-600 to-emerald-700' : 'bg-gradient-to-br from-green-500 to-emerald-600'} text-white py-3 rounded-xl font-black text-xl hover:scale-105 shadow-lg transition-all`}
                      >
                        <Plus className="w-6 h-6 mx-auto" />
                      </button>
                    </div>

                    {/* Total */}
                    <div className={`pt-4 border-t-2 ${isDarkMode ? 'border-purple-500/40' : 'border-purple-400/50'} flex items-center justify-between`}>
                      <span className={`text-base font-bold ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>المجموع:</span>
                      <span className={`text-3xl font-black ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>
                        {item.total.toFixed(2)} <span className="text-xl">ر.س</span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer with Totals */}
            {cart.length > 0 && (
              <div className={`${isDarkMode ? 'bg-slate-900/60' : 'bg-white/60'} backdrop-blur-xl px-6 py-6 border-t-4 ${isDarkMode ? 'border-purple-500/50' : 'border-purple-400/50'} space-y-4`}>

                {/* Discount Input */}
                <div className="flex gap-3">
                  <input
                    id="discount-input"
                    type="number"
                    value={discount || ''}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    placeholder="خصم"
                    className={`flex-1 px-5 py-4 text-xl font-bold rounded-2xl ${
                      isDarkMode ? 'bg-slate-800 text-white border-2 border-purple-500/50' : 'bg-white text-slate-900 border-2 border-purple-400'
                    } focus:outline-none focus:ring-4 focus:ring-purple-500/50 shadow-lg`}
                  />
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
                    className={`px-6 py-4 text-xl font-bold rounded-2xl ${
                      isDarkMode ? 'bg-slate-800 text-white border-2 border-purple-500/50' : 'bg-white text-slate-900 border-2 border-purple-400'
                    } focus:outline-none shadow-lg`}
                  >
                    <option value="percentage">%</option>
                    <option value="fixed">ر.س</option>
                  </select>
                </div>

                {/* Totals Summary */}
                <div className={`${isDarkMode ? 'bg-slate-800/60' : 'bg-purple-50/60'} backdrop-blur-xl rounded-2xl p-5 space-y-3 border-2 ${isDarkMode ? 'border-purple-500/30' : 'border-purple-300'} shadow-xl`}>
                  <div className="flex justify-between text-lg font-bold">
                    <span className={isDarkMode ? 'text-purple-300' : 'text-purple-700'}>المجموع الفرعي:</span>
                    <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>{calculateSubtotal().toFixed(2)} ر.س</span>
                  </div>
                  {(calculateItemDiscounts() + calculateCartDiscount()) > 0 && (
                    <div className="flex justify-between text-lg font-bold text-red-500">
                      <span>الخصم:</span>
                      <span>-{(calculateItemDiscounts() + calculateCartDiscount()).toFixed(2)} ر.س</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold">
                    <span className={isDarkMode ? 'text-purple-300' : 'text-purple-700'}>الضريبة (15%):</span>
                    <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>{calculateTax().toFixed(2)} ر.س</span>
                  </div>
                  <div className={`pt-4 border-t-4 ${isDarkMode ? 'border-purple-500/50' : 'border-purple-400'} flex justify-between items-center`}>
                    <span className={`text-2xl font-black ${isDarkMode ? 'text-purple-200' : 'text-purple-800'}`}>الإجمالي:</span>
                    <span className={`text-5xl font-black ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>
                      {calculateTotal().toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={() => setShowPayment(true)}
                  disabled={!selectedCustomer}
                  className={`group relative w-full overflow-hidden rounded-2xl ${
                    !selectedCustomer ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                  } transition-all duration-300`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 opacity-0 group-hover:opacity-100 blur-xl transition-opacity"></div>
                  <div className={`relative ${
                    !selectedCustomer
                      ? 'bg-slate-600'
                      : 'bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500'
                  } px-8 py-6 rounded-2xl shadow-2xl`}>
                    <div className="flex items-center justify-center gap-4 text-white">
                      <CreditCard className="w-10 h-10" />
                      <span className="text-3xl font-black">إتمام الدفع</span>
                      <Star className="w-10 h-10 group-hover:animate-spin" />
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Modal */}
      {showCustomerSelect && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-8">
          <div className={`${isDarkMode ? 'bg-gradient-to-br from-slate-900 to-slate-800' : 'bg-gradient-to-br from-white to-blue-50'} rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border-4 ${isDarkMode ? 'border-cyan-500/50' : 'border-blue-500/50'}`}>

            {/* Modal Header */}
            <div className={`${isDarkMode ? 'bg-gradient-to-r from-blue-700 to-purple-700' : 'bg-gradient-to-r from-blue-600 to-purple-600'} px-8 py-6 flex items-center justify-between`}>
              <div className="flex items-center gap-5">
                <div className={`w-20 h-20 ${isDarkMode ? 'bg-white/20' : 'bg-white/30'} backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-xl`}>
                  <Users className="w-10 h-10 text-white" />
                </div>
                <div className="text-white">
                  <h3 className="text-4xl font-black">اختيار العميل</h3>
                  <p className="text-lg opacity-90">اختر العميل لإتمام عملية البيع</p>
                </div>
              </div>
              <button
                onClick={() => setShowCustomerSelect(false)}
                className={`w-16 h-16 ${isDarkMode ? 'bg-white/20 hover:bg-white/30' : 'bg-white/30 hover:bg-white/40'} backdrop-blur-xl rounded-2xl flex items-center justify-center transition-all shadow-xl`}
              >
                <X className="w-8 h-8 text-white" />
              </button>
            </div>

            {/* Customers List */}
            <div className="p-8 max-h-[70vh] overflow-y-auto">
              <div className="grid gap-4">
                {customers.map((customer) => (
                  <button
                    key={customer.id}
                    onClick={() => {
                      setSelectedCustomer(customer);
                      setShowCustomerSelect(false);
                    }}
                    className={`group ${isDarkMode ? 'bg-slate-800/60' : 'bg-white/60'} backdrop-blur-xl rounded-2xl p-6 border-3 ${isDarkMode ? 'border-cyan-500/30 hover:border-cyan-400' : 'border-blue-400/40 hover:border-blue-500'} shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all`}
                  >
                    <div className="flex items-center gap-6">
                      <div className={`w-20 h-20 ${isDarkMode ? 'bg-gradient-to-br from-cyan-600 to-blue-700' : 'bg-gradient-to-br from-cyan-500 to-blue-600'} rounded-2xl flex items-center justify-center shadow-xl flex-shrink-0`}>
                        <User className="w-10 h-10 text-white" />
                      </div>
                      <div className="flex-1 text-right">
                        <h4 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{customer.name}</h4>
                        <p className={`text-lg font-bold ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>{customer.phone}</p>
                      </div>
                      <div className="text-left">
                        <div className={`text-sm font-bold ${isDarkMode ? 'text-cyan-300' : 'text-blue-500'} mb-2`}>الرصيد</div>
                        <div className={`text-3xl font-black ${customer.current_balance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {customer.current_balance.toFixed(2)} ر.س
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-8">
          <div className={`${isDarkMode ? 'bg-gradient-to-br from-slate-900 to-slate-800' : 'bg-gradient-to-br from-white to-green-50'} rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border-4 ${isDarkMode ? 'border-emerald-500/50' : 'border-green-500/50'}`}>

            {/* Modal Header */}
            <div className={`${isDarkMode ? 'bg-gradient-to-r from-green-700 to-emerald-700' : 'bg-gradient-to-r from-green-600 to-emerald-600'} px-8 py-6 flex items-center justify-between`}>
              <div className="flex items-center gap-5">
                <div className={`w-20 h-20 ${isDarkMode ? 'bg-white/20' : 'bg-white/30'} backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-xl`}>
                  <CreditCard className="w-10 h-10 text-white" />
                </div>
                <div className="text-white">
                  <h3 className="text-4xl font-black">إتمام الدفع</h3>
                  <p className="text-lg opacity-90">اختر طريقة الدفع المناسبة</p>
                </div>
              </div>
              <button
                onClick={() => setShowPayment(false)}
                className={`w-16 h-16 ${isDarkMode ? 'bg-white/20 hover:bg-white/30' : 'bg-white/30 hover:bg-white/40'} backdrop-blur-xl rounded-2xl flex items-center justify-center transition-all shadow-xl`}
              >
                <X className="w-8 h-8 text-white" />
              </button>
            </div>

            <div className="p-8 space-y-6">

              {/* Total Display */}
              <div className={`${isDarkMode ? 'bg-gradient-to-br from-green-900/40 to-emerald-900/40' : 'bg-gradient-to-br from-green-100 to-emerald-100'} backdrop-blur-xl rounded-3xl p-8 text-center border-4 ${isDarkMode ? 'border-emerald-500/50' : 'border-green-500/50'} shadow-2xl`}>
                <div className={`text-lg font-bold ${isDarkMode ? 'text-emerald-300' : 'text-green-700'} mb-3`}>المبلغ المستحق</div>
                <div className={`text-7xl font-black ${isDarkMode ? 'text-white' : 'text-green-900'} mb-3`}>
                  {calculateTotal().toFixed(2)}
                </div>
                <div className={`text-2xl font-bold ${isDarkMode ? 'text-emerald-400' : 'text-green-600'}`}>ريال سعودي</div>
              </div>

              {/* Payment Methods */}
              <div>
                <label className={`block text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-4`}>
                  طريقة الدفع
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: 'cash', name: 'نقدي', icon: DollarSign, color: isDarkMode ? 'from-green-600 to-emerald-700' : 'from-green-500 to-emerald-600' },
                    { id: 'card', name: 'بطاقة', icon: CreditCard, color: isDarkMode ? 'from-blue-600 to-cyan-700' : 'from-blue-500 to-cyan-600' },
                    { id: 'credit', name: 'آجل', icon: Calculator, color: isDarkMode ? 'from-amber-600 to-orange-700' : 'from-amber-500 to-orange-600' },
                  ].map((method) => {
                    const Icon = method.icon;
                    const isSelected = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id as any)}
                        className={`group relative ${
                          isSelected
                            ? `bg-gradient-to-br ${method.color} scale-110 shadow-2xl`
                            : isDarkMode ? 'bg-slate-800/60' : 'bg-white/60'
                        } backdrop-blur-xl p-8 rounded-2xl border-3 ${
                          isSelected
                            ? 'border-white/50'
                            : isDarkMode ? 'border-slate-600' : 'border-slate-300'
                        } hover:scale-105 transition-all`}
                      >
                        <Icon className={`w-16 h-16 mx-auto mb-3 ${isSelected ? 'text-white animate-bounce' : isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
                        <div className={`text-xl font-black ${isSelected ? 'text-white' : isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{method.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amount Input */}
              {(paymentMethod === 'cash' || paymentMethod === 'card') && (
                <>
                  <div>
                    <label className={`block text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-3`}>
                      المبلغ المدفوع
                    </label>
                    <input
                      type="number"
                      value={amountPaid || ''}
                      onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className={`w-full px-8 py-6 text-4xl font-black rounded-2xl text-center ${
                        isDarkMode ? 'bg-slate-800 text-white border-4 border-emerald-500/50' : 'bg-white text-slate-900 border-4 border-green-500'
                      } focus:outline-none focus:ring-4 focus:ring-emerald-500/50 shadow-2xl`}
                    />
                  </div>

                  {amountPaid > 0 && (
                    <div className={`${
                      calculateChange() >= 0
                        ? isDarkMode ? 'bg-green-900/40 border-green-500' : 'bg-green-100 border-green-500'
                        : isDarkMode ? 'bg-red-900/40 border-red-500' : 'bg-red-100 border-red-500'
                    } border-4 rounded-2xl p-6`}>
                      <div className="flex justify-between items-center">
                        <span className={`text-2xl font-black ${calculateChange() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {calculateChange() >= 0 ? 'الباقي:' : 'مطلوب:'}
                        </span>
                        <span className={`text-5xl font-black ${calculateChange() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {Math.abs(calculateChange()).toFixed(2)} ر.س
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Confirm Button */}
              <button
                onClick={handleCheckout}
                disabled={loading || (paymentMethod === 'cash' && amountPaid < calculateTotal())}
                className={`group relative w-full overflow-hidden rounded-2xl ${
                  loading || (paymentMethod === 'cash' && amountPaid < calculateTotal()) ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                } transition-all duration-300`}
              >
                <div className={`relative ${
                  loading || (paymentMethod === 'cash' && amountPaid < calculateTotal())
                    ? 'bg-slate-600'
                    : 'bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600'
                } px-8 py-6 rounded-2xl shadow-2xl`}>
                  {loading ? (
                    <div className="flex items-center justify-center gap-4 text-white">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-white"></div>
                      <span className="text-3xl font-black">جاري المعالجة...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-4 text-white">
                      <Receipt className="w-10 h-10" />
                      <span className="text-3xl font-black">تأكيد البيع</span>
                      <Sparkles className="w-10 h-10 group-hover:animate-spin" />
                    </div>
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
