import React, { useState, useEffect } from 'react';
import { ShoppingCart, Search, X, Plus, Minus, Trash2, DollarSign, CreditCard, Calculator, Printer, Home, Settings, Bell, Globe, Moon, Sun, User, Clock, Calendar, FileText, Percent, Package, Grid2x2 as Grid, List, Banknote, Wallet, Gift, Zap, Keyboard, Delete, Check, XCircle, Phone, Headphones } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface FullScreenPOSProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  selling_price: number;
  current_stock: number;
  unit: string;
  category_id?: string;
}

interface CartItem extends Product {
  quantity: number;
  discount: number;
  total: number;
}

interface Category {
  id: string;
  name: string;
  icon: string;
}

export function FullScreenPOS({ language, isDarkMode, onClose }: FullScreenPOSProps) {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showNumpad, setShowNumpad] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [customerName, setCustomerName] = useState('اسم المستخدم');
  const [portfolioNumber, setPortfolioNumber] = useState('رقم الحافظة');
  const [transactionNumber, setTransactionNumber] = useState('رقم الحركة');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [cashAmount, setCashAmount] = useState('');
  const [showCashOptions, setShowCashOptions] = useState(false);

  // Sound Effects Function
  const playSound = (type: 'click' | 'beep' | 'success' | 'error') => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Different frequencies for different sounds
    switch (type) {
      case 'click':
        oscillator.frequency.value = 800;
        gainNode.gain.value = 0.1;
        break;
      case 'beep':
        oscillator.frequency.value = 1000;
        gainNode.gain.value = 0.15;
        break;
      case 'success':
        oscillator.frequency.value = 1200;
        gainNode.gain.value = 0.2;
        break;
      case 'error':
        oscillator.frequency.value = 400;
        gainNode.gain.value = 0.15;
        break;
    }

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  };

  const categoryIcons: { [key: string]: string } = {
    'all': '🌟',
    'food': '🍔',
    'beverages': '🥤',
    'grocery': '🛒',
    'dairy': '🥛',
    'meat': '🥩',
    'snacks': '🍿',
    'fruits': '🍎',
    'vegetables': '🥬',
    'bakery': '🍞',
    'frozen': '❄️',
    'canned': '🥫',
  };

  const categoryNames: { [key: string]: string } = {
    'all': 'الكل',
    'food': 'إضافات',
    'beverages': 'حلويات',
    'grocery': 'عصائر طبيعية',
    'dairy': 'قهوة باردة',
    'meat': 'قهوة ساخنة',
    'snacks': 'مأكولات عربية',
    'fruits': 'مأكولات أسيوية',
    'vegetables': 'مأكولات غربية',
    'bakery': 'مخبوزات',
    'frozen': 'مشروبات ساخنة',
    'canned': 'وجبات صحية',
  };

  const paymentMethods = [
    { id: 'cash', name: 'نقدي', icon: Banknote, color: 'from-green-500 to-emerald-600' },
    { id: 'mada', name: 'شبكة مدى', icon: CreditCard, color: 'from-blue-500 to-blue-600' },
    { id: 'visa', name: 'فيزا وماستر', icon: CreditCard, color: 'from-purple-500 to-purple-600' },
    { id: 'deferred', name: 'آجل', icon: Clock, color: 'from-orange-500 to-orange-600' },
    { id: 'voucher', name: 'قسيمة شرائية', icon: Gift, color: 'from-pink-500 to-pink-600' },
  ];

  const quickActions = [
    { id: 'discount', name: 'خصم', icon: Percent, color: 'bg-orange-500' },
    { id: 'hold', name: 'تعليق', icon: Clock, color: 'bg-blue-500' },
    { id: 'recall', name: 'استدعاء', icon: Zap, color: 'bg-purple-500' },
    { id: 'customer', name: 'عميل', icon: User, color: 'bg-green-500' },
    { id: 'notes', name: 'ملاحظات', icon: FileText, color: 'bg-cyan-500' },
    { id: 'print', name: 'طباعة', icon: Printer, color: 'bg-gray-600' },
  ];

  useEffect(() => {
    loadCategories();
    loadProducts();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) throw error;

      // Predefined categories for the system
      const predefinedCategories = [
        { id: 'all', name: 'all', icon: '🌟' },
        { id: 'food', name: 'food', icon: '🍔' },
        { id: 'beverages', name: 'beverages', icon: '🥤' },
        { id: 'grocery', name: 'grocery', icon: '🛒' },
        { id: 'dairy', name: 'dairy', icon: '🥛' },
        { id: 'meat', name: 'meat', icon: '🥩' },
        { id: 'snacks', name: 'snacks', icon: '🍿' },
        { id: 'fruits', name: 'fruits', icon: '🍎' },
        { id: 'vegetables', name: 'vegetables', icon: '🥬' },
        { id: 'bakery', name: 'bakery', icon: '🍞' },
        { id: 'frozen', name: 'frozen', icon: '❄️' },
        { id: 'canned', name: 'canned', icon: '🥫' },
      ];

      setCategories(predefinedCategories);
    } catch (error) {
      console.error('Error loading categories:', error);
      // Fallback to predefined categories
      const predefinedCategories = [
        { id: 'all', name: 'all', icon: '🌟' },
        { id: 'food', name: 'food', icon: '🍔' },
        { id: 'beverages', name: 'beverages', icon: '🥤' },
        { id: 'grocery', name: 'grocery', icon: '🛒' },
        { id: 'dairy', name: 'dairy', icon: '🥛' },
        { id: 'meat', name: 'meat', icon: '🥩' },
        { id: 'snacks', name: 'snacks', icon: '🍿' },
        { id: 'fruits', name: 'fruits', icon: '🍎' },
        { id: 'vegetables', name: 'vegetables', icon: '🥬' },
        { id: 'bakery', name: 'bakery', icon: '🍞' },
        { id: 'frozen', name: 'frozen', icon: '❄️' },
        { id: 'canned', name: 'canned', icon: '🥫' },
      ];
      setCategories(predefinedCategories);
    }
  };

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

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || p.category_id === selectedCategory;

    return matchesSearch && matchesCategory;
  });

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

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.selling_price * item.quantity), 0);
  };

  const calculateDiscount = () => {
    const subtotal = calculateSubtotal();
    if (discountType === 'percentage') {
      return (subtotal * discount) / 100;
    }
    return discount;
  };

  const calculateTax = () => {
    const subtotal = calculateSubtotal();
    const totalDiscount = calculateDiscount();
    const afterDiscount = subtotal - totalDiscount;
    return afterDiscount * 0.15;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const totalDiscount = calculateDiscount();
    const tax = calculateTax();
    return subtotal - totalDiscount + tax;
  };

  const handleNumpadClick = (value: string) => {
    if (value === 'C') {
      setSearchTerm('');
    } else if (value === '←') {
      setSearchTerm(searchTerm.slice(0, -1));
    } else {
      setSearchTerm(searchTerm + value);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50" dir="rtl">
      {/* Revolutionary Floating Particles Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse top-10 -right-20"></div>
        <div className="absolute w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl animate-pulse bottom-20 -left-20 animation-delay-2000"></div>
        <div className="absolute w-64 h-64 bg-teal-400/10 rounded-full blur-2xl animate-pulse top-1/2 left-1/2 animation-delay-4000"></div>
      </div>

      {/* Revolutionary Top Bar - Epic Design */}
      <div className="bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-600 shadow-2xl relative overflow-hidden">
        {/* Animated Background Layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/30 via-transparent to-cyan-400/30 animate-pulse"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(59,130,246,0.4),transparent_60%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,rgba(6,182,212,0.4),transparent_60%)]"></div>

        {/* Glowing Bottom Border */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-50"></div>

        <div className="flex items-center justify-between px-3 py-1.5 gap-2 relative z-10">
          {/* Left Side - Epic Logo Card */}
          <div className="flex items-center gap-3 bg-white/95 backdrop-blur-xl px-5 py-2.5 rounded-2xl shadow-2xl border border-white/50 relative overflow-hidden group hover:scale-105 transition-all duration-500">
            {/* Animated Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-cyan-400/20 to-blue-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full blur-md opacity-50 animate-pulse"></div>
              <div className="relative text-3xl transform group-hover:rotate-180 transition-transform duration-700">⭐</div>
            </div>
            <div className="text-right relative">
              <h1 className="text-xl font-black bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent tracking-wider">KAYAN POS</h1>
              <p className="text-[9px] text-gray-600 font-bold">نظام نقاط البيع الأسطوري</p>
            </div>
          </div>

          {/* Center - Revolutionary Info Cards */}
          <div className="flex items-center gap-1.5 flex-1 justify-center">
            {/* User Name Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[100px]">
                <User className="w-5 h-5 mb-0.5 text-orange-600 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-[10px] font-bold text-gray-700">الاسم</span>
                <span className="text-[9px] font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent truncate w-full text-center">admin@kayanerp</span>
              </button>
            </div>

            {/* Status Card - Compact Version */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl blur opacity-40 group-hover:opacity-70 transition duration-500 animate-pulse"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[90px]">
                <div className="relative mb-1">
                  <div className="w-5 h-5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center shadow-lg group-hover:rotate-180 transition-transform duration-700">
                    <span className="text-xs">🌟</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 mb-0.5">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></div>
                  <span className="text-[9px] font-bold text-green-600">متصل</span>
                </div>
                <span className="text-[9px] font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">الحالة: نشط</span>
              </button>
            </div>

            {/* Branch Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[90px]">
                <Globe className="w-5 h-5 mb-0.5 text-teal-600 group-hover:scale-110 group-hover:rotate-180 transition-all duration-700" />
                <span className="text-[10px] font-bold text-gray-700">الفرع</span>
                <span className="text-xs font-black bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">الرئيسي</span>
              </button>
            </div>

            {/* Database Card - Enhanced Design */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-purple-500 rounded-xl blur opacity-40 group-hover:opacity-70 transition duration-500 animate-pulse"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[110px]">
                <div className="relative">
                  <Package className="w-5 h-5 mb-0.5 text-violet-600 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-br from-violet-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                    <span className="text-[7px] font-black text-white">⚡</span>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-gray-700">قاعدة البيانات</span>
                <span className="text-xs font-black bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">DSHQ</span>
              </button>
            </div>

            {/* User Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[90px]">
                <Settings className="w-5 h-5 mb-0.5 text-cyan-600 group-hover:scale-110 group-hover:rotate-180 transition-all duration-700" />
                <span className="text-[10px] font-bold text-gray-700">المستخدم</span>
                <span className="text-xs font-black bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Admin</span>
              </button>
            </div>

            {/* Portfolio Card - Enhanced Design */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[90px]">
                <Wallet className="w-5 h-5 mb-0.5 text-blue-600 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-[10px] font-bold text-gray-700">الحافظة</span>
                <span className="text-xs font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">0</span>
              </button>
            </div>

            {/* Invoice Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-rose-500 to-pink-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[90px]">
                <FileText className="w-5 h-5 mb-0.5 text-rose-600 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-[10px] font-bold text-gray-700">الفاتورة</span>
                <span className="text-xs font-black bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">0</span>
              </button>
            </div>

            {/* Date Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[90px]">
                <Calendar className="w-5 h-5 mb-0.5 text-pink-600 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-[10px] font-bold text-gray-700">التاريخ</span>
                <span className="text-xs font-black bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">{currentTime.toLocaleDateString('ar-SA', { day: 'numeric', month: 'numeric' })}</span>
              </button>
            </div>

            {/* Time Card */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <button className="relative flex flex-col items-center justify-center px-4 py-2 bg-white/95 backdrop-blur-xl rounded-xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 min-w-[90px]">
                <Clock className="w-5 h-5 mb-0.5 text-orange-600 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-[10px] font-bold text-gray-700">الوقت</span>
                <span className="text-xs font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">{currentTime.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</span>
              </button>
            </div>
          </div>

          {/* Right Side - Action Buttons */}
          <div className="flex items-center gap-1.5">
            {/* Notification Button */}
            <button className="p-2.5 bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-orange-500/50 transform hover:scale-110 relative group">
              <Bell className="w-5 h-5 group-hover:animate-bounce" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
            </button>

            {/* Theme Button */}
            <button className="p-2.5 bg-gradient-to-br from-yellow-400 to-amber-500 text-white rounded-xl hover:from-yellow-500 hover:to-amber-600 transition-all duration-300 shadow-lg hover:shadow-yellow-500/50 transform hover:scale-110 group">
              <Sun className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2.5 bg-gradient-to-br from-red-500 to-rose-600 text-white rounded-xl hover:from-red-600 hover:to-rose-700 transition-all duration-300 shadow-lg hover:shadow-red-500/50 transform hover:scale-110 hover:rotate-90 group"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-68px)]">
        {/* Left Panel - Revolutionary Categories Design */}
        <div className="w-[300px] bg-gradient-to-br from-gray-50 via-white to-gray-50 border-l-4 border-gradient-to-b from-blue-400 via-cyan-400 to-teal-400 p-3 overflow-y-auto shadow-2xl relative">
          {/* Decorative Background Elements */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-blue-50/50 to-transparent pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-cyan-50/50 to-transparent pointer-events-none"></div>

          {/* Elegant Header with Line */}
          <div className="relative mb-4">
            <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
            <div className="relative flex justify-center">
              <div className="bg-white px-4 py-2 rounded-xl shadow-lg border-2 border-blue-200 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-cyan-400/10 to-blue-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                <h3 className="relative text-xs font-black bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent tracking-wide">
                  الفئات
                </h3>
              </div>
            </div>
          </div>

          {/* Revolutionary Categories Grid */}
          <div className="relative grid grid-cols-2 gap-3">
            {categories.map((category) => {
              const isSelected = selectedCategory === category.id;
              // Unified color for all categories
              const color = {
                bg: 'from-blue-500 to-cyan-600',
                hover: 'from-blue-600 to-cyan-700',
                glow: 'blue-500',
                text: 'white',
                shadow: 'shadow-blue-500/50'
              };

              return (
                <button
                  key={category.id}
                  onClick={() => {
                    playSound('click');
                    setSelectedCategory(category.id);
                  }}
                  className={`group relative bg-gradient-to-br ${color.bg} hover:${color.hover} rounded-xl p-4 transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                    isSelected ? `ring-2 ring-white shadow-xl ${color.shadow}` : `shadow-md ${color.shadow}`
                  }`}
                >
                  {/* Glow Effect on Hover */}
                  <div className={`absolute -inset-0.5 bg-gradient-to-br ${color.bg} rounded-xl blur opacity-0 group-hover:opacity-50 transition-opacity duration-300`}></div>

                  {/* Content */}
                  <div className="relative flex items-center justify-center">
                    <div className={`text-sm font-bold text-${color.text} drop-shadow`}>
                      {categoryNames[category.name] || category.name}
                    </div>

                    {/* Selected Indicator */}
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-md">
                        <span className="text-[10px]">✔</span>
                      </div>
                    )}

                    {/* Shine Effect */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/30 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 rounded-xl"></div>
                  </div>
                </button>
              );
            })}

            {/* Add More Categories Button */}
            <button className="col-span-2 group relative bg-white hover:bg-gray-50 rounded-xl p-3 border-2 border-dashed border-gray-300 hover:border-blue-400 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg">
              <div className="relative flex items-center justify-center">
                <div className="text-xs font-bold text-gray-700 group-hover:text-blue-600 transition-colors">فئات إضافية +</div>
              </div>
            </button>
          </div>

          {/* Support Contact Button - Matching Payment Button Style */}
          {!showSupport ? (
            <button
              onClick={() => {
                playSound('click');
                setShowSupport(true);
                setTimeout(() => setShowSupport(false), 10000);
              }}
              className="w-full mt-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Headphones className="w-6 h-6" />
              <span>الدعم الفني</span>
            </button>
          ) : (
            <div className="mt-4 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-300 rounded-xl p-4 shadow-lg relative overflow-hidden">
              {/* Progress Bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 animate-progress"></div>
              </div>

              <div className="text-center space-y-2 mt-2">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center animate-pulse">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                </div>

                <p className="text-sm font-semibold text-gray-700">
                  للتواصل والدعم الفني
                </p>

                <p className="text-xs text-gray-600">
                  الاتصال على الرقم التالي
                </p>

                <div className="bg-white rounded-lg py-2 px-4 inline-block shadow-sm border border-blue-200">
                  <a
                    href="tel:0507132413"
                    className="text-lg font-bold text-blue-600 hover:text-blue-700 transition-colors direction-ltr inline-block"
                    style={{ direction: 'ltr' }}
                  >
                    0507132413
                  </a>
                </div>

                <div className="pt-2 border-t border-blue-200 mt-2">
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full blur-md opacity-30"></div>
                      <img
                        src="/شعار طيف بدون الاسم .png"
                        alt="Logo"
                        className="relative w-10 h-10 object-contain rounded-full"
                      />
                    </div>
                  </div>
                  <p className="text-xs font-bold text-gray-700">KAYAN Modern Creative</p>
                  <p className="text-xs text-gray-500 mt-1">نظام كيان ERP - إدارة شاملة لأعمالك</p>
                </div>

                <button
                  onClick={() => {
                    playSound('click');
                    setShowSupport(false);
                  }}
                  className="w-full mt-3 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-lg font-bold text-sm transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                >
                  موافق
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Center Panel - Search, Cart & Quick Actions */}
        <div className="flex-1 p-4 overflow-y-auto">
          {/* Search Bar / Barcode */}
          <div className="mb-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="بحث أو باركود..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-10 py-2.5 bg-white border-2 border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    playSound('click');
                    setSearchTerm('');
                  }}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500 hover:text-red-700 transition-colors"
                >
                  <Delete className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowNumpad(!showNumpad)}
              className="px-4 py-2.5 bg-gradient-to-br from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-2"
            >
              <Calculator className="w-4 h-4" />
              <span className="text-sm font-bold">لوحة</span>
            </button>
          </div>

          {/* Shopping Cart */}
          <div className="bg-white rounded-2xl border-2 border-blue-300 mb-4 shadow-lg">
            {/* Elegant Title */}
            <div className="relative mb-2 pt-2">
              <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent"></div>
              <div className="relative flex justify-center">
                <div className="bg-white px-3 py-1 rounded-lg shadow-md border border-blue-300">
                  <h2 className="text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">سلة التسوق</h2>
                </div>
              </div>
            </div>

            <div className="p-3 pt-0">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <ShoppingCart className="w-12 h-12 text-gray-300 mb-2" />
                  <p className="text-sm font-semibold text-gray-400">السلة فارغة</p>
                  <p className="text-xs text-gray-500">اختر المنتجات لإضافتها</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[350px] overflow-y-auto">
                  <div className="grid grid-cols-[40px_1fr_80px_70px_90px_70px_100px_30px] gap-2 text-xs font-bold text-gray-700 bg-gray-100 p-2 rounded-lg sticky top-0">
                    <div className="text-center">#</div>
                    <div>المنتج</div>
                    <div className="text-center">السعر</div>
                    <div className="text-center">العدد</div>
                    <div className="text-center">قبل الضريبة</div>
                    <div className="text-center">الضريبة</div>
                    <div className="text-center">الإجمالي</div>
                    <div></div>
                  </div>

                  {cart.map((item, index) => {
                    const subtotal = item.selling_price * item.quantity;
                    const tax = subtotal * 0.15;
                    const totalWithTax = subtotal + tax;

                    return (
                      <div key={item.id} className="grid grid-cols-[40px_1fr_80px_70px_90px_70px_100px_30px] gap-2 items-center bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-lg p-2 text-xs hover:shadow-md transition-shadow">
                        <div className="text-center font-bold text-blue-600">
                          {index + 1}
                        </div>

                        <div className="min-w-0">
                          <div className="font-bold text-gray-900 truncate" title={item.name}>
                            {item.name}
                          </div>
                          <div className="text-gray-500 font-mono text-[10px]">{item.sku}</div>
                        </div>

                        <div className="text-center font-semibold text-gray-900">
                          {item.selling_price.toFixed(2)}
                        </div>

                        <div className="flex items-center justify-center">
                          <div className="flex items-center bg-white rounded border border-gray-300">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-0.5 hover:bg-gray-100 rounded-r"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 font-bold text-blue-600 min-w-[25px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-0.5 hover:bg-gray-100 rounded-l"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div className="text-center font-semibold text-gray-900">
                          {subtotal.toFixed(2)}
                        </div>

                        <div className="text-center font-semibold text-orange-600">
                          {tax.toFixed(2)}
                        </div>

                        <div className="text-center font-bold text-green-700 bg-green-100 rounded px-1 py-0.5">
                          {totalWithTax.toFixed(2)}
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-100 p-1 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions & Tools */}
          <div className="bg-white rounded-2xl border-2 border-gray-300 mb-4 shadow-lg">
            {/* Elegant Title */}
            <div className="relative mb-2 pt-2">
              <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent"></div>
              <div className="relative flex justify-center">
                <div className="bg-white px-3 py-1 rounded-lg shadow-md border border-gray-300">
                  <h3 className="text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">اختصارات وأدوات سريعة</h3>
                </div>
              </div>
            </div>

            <div className="p-3 pt-0">
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    className={`${action.color} hover:opacity-90 text-white rounded-lg p-3 transition-all flex flex-col items-center justify-center gap-1`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-semibold">{action.name}</span>
                  </button>
                );
              })}
            </div>
            </div>
          </div>

          {/* Products Grid */}
          {selectedCategory && (
            <div className="bg-white rounded-2xl border-2 border-gray-300 shadow-lg">
              {/* Elegant Title */}
              <div className="relative mb-2 pt-2">
                <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent"></div>
                <div className="relative flex justify-center">
                  <div className="bg-white px-3 py-1 rounded-lg shadow-md border border-gray-300 flex items-center gap-2">
                    <h3 className="text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent whitespace-nowrap">
                      {(() => {
                        const category = categories.find(c => c.id === selectedCategory);
                        const catName = category ? categoryNames[category.name] || category.name : 'المنتجات';
                        return selectedCategory === 'all' ? 'جميع المنتجات' : `منتجات ${catName}`;
                      })()}
                    </h3>
                    <span className="text-xs font-semibold text-gray-500">({filteredProducts.length})</span>
                  </div>
                </div>
              </div>

              <div className="p-3 pt-0">
              {filteredProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Package className="w-12 h-12 text-gray-300 mb-2" />
                  <p className="text-sm font-semibold text-gray-400">لا توجد منتجات</p>
                  <p className="text-xs text-gray-500">
                    {searchTerm ? 'جرب البحث عن منتج آخر' : 'لا توجد منتجات في هذه الفئة'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 max-h-[400px] overflow-y-auto">
                  {filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => addToCart(product)}
                      disabled={product.current_stock <= 0}
                      className={`bg-gradient-to-br from-white to-gray-50 hover:from-blue-50 hover:to-cyan-50 border-2 border-gray-200 hover:border-blue-400 rounded-xl p-3 text-right transition-all ${
                        product.current_stock <= 0 ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg hover:scale-105'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <Package className="w-6 h-6 text-blue-500" />
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          product.current_stock > 10
                            ? 'bg-green-100 text-green-800'
                            : product.current_stock > 0
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {product.current_stock}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs mb-1 text-gray-900 line-clamp-2 min-h-[32px]">
                        {product.name}
                      </h4>
                      <p className="text-xs text-gray-600 mb-2">{product.sku}</p>
                      <p className="text-base font-bold text-blue-600">
                        {product.selling_price.toLocaleString()} ر.س
                      </p>
                    </button>
                  ))}
                </div>
              )}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Numpad & Summary */}
        <div className="w-[350px] bg-white border-r border-gray-200 p-4 flex flex-col gap-4">
          {/* Invoice Summary */}
          <div className="relative mb-2">
            {/* Elegant Title */}
            <div className="relative mb-2">
              <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-400 to-transparent"></div>
              <div className="relative flex justify-center">
                <div className="bg-white px-3 py-1 rounded-lg shadow-md border border-orange-300">
                  <h3 className="text-xs font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">ملخص الفاتورة</h3>
                </div>
              </div>
            </div>

            {/* Summary Box */}
            <div className="bg-gradient-to-br from-white via-orange-50 to-white rounded-xl p-2 border border-orange-300 shadow-lg">
              <div className="space-y-1.5 text-right">
                <div className="flex justify-between items-center p-1.5 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="text-xs font-bold text-blue-700">المبلغ الجزئي</span>
                  <span className="text-sm font-bold text-blue-800">{calculateSubtotal().toFixed(2)} ر.س</span>
                </div>

                <div className="flex justify-between items-center p-1.5 bg-orange-50 rounded-lg border border-orange-200">
                  <span className="text-xs font-bold text-orange-700">الضريبة 15%</span>
                  <span className="text-sm font-bold text-orange-800">{calculateTax().toFixed(2)} ر.س</span>
                </div>

                <div className="flex justify-between items-center p-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg shadow-md">
                  <span className="text-xs font-bold text-white">المبلغ شامل الضريبة</span>
                  <span className="text-lg font-black text-white drop-shadow-lg">{calculateTotal().toFixed(2)} ر.س</span>
                </div>
              </div>
            </div>
          </div>

          {/* Numpad */}
          <div className="relative mt-1">
            {/* Elegant Title */}
            <div className="relative mb-2">
              <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent"></div>
              <div className="relative flex justify-center">
                <div className="bg-white px-3 py-1 rounded-lg shadow-md border border-blue-300">
                  <h3 className="text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">لوحة الأرقام</h3>
                </div>
              </div>
            </div>

            {/* Numpad Grid */}
            <div className="bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 rounded-xl p-2 shadow-xl border border-gray-300">
              <div className="grid grid-cols-3 gap-1.5">
                {/* Number Buttons - 3D Design */}
                {['9', '8', '7', '6', '5', '4', '3', '2', '1'].map((num) => (
                  <button
                    key={num}
                    onClick={() => {
                      playSound('beep');
                      handleNumpadClick(num);
                    }}
                    className="group relative bg-gradient-to-br from-white via-blue-50 to-white hover:from-blue-100 hover:via-cyan-100 hover:to-blue-100 border-2 border-gray-300 hover:border-blue-400 rounded-xl p-3 text-2xl font-black text-gray-800 hover:text-blue-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110 hover:-translate-y-1 active:scale-95 active:translate-y-0 overflow-hidden"
                    style={{
                      boxShadow: '0 6px 0 0 rgba(59, 130, 246, 0.3), 0 8px 15px rgba(0, 0, 0, 0.2)'
                    }}
                  >
                    {/* 3D Top Shine */}
                    <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl"></div>
                    {/* Glow Effect */}
                    <div className="absolute -inset-1 bg-gradient-to-br from-blue-400 via-cyan-400 to-blue-500 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                    {/* Inner Shadow */}
                    <div className="absolute inset-2 bg-gradient-to-br from-blue-200/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <span className="relative drop-shadow-md">{num}</span>
                  </button>
                ))}

                {/* Special Buttons - 3D Design */}
                <button
                  onClick={() => {
                    playSound('beep');
                    handleNumpadClick('00');
                  }}
                  className="group relative bg-gradient-to-br from-white via-green-50 to-white hover:from-green-100 hover:via-emerald-100 hover:to-green-100 border-2 border-gray-300 hover:border-green-400 rounded-xl p-3 text-xl font-black text-gray-800 hover:text-green-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110 hover:-translate-y-1 active:scale-95 active:translate-y-0 overflow-hidden"
                  style={{
                    boxShadow: '0 6px 0 0 rgba(34, 197, 94, 0.3), 0 8px 15px rgba(0, 0, 0, 0.2)'
                  }}
                >
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl"></div>
                  <div className="absolute -inset-1 bg-gradient-to-br from-green-400 via-emerald-400 to-green-500 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                  <span className="relative drop-shadow-md">00</span>
                </button>

                <button
                  onClick={() => {
                    playSound('beep');
                    handleNumpadClick('0');
                  }}
                  className="group relative bg-gradient-to-br from-white via-blue-50 to-white hover:from-blue-100 hover:via-cyan-100 hover:to-blue-100 border-2 border-gray-300 hover:border-blue-400 rounded-xl p-3 text-2xl font-black text-gray-800 hover:text-blue-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110 hover:-translate-y-1 active:scale-95 active:translate-y-0 overflow-hidden"
                  style={{
                    boxShadow: '0 6px 0 0 rgba(59, 130, 246, 0.3), 0 8px 15px rgba(0, 0, 0, 0.2)'
                  }}
                >
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl"></div>
                  <div className="absolute -inset-1 bg-gradient-to-br from-blue-400 via-cyan-400 to-blue-500 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                  <span className="relative drop-shadow-md">0</span>
                </button>

                <button
                  onClick={() => {
                    playSound('beep');
                    handleNumpadClick('.');
                  }}
                  className="group relative bg-gradient-to-br from-white via-orange-50 to-white hover:from-orange-100 hover:via-red-100 hover:to-orange-100 border-2 border-gray-300 hover:border-orange-400 rounded-xl p-3 text-2xl font-black text-gray-800 hover:text-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110 hover:-translate-y-1 active:scale-95 active:translate-y-0 overflow-hidden"
                  style={{
                    boxShadow: '0 6px 0 0 rgba(249, 115, 22, 0.3), 0 8px 15px rgba(0, 0, 0, 0.2)'
                  }}
                >
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl"></div>
                  <div className="absolute -inset-1 bg-gradient-to-br from-orange-400 via-red-400 to-orange-500 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                  <span className="relative drop-shadow-md">.</span>
                </button>

              {/* Action Buttons - Delete, Search, Clear */}
              <button
                onClick={() => {
                  playSound('click');
                  handleNumpadClick('←');
                }}
                className="group relative bg-gradient-to-br from-red-500 via-red-400 to-red-500 hover:from-red-600 hover:via-red-500 hover:to-red-600 border-2 border-red-600 hover:border-red-700 rounded-xl p-3 flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110 hover:-translate-y-1 active:scale-95 active:translate-y-0 text-white overflow-hidden"
                style={{
                  boxShadow: '0 6px 0 0 rgba(220, 38, 38, 0.4), 0 8px 15px rgba(0, 0, 0, 0.2)'
                }}
              >
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl"></div>
                <div className="absolute -inset-1 bg-red-600 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                <Delete className="w-5 h-5 relative drop-shadow-md" />
              </button>

              <button
                onClick={() => {
                  playSound('success');
                  if (searchTerm) {
                    const foundProduct = filteredProducts[0];
                    if (foundProduct) {
                      addToCart(foundProduct);
                      setSearchTerm('');
                    }
                  }
                }}
                className="group relative bg-gradient-to-br from-green-500 via-green-400 to-green-500 hover:from-green-600 hover:via-green-500 hover:to-green-600 border-2 border-green-600 hover:border-green-700 rounded-xl p-3 flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110 hover:-translate-y-1 active:scale-95 active:translate-y-0 text-white overflow-hidden"
                style={{
                  boxShadow: '0 6px 0 0 rgba(34, 197, 94, 0.4), 0 8px 15px rgba(0, 0, 0, 0.2)'
                }}
              >
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl"></div>
                <div className="absolute -inset-1 bg-green-600 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                <Check className="w-5 h-5 relative drop-shadow-md" />
              </button>

              <button
                onClick={() => {
                  playSound('error');
                  setSearchTerm('');
                }}
                className="group relative bg-gradient-to-br from-orange-500 via-orange-400 to-orange-500 hover:from-orange-600 hover:via-orange-500 hover:to-orange-600 border-2 border-orange-600 hover:border-orange-700 rounded-xl p-3 flex items-center justify-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 hover:-translate-y-1 active:scale-95 active:translate-y-0 text-white overflow-hidden"
                style={{
                  boxShadow: '0 6px 0 0 rgba(249, 115, 22, 0.4), 0 8px 15px rgba(0, 0, 0, 0.2)'
                }}
              >
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl"></div>
                <div className="absolute -inset-1 bg-orange-600 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                <XCircle className="w-5 h-5 relative drop-shadow-md" />
                <span className="text-xs font-bold relative drop-shadow-md">مسح</span>
              </button>
              </div>
            </div>
          </div>

          {/* Payment Methods Button */}
          <button
            onClick={() => setShowPaymentMethods(!showPaymentMethods)}
            className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <CreditCard className="w-6 h-6" />
            <span>طرق الدفع</span>
          </button>

          {/* Payment Methods Modal */}
          {showPaymentMethods && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowPaymentMethods(false)}>
              <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800">طرق الدفع</h3>
                  <button
                    onClick={() => setShowPaymentMethods(false)}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-3">
                  {paymentMethods.map((method) => {
                    const Icon = method.icon;
                    const isSelected = selectedPaymentMethod === method.id;

                    return (
                      <div key={method.id}>
                        <button
                          onClick={() => {
                            playSound('click');
                            setSelectedPaymentMethod(method.id);
                            if (method.id === 'cash') {
                              setShowCashOptions(!showCashOptions);
                            } else {
                              setShowCashOptions(false);
                            }
                          }}
                          className={`w-full p-3 bg-gradient-to-r ${method.color} hover:opacity-90 text-white rounded-xl transition-all flex items-center gap-3 shadow-md ${
                            isSelected ? 'ring-4 ring-blue-300' : ''
                          }`}
                        >
                          <Icon className="w-6 h-6" />
                          <span className="text-sm font-bold">{method.name}</span>
                        </button>

                        {/* Cash Options */}
                        {method.id === 'cash' && showCashOptions && (
                          <div className="mt-3 p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                            <div className="grid grid-cols-3 gap-2 mb-3">
                              {[50, 100, 200, 300, 400, 500].map((amount) => (
                                <button
                                  key={amount}
                                  onClick={() => {
                                    playSound('beep');
                                    setCashAmount(amount.toString());
                                  }}
                                  className="p-2 bg-white hover:bg-blue-50 border-2 border-gray-300 hover:border-blue-400 rounded-lg text-sm font-bold text-gray-700 hover:text-blue-600 transition-all shadow-sm hover:shadow-md"
                                >
                                  {amount} ريال
                                </button>
                              ))}
                            </div>

                            <div className="space-y-2">
                              <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">المبلغ المستلم</label>
                                <input
                                  type="number"
                                  value={cashAmount}
                                  onChange={(e) => setCashAmount(e.target.value)}
                                  placeholder="أدخل المبلغ"
                                  className="w-full p-2 border-2 border-gray-300 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="p-2 bg-blue-50 rounded-lg border border-blue-200">
                                  <span className="text-gray-600">المستلم:</span>
                                  <span className="font-bold text-blue-600 mr-1">{cashAmount || '0'} ريال</span>
                                </div>
                                <div className="p-2 bg-green-50 rounded-lg border border-green-200">
                                  <span className="text-gray-600">المتبقي:</span>
                                  <span className="font-bold text-green-600 mr-1">
                                    {cashAmount ? Math.max(0, parseFloat(cashAmount) - calculateTotal()).toFixed(2) : '0'} ريال
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      playSound('success');
                      // Execute payment logic
                      setShowPaymentMethods(false);
                    }}
                    className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
                  >
                    تنفيذ وطباعة
                  </button>
                  <button
                    onClick={() => {
                      playSound('error');
                      setShowPaymentMethods(false);
                      setSelectedPaymentMethod('');
                      setCashAmount('');
                      setShowCashOptions(false);
                    }}
                    className="flex-1 py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
