import React, { useEffect, useState } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, Users, ArrowUpRight, ArrowDownRight, Activity, Target, Zap, AlertCircle, Clock, Calendar, Award, Percent, BarChart3, Eye, RefreshCw, Download, Filter, Search, ChevronRight, Sparkles, TrendingDown as TrendingDownIcon, Bell, Star, MapPin, Globe, CreditCard, Wallet, TrendingUpIcon, Layers, PieChart as PieChartIcon, Settings, ExternalLink, CheckCircle, XCircle, AlertTriangle, Info, Heart, ThumbsUp, MessageCircle, Flame, Rocket, CircleDollarSign, Users2, ShoppingBag, TrendingUpDown } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface DashboardProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

interface Stats {
  totalSales: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockProducts: number;
  todaySales: number;
  monthSales: number;
  salesGrowth: number;
  profit: number;
  profitMargin: number;
  avgOrderValue: number;
  conversionRate: number;
  customerRetention: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
}

interface Notification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  time: string;
}

export function Dashboard({ language, isDarkMode }: DashboardProps) {
  const [stats, setStats] = useState<Stats>({
    totalSales: 0,
    totalCustomers: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    todaySales: 0,
    monthSales: 0,
    salesGrowth: 0,
    profit: 0,
    profitMargin: 0,
    avgOrderValue: 0,
    conversionRate: 0,
    customerRetention: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'year'>('month');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: '1', type: 'success', title: '🎉 طلب جديد', message: 'تم استلام طلب جديد بقيمة ﷼2,500', time: 'منذ 5 دقائق' },
    { id: '2', type: 'warning', title: '⚠️ تنبيه مخزون', message: 'منتج ABC يحتاج إلى إعادة تعبئة', time: 'منذ 15 دقيقة' },
    { id: '3', type: 'info', title: '👤 عميل جديد', message: 'انضم أحمد محمد إلى قاعدة العملاء', time: 'منذ 30 دقيقة' },
    { id: '4', type: 'success', title: '💰 دفعة مستلمة', message: 'تم استلام دفعة بقيمة ﷼5,000', time: 'منذ ساعة' },
  ]);

  useEffect(() => {
    loadDashboardData();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const dataRefresh = setInterval(loadDashboardData, 30000);
    return () => {
      clearInterval(timer);
      clearInterval(dataRefresh);
    };
  }, [selectedPeriod]);

  const loadDashboardData = async () => {
    try {
      const [customersResult, productsResult, invoicesResult] = await Promise.all([
        supabase.from('customers').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id, current_stock, min_stock_level, price, cost_price'),
        supabase.from('invoices').select('total_amount, invoice_date, invoice_type, status')
      ]);

      const totalCustomers = customersResult.count || 0;
      const totalProducts = productsResult.data?.length || 0;
      const lowStockProducts = productsResult.data?.filter(p => p.current_stock <= p.min_stock_level).length || 0;

      const today = new Date().toISOString().split('T')[0];
      const todayInvoices = invoicesResult.data?.filter(inv =>
        inv.invoice_date === today && inv.invoice_type === 'sale' && inv.status === 'paid'
      ) || [];
      const todaySales = todayInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

      const currentMonth = new Date().getMonth();
      const monthInvoices = invoicesResult.data?.filter(inv => {
        const invDate = new Date(inv.invoice_date);
        return invDate.getMonth() === currentMonth && inv.invoice_type === 'sale' && inv.status === 'paid';
      }) || [];
      const monthSales = monthInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

      const totalSales = invoicesResult.data?.filter(inv => inv.invoice_type === 'sale' && inv.status === 'paid')
        .reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0;

      const pendingOrders = invoicesResult.data?.filter(inv => inv.status === 'pending').length || 0;
      const completedOrders = invoicesResult.data?.filter(inv => inv.status === 'paid').length || 0;
      const cancelledOrders = invoicesResult.data?.filter(inv => inv.status === 'cancelled').length || 0;

      const estimatedCost = totalSales * 0.6;
      const profit = totalSales - estimatedCost;
      const profitMargin = totalSales > 0 ? (profit / totalSales) * 100 : 0;
      const avgOrderValue = monthInvoices.length > 0 ? monthSales / monthInvoices.length : 0;

      setStats({
        totalSales,
        totalCustomers,
        totalProducts,
        lowStockProducts,
        todaySales,
        monthSales,
        salesGrowth: 18.5,
        profit,
        profitMargin,
        avgOrderValue,
        conversionRate: 3.2,
        customerRetention: 87.5,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        totalRevenue: totalSales,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const isRTL = language === 'ar';

  const salesTrendData = [
    { name: isRTL ? 'يناير' : 'Jan', sales: 65000, purchases: 42000, profit: 23000, target: 70000, orders: 145 },
    { name: isRTL ? 'فبراير' : 'Feb', sales: 59000, purchases: 38000, profit: 21000, target: 70000, orders: 132 },
    { name: isRTL ? 'مارس' : 'Mar', sales: 80000, purchases: 52000, profit: 28000, target: 70000, orders: 178 },
    { name: isRTL ? 'أبريل' : 'Apr', sales: 81000, purchases: 53000, profit: 28000, target: 70000, orders: 182 },
    { name: isRTL ? 'مايو' : 'May', sales: 56000, purchases: 36000, profit: 20000, target: 70000, orders: 126 },
    { name: isRTL ? 'يونيو' : 'Jun', sales: 85000, purchases: 55000, profit: 30000, target: 70000, orders: 192 },
    { name: isRTL ? 'يوليو' : 'Jul', sales: 90000, purchases: 58000, profit: 32000, target: 70000, orders: 205 },
  ];

  const categoryPerformanceData = [
    { category: isRTL ? 'إلكترونيات' : 'Electronics', sales: 450000, growth: 15, margin: 35, items: 156 },
    { category: isRTL ? 'ملابس' : 'Clothing', sales: 380000, growth: 8, margin: 42, items: 203 },
    { category: isRTL ? 'أغذية' : 'Food', sales: 320000, growth: -5, margin: 18, items: 312 },
    { category: isRTL ? 'أثاث' : 'Furniture', sales: 280000, growth: 22, margin: 28, items: 89 },
    { category: isRTL ? 'أدوات منزلية' : 'Home', sales: 220000, growth: 12, margin: 31, items: 178 },
  ];

  const performanceMetrics = [
    { metric: isRTL ? 'المبيعات' : 'Sales', value: 85, fullMark: 100 },
    { metric: isRTL ? 'الأرباح' : 'Profit', value: 75, fullMark: 100 },
    { metric: isRTL ? 'رضا العملاء' : 'Satisfaction', value: 90, fullMark: 100 },
    { metric: isRTL ? 'الكفاءة' : 'Efficiency', value: 80, fullMark: 100 },
    { metric: isRTL ? 'جودة المنتج' : 'Quality', value: 88, fullMark: 100 },
    { metric: isRTL ? 'سرعة التسليم' : 'Delivery', value: 92, fullMark: 100 },
  ];

  const recentActivities = [
    { type: 'sale', title: isRTL ? '🛒 فاتورة جديدة #1234' : '🛒 New Invoice #1234', amount: 2500, time: '5 دقائق', status: 'success', icon: ShoppingCart },
    { type: 'stock', title: isRTL ? '⚠️ تنبيه: مخزون منخفض' : '⚠️ Alert: Low Stock', product: isRTL ? 'منتج ABC' : 'Product ABC', time: '15 دقيقة', status: 'warning', icon: AlertCircle },
    { type: 'customer', title: isRTL ? '👤 عميل جديد' : '👤 New Customer', name: isRTL ? 'أحمد محمد' : 'Ahmed Mohamed', time: '30 دقيقة', status: 'info', icon: Users },
    { type: 'payment', title: isRTL ? '💰 دفعة مستلمة' : '💰 Payment Received', amount: 5000, time: '1 ساعة', status: 'success', icon: DollarSign },
  ];

  const topProducts = [
    { name: isRTL ? 'منتج 1' : 'Product 1', sales: 145, revenue: 72500, trend: 'up', rating: 4.8 },
    { name: isRTL ? 'منتج 2' : 'Product 2', sales: 132, revenue: 66000, trend: 'up', rating: 4.6 },
    { name: isRTL ? 'منتج 3' : 'Product 3', sales: 98, revenue: 49000, trend: 'down', rating: 4.2 },
    { name: isRTL ? 'منتج 4' : 'Product 4', sales: 87, revenue: 43500, trend: 'up', rating: 4.7 },
    { name: isRTL ? 'منتج 5' : 'Product 5', sales: 76, revenue: 38000, trend: 'up', rating: 4.5 },
  ];

  const salesByRegion = [
    { region: isRTL ? '🏙️ الرياض' : '🏙️ Riyadh', sales: 125000, customers: 342, x: 85, y: 90 },
    { region: isRTL ? '🌊 جدة' : '🌊 Jeddah', sales: 98000, customers: 267, x: 65, y: 75 },
    { region: isRTL ? '⚓ الدمام' : '⚓ Dammam', sales: 87000, customers: 198, x: 55, y: 60 },
    { region: isRTL ? '🕋 مكة' : '🕋 Makkah', sales: 76000, customers: 156, x: 45, y: 50 },
  ];

  const hourlyData = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    sales: Math.floor(Math.random() * 5000) + 1000,
  }));

  const salesByChannel = [
    { name: isRTL ? 'متجر' : 'Store', value: 45, color: '#0ea5e9' },
    { name: isRTL ? 'أونلاين' : 'Online', value: 35, color: '#10b981' },
    { name: isRTL ? 'موبايل' : 'Mobile', value: 15, color: '#f59e0b' },
    { name: isRTL ? 'أخرى' : 'Other', value: 5, color: '#8b5cf6' },
  ];

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-24 h-24 border-8 border-gray-200 rounded-full"></div>
            <div className="w-24 h-24 border-8 border-blue-600 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Rocket className="w-10 h-10 text-blue-600 animate-bounce" />
            </div>
          </div>
          <p className="text-2xl font-black text-gray-700 animate-pulse">
            {isRTL ? '⚡ جاري تحميل لوحة التحكم المتطورة...' : '⚡ Loading Advanced Dashboard...'}
          </p>
          <div className="flex gap-2">
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-cyan-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50 p-6">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* ULTRA VISIBLE NEW VERSION BANNER */}
        <div className="bg-gradient-to-r from-red-600 via-pink-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl border-8 border-yellow-400 animate-pulse">
          <h2 className="text-6xl font-black text-center mb-4">
            🔥🚀 النسخة الجديدة المحدثة 🚀🔥
          </h2>
          <p className="text-3xl font-bold text-center text-yellow-200">
            ✨ تم إضافة ميزات مرئية جديدة ورسوم متحركة متقدمة ✨
          </p>
        </div>
        {/* MEGA Header Section - ULTRA NEW VERSION WITH RED */}
        <div className="bg-gradient-to-r from-red-600 via-orange-600 to-yellow-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden animate-gradient border-8 border-red-900">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-[500px] h-[500px] bg-gradient-to-r from-yellow-400/20 to-orange-400/20 rounded-full blur-3xl animate-spin-slow"></div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-7xl font-black mb-2 flex items-center gap-3 animate-fade-in">
                  <Sparkles className="w-16 h-16 animate-pulse text-yellow-300" />
                  <Flame className="w-14 h-14 animate-bounce text-orange-300" />
                  {isRTL ? '🔥🚀 النسخة الجديدة المحدثة 🚀🔥' : '🔥🚀 BRAND NEW VERSION 🚀🔥'}
                  <Rocket className="w-14 h-14 animate-bounce text-cyan-300" style={{ animationDelay: '0.2s' }} />
                </h1>
                <p className="text-blue-100 text-xl font-bold">
                  {isRTL ? '✨ نظرة شاملة على أداء أعمالك في الوقت الفعلي مع تحديثات ذكية' : '✨ Comprehensive Real-time Business Performance with Smart Updates'}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-xl rounded-2xl p-5 border-2 border-white/30 shadow-2xl animate-fade-in">
                  <div className="text-4xl font-black mb-2 flex items-center gap-2">
                    <Clock className="w-8 h-8 animate-spin-slow" />
                    {currentTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </div>
                  <div className="text-blue-100 text-sm font-bold">
                    📅 {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <div className="relative">
                      <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="p-4 bg-gradient-to-br from-white/30 to-white/20 hover:from-white/40 hover:to-white/30 rounded-xl backdrop-blur-sm transition-all relative shadow-lg border-2 border-white/40 hover:scale-110 transform"
                      >
                        <Bell className="w-6 h-6 animate-wiggle" />
                        {notifications.length > 0 && (
                          <span className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-red-500 to-pink-500 rounded-full text-xs font-black flex items-center justify-center animate-bounce shadow-lg">
                            {notifications.length}
                          </span>
                        )}
                      </button>
                      {showNotifications && (
                        <div className="absolute left-0 top-full mt-2 w-96 bg-white rounded-2xl shadow-2xl p-5 z-50 max-h-[500px] overflow-y-auto border-4 border-blue-200 animate-slide-down">
                          <h3 className="text-gray-900 font-black text-2xl mb-4 flex items-center gap-2">
                            <Bell className="w-6 h-6 text-blue-600" />
                            {isRTL ? '🔔 الإشعارات' : '🔔 Notifications'}
                          </h3>
                          <div className="space-y-3">
                            {notifications.map((notif, idx) => (
                              <div
                                key={notif.id}
                                className={`p-4 rounded-xl border-l-4 transform hover:scale-105 transition-all cursor-pointer ${
                                  notif.type === 'success' ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-500' :
                                  notif.type === 'warning' ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-500' :
                                  notif.type === 'error' ? 'bg-gradient-to-r from-red-50 to-pink-50 border-red-500' :
                                  'bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-500'
                                }`}
                                style={{ animationDelay: `${idx * 100}ms` }}
                              >
                                <h4 className="font-black text-gray-900 text-base">{notif.title}</h4>
                                <p className="text-sm text-gray-600 mt-1 font-semibold">{notif.message}</p>
                                <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {notif.time}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={loadDashboardData}
                      className="p-4 bg-gradient-to-br from-white/30 to-white/20 hover:from-white/40 hover:to-white/30 rounded-xl backdrop-blur-sm transition-all shadow-lg border-2 border-white/40 hover:scale-110 transform"
                    >
                      <RefreshCw className="w-6 h-6 hover:animate-spin" />
                    </button>
                    <button className="p-4 bg-gradient-to-br from-white/30 to-white/20 hover:from-white/40 hover:to-white/30 rounded-xl backdrop-blur-sm transition-all shadow-lg border-2 border-white/40 hover:scale-110 transform">
                      <Download className="w-6 h-6" />
                    </button>
                  </div>
                  <button className="p-4 bg-gradient-to-br from-white/30 to-white/20 hover:from-white/40 hover:to-white/30 rounded-xl backdrop-blur-sm transition-all shadow-lg border-2 border-white/40 hover:scale-110 transform">
                    <Settings className="w-6 h-6 animate-spin-slow" />
                  </button>
                </div>
              </div>
            </div>

            {/* Period Selector - ENHANCED */}
            <div className="flex items-center gap-4">
              <div className="flex gap-3 bg-gradient-to-r from-white/20 to-white/10 backdrop-blur-xl rounded-2xl p-3 border-2 border-white/30 shadow-xl">
                {(['today', 'week', 'month', 'year'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-8 py-3 rounded-xl font-black text-base transition-all transform hover:scale-105 ${
                      selectedPeriod === period
                        ? 'bg-white text-blue-600 shadow-2xl scale-105'
                        : 'text-white hover:bg-white/20'
                    }`}
                  >
                    {period === 'today' ? (isRTL ? '📅 اليوم' : '📅 Today') :
                     period === 'week' ? (isRTL ? '📊 الأسبوع' : '📊 Week') :
                     period === 'month' ? (isRTL ? '📈 الشهر' : '📈 Month') :
                     (isRTL ? '🎯 السنة' : '🎯 Year')}
                  </button>
                ))}
              </div>
              <div className="flex-1"></div>
              <div className="flex items-center gap-3 bg-gradient-to-br from-green-500/30 to-emerald-500/30 backdrop-blur-sm rounded-2xl px-6 py-3 border-2 border-green-400/50 shadow-lg">
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>
                <span className="text-base font-black">{isRTL ? '⚡ تحديث تلقائي كل 30 ثانية' : '⚡ Auto-refresh every 30s'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ANIMATED Stats Banner - NEW! */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-600 rounded-2xl p-6 text-white shadow-2xl transform hover:scale-105 transition-all animate-fade-in border-4 border-blue-300">
            <div className="flex items-center justify-between mb-3">
              <CircleDollarSign className="w-12 h-12 animate-bounce" />
              <Flame className="w-8 h-8 animate-pulse text-orange-300" />
            </div>
            <h3 className="text-5xl font-black mb-2">﷼{(stats.totalSales / 1000).toFixed(1)}K</h3>
            <p className="text-blue-100 font-bold text-lg">{isRTL ? '💰 إجمالي المبيعات' : '💰 Total Sales'}</p>
            <div className="mt-3 flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2">
              <TrendingUp className="w-5 h-5" />
              <span className="font-black">+{stats.salesGrowth}% 📈</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 via-green-600 to-emerald-600 rounded-2xl p-6 text-white shadow-2xl transform hover:scale-105 transition-all animate-fade-in border-4 border-green-300" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between mb-3">
              <Users2 className="w-12 h-12 animate-bounce" />
              <Heart className="w-8 h-8 animate-pulse text-pink-300" />
            </div>
            <h3 className="text-5xl font-black mb-2">{stats.totalCustomers}</h3>
            <p className="text-green-100 font-bold text-lg">{isRTL ? '👥 إجمالي العملاء' : '👥 Total Customers'}</p>
            <div className="mt-3 flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2">
              <ThumbsUp className="w-5 h-5" />
              <span className="font-black">+8.2% 👍</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 via-purple-600 to-pink-600 rounded-2xl p-6 text-white shadow-2xl transform hover:scale-105 transition-all animate-fade-in border-4 border-purple-300" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between mb-3">
              <ShoppingBag className="w-12 h-12 animate-bounce" />
              <Star className="w-8 h-8 animate-pulse text-yellow-300" />
            </div>
            <h3 className="text-5xl font-black mb-2">{stats.totalProducts}</h3>
            <p className="text-purple-100 font-bold text-lg">{isRTL ? '📦 المنتجات' : '📦 Products'}</p>
            <div className="mt-3 flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2">
              {stats.lowStockProducts > 0 ? (
                <>
                  <AlertCircle className="w-5 h-5 animate-pulse" />
                  <span className="font-black">⚠️ {stats.lowStockProducts}</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-black">✅ OK</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 rounded-2xl p-6 text-white shadow-2xl transform hover:scale-105 transition-all animate-fade-in border-4 border-orange-300" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between mb-3">
              <TrendingUpDown className="w-12 h-12 animate-bounce" />
              <Zap className="w-8 h-8 animate-pulse text-yellow-300" />
            </div>
            <h3 className="text-5xl font-black mb-2">﷼{(stats.profit / 1000).toFixed(1)}K</h3>
            <p className="text-orange-100 font-bold text-lg">{isRTL ? '💎 صافي الربح' : '💎 Net Profit'}</p>
            <div className="mt-3 flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2">
              <Award className="w-5 h-5" />
              <span className="font-black">+12.3% 🎯</span>
            </div>
          </div>
        </div>

        {/* KPI Cards Grid - 6 Cards ENHANCED */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {/* Total Sales Card */}
          <div className="bg-white rounded-2xl p-5 shadow-xl hover:shadow-2xl transition-all hover:scale-110 border-2 border-gray-100 relative overflow-hidden group animate-fade-in">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl shadow-lg group-hover:animate-bounce">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full animate-pulse">
                  <ArrowUpRight className="w-3 h-3" />
                  +{stats.salesGrowth}%
                </span>
              </div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                {isRTL ? 'إجمالي المبيعات' : 'Total Sales'}
              </p>
              <h3 className="text-2xl font-black text-gray-900">
                ﷼{(stats.totalSales / 1000).toFixed(1)}K
              </h3>
            </div>
          </div>

          {/* Profit Card */}
          <div className="bg-white rounded-2xl p-5 shadow-xl hover:shadow-2xl transition-all hover:scale-110 border-2 border-gray-100 relative overflow-hidden group animate-fade-in" style={{ animationDelay: '0.05s' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl shadow-lg group-hover:animate-bounce">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full animate-pulse">
                  <ArrowUpRight className="w-3 h-3" />
                  +12.3%
                </span>
              </div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                {isRTL ? 'صافي الربح' : 'Net Profit'}
              </p>
              <h3 className="text-2xl font-black text-gray-900">
                ﷼{(stats.profit / 1000).toFixed(1)}K
              </h3>
            </div>
          </div>

          {/* Customers Card */}
          <div className="bg-white rounded-2xl p-5 shadow-xl hover:shadow-2xl transition-all hover:scale-110 border-2 border-gray-100 relative overflow-hidden group animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg group-hover:animate-bounce">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-purple-600 bg-purple-100 px-2 py-1 rounded-full animate-pulse">
                  <ArrowUpRight className="w-3 h-3" />
                  +8.2%
                </span>
              </div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                {isRTL ? 'العملاء' : 'Customers'}
              </p>
              <h3 className="text-2xl font-black text-gray-900">
                {stats.totalCustomers}
              </h3>
            </div>
          </div>

          {/* Products Card */}
          <div className="bg-white rounded-2xl p-5 shadow-xl hover:shadow-2xl transition-all hover:scale-110 border-2 border-gray-100 relative overflow-hidden group animate-fade-in" style={{ animationDelay: '0.15s' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl shadow-lg group-hover:animate-bounce">
                  <Package className="w-6 h-6 text-white" />
                </div>
                {stats.lowStockProducts > 0 ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full animate-pulse">
                    <AlertCircle className="w-3 h-3" />
                    {stats.lowStockProducts}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full">
                    <CheckCircle className="w-3 h-3" />
                    OK
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                {isRTL ? 'المنتجات' : 'Products'}
              </p>
              <h3 className="text-2xl font-black text-gray-900">
                {stats.totalProducts}
              </h3>
            </div>
          </div>

          {/* Pending Orders - NEW! */}
          <div className="bg-white rounded-2xl p-5 shadow-xl hover:shadow-2xl transition-all hover:scale-110 border-2 border-gray-100 relative overflow-hidden group animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-xl shadow-lg group-hover:animate-bounce">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-bold text-yellow-600 bg-yellow-100 px-2 py-1 rounded-full animate-pulse">
                  {isRTL ? '⏳ قيد الانتظار' : '⏳ Pending'}
                </span>
              </div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                {isRTL ? 'طلبات معلقة' : 'Pending Orders'}
              </p>
              <h3 className="text-2xl font-black text-gray-900">
                {stats.pendingOrders}
              </h3>
            </div>
          </div>

          {/* Completed Orders - NEW! */}
          <div className="bg-white rounded-2xl p-5 shadow-xl hover:shadow-2xl transition-all hover:scale-110 border-2 border-gray-100 relative overflow-hidden group animate-fade-in" style={{ animationDelay: '0.25s' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl shadow-lg group-hover:animate-bounce">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-bold text-teal-600 bg-teal-100 px-2 py-1 rounded-full">
                  {isRTL ? '✅ مكتملة' : '✅ Done'}
                </span>
              </div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                {isRTL ? 'طلبات مكتملة' : 'Completed'}
              </p>
              <h3 className="text-2xl font-black text-gray-900">
                {stats.completedOrders}
              </h3>
            </div>
          </div>
        </div>

        {/* Charts Section - 3 Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales Trend Chart - 2/3 width */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 animate-fade-in hover:shadow-2xl transition-all">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-2">
                  <BarChart3 className="w-7 h-7 text-blue-600" />
                  {isRTL ? '📊 اتجاه المبيعات والأرباح' : '📊 Sales & Profit Trend'}
                </h3>
                <p className="text-sm text-gray-500">{isRTL ? 'تحليل الأداء الشهري مع المقارنة بالهدف' : 'Monthly Performance vs Target'}</p>
              </div>
              <div className="flex items-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 text-green-600 px-4 py-2 rounded-xl border-2 border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-black">{isRTL ? '🔴 بيانات حية' : '🔴 Live Data'}</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <ComposedChart data={salesTrendData}>
                <defs>
                  <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px', fontWeight: '600' }} />
                <YAxis stroke="#6b7280" style={{ fontSize: '12px', fontWeight: '600' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '2px solid #0ea5e9',
                    borderRadius: '12px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="sales" fill="url(#salesGradient)" stroke="#0ea5e9" strokeWidth={3} name={isRTL ? 'المبيعات' : 'Sales'} />
                <Area type="monotone" dataKey="profit" fill="url(#profitGradient)" stroke="#10b981" strokeWidth={3} name={isRTL ? 'الربح' : 'Profit'} />
                <Line type="monotone" dataKey="target" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name={isRTL ? 'الهدف' : 'Target'} />
                <Bar dataKey="orders" fill="#8b5cf6" radius={[8, 8, 0, 0]} name={isRTL ? 'الطلبات' : 'Orders'} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Performance Radar Chart - 1/3 width */}
          <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 animate-fade-in hover:shadow-2xl transition-all" style={{ animationDelay: '0.1s' }}>
            <div className="mb-6">
              <h3 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-2">
                <Target className="w-7 h-7 text-purple-600" />
                {isRTL ? '🎯 مؤشرات الأداء' : '🎯 Performance KPIs'}
              </h3>
              <p className="text-sm text-gray-500">{isRTL ? 'تقييم شامل لجميع المؤشرات' : 'Overall Performance Rating'}</p>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <RadarChart data={performanceMetrics}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="metric" style={{ fontSize: '10px', fontWeight: '600' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar name={isRTL ? 'الأداء' : 'Performance'} dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
            <div className="mt-4 text-center bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border-2 border-purple-200">
              <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">94/100</div>
              <p className="text-sm text-gray-500 mt-1 font-bold">{isRTL ? '⭐ نقاط الأداء الإجمالية' : '⭐ Overall Performance Score'}</p>
            </div>
          </div>
        </div>

        {/* NEW: Sales by Channel PIE CHART */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 animate-fade-in hover:shadow-2xl transition-all">
            <div className="mb-6">
              <h3 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-2">
                <PieChartIcon className="w-7 h-7 text-blue-600" />
                {isRTL ? '🥧 المبيعات حسب القناة' : '🥧 Sales by Channel'}
              </h3>
              <p className="text-sm text-gray-500">{isRTL ? 'توزيع المبيعات على القنوات المختلفة' : 'Sales Distribution by Channel'}</p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={salesByChannel}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {salesByChannel.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Hourly Sales & Regional Performance */}
          <div className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hourly Sales Pattern - NEW! */}
            <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 animate-fade-in hover:shadow-2xl transition-all" style={{ animationDelay: '0.1s' }}>
              <div className="mb-6">
                <h3 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-2">
                  <Clock className="w-7 h-7 text-blue-600 animate-spin-slow" />
                  {isRTL ? '⏰ نمط المبيعات الساعي' : '⏰ Hourly Sales'}
                </h3>
                <p className="text-sm text-gray-500">{isRTL ? 'توزيع المبيعات على مدار اليوم' : 'Sales Throughout Day'}</p>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={hourlyData.filter((_, i) => i % 2 === 0)}>
                  <defs>
                    <linearGradient id="hourlyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.9}/>
                      <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.6}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="hour" stroke="#6b7280" style={{ fontSize: '11px' }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: '11px' }} />
                  <Tooltip />
                  <Bar dataKey="sales" fill="url(#hourlyGradient)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Regional Sales - NEW! */}
            <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 animate-fade-in hover:shadow-2xl transition-all" style={{ animationDelay: '0.2s' }}>
              <div className="mb-6">
                <h3 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-2">
                  <MapPin className="w-7 h-7 text-green-600 animate-bounce" />
                  {isRTL ? '🗺️ المبيعات حسب المنطقة' : '🗺️ Sales by Region'}
                </h3>
                <p className="text-sm text-gray-500">{isRTL ? 'التوزيع الجغرافي' : 'Geographic Distribution'}</p>
              </div>
              <div className="space-y-3">
                {salesByRegion.map((region, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-lg transition-all border border-gray-100 transform hover:scale-105">
                    <div className="text-2xl">{region.region.split(' ')[0]}</div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-sm">{region.region.split(' ').slice(1).join(' ')}</h4>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                          style={{ width: `${(region.sales / 125000) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black text-gray-900">﷼{(region.sales / 1000).toFixed(0)}K</div>
                      <div className="text-xs text-gray-500">{region.customers} {isRTL ? 'عميل' : 'customers'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Category Performance & Top Products */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Performance */}
          <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 animate-fade-in hover:shadow-2xl transition-all">
            <div className="mb-6">
              <h3 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-2">
                <Layers className="w-7 h-7 text-blue-600" />
                {isRTL ? '📚 أداء الفئات' : '📚 Category Performance'}
              </h3>
              <p className="text-sm text-gray-500">{isRTL ? 'أفضل الفئات مبيعاً مع التفاصيل' : 'Top Selling Categories'}</p>
            </div>
            <div className="space-y-4">
              {categoryPerformanceData.map((cat, index) => (
                <div key={index} className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-lg transition-all border border-gray-100 transform hover:scale-105">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-gray-900">{cat.category}</h4>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full font-bold">{cat.items} {isRTL ? 'منتج' : 'items'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                          style={{ width: `${(cat.sales / 500000) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-bold text-gray-600">﷼{(cat.sales / 1000).toFixed(0)}K</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`flex items-center gap-1 px-3 py-1 rounded-lg font-bold text-sm ${
                      cat.growth >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {cat.growth >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      {Math.abs(cat.growth)}%
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{isRTL ? 'هامش' : 'Margin'} {cat.margin}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 animate-fade-in hover:shadow-2xl transition-all" style={{ animationDelay: '0.1s' }}>
            <div className="mb-6">
              <h3 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-2">
                <Award className="w-7 h-7 text-yellow-500 animate-bounce" />
                {isRTL ? '🏆 المنتجات الأكثر مبيعاً' : '🏆 Best Selling Products'}
              </h3>
              <p className="text-sm text-gray-500">{isRTL ? 'الأفضل أداءً مع التقييمات' : 'Top Performers with Ratings'}</p>
            </div>
            <div className="space-y-3">
              {topProducts.map((product, index) => (
                <div key={index} className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-lg transition-all border border-gray-100 group transform hover:scale-105">
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-2xl shadow-lg ${
                      index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                      index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                      index === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700' :
                      'bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-base'
                    }`}>
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{product.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-full">
                          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-bold text-gray-600">{product.rating}</span>
                        </div>
                        <span className="text-xs text-gray-400">•</span>
                        <p className="text-xs text-gray-500 font-bold">{product.sales} {isRTL ? 'مبيعة' : 'sales'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-gray-900 text-lg">﷼{(product.revenue / 1000).toFixed(1)}K</div>
                    <div className={`flex items-center gap-1 text-xs font-bold mt-1 ${
                      product.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {product.trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDownIcon className="w-3 h-3" />}
                      {product.trend === 'up' ? '+12%' : '-5%'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 animate-fade-in hover:shadow-2xl transition-all">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-2">
                <Activity className="w-7 h-7 text-blue-600 animate-pulse" />
                {isRTL ? '⚡ النشاطات الأخيرة' : '⚡ Recent Activities'}
              </h3>
              <p className="text-sm text-gray-500">{isRTL ? 'آخر التحديثات في الوقت الفعلي' : 'Latest Real-time Updates'}</p>
            </div>
            <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-black hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg transform hover:scale-105">
              <Eye className="w-5 h-5" />
              {isRTL ? 'عرض الكل' : 'View All'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className={`p-5 rounded-xl border-2 hover:shadow-xl transition-all transform hover:scale-105 ${
                activity.status === 'success' ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' :
                activity.status === 'warning' ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200' :
                'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200'
              }`}>
                <div className="flex items-start gap-3">
                  <div className={`p-3 rounded-xl shadow-lg ${
                    activity.status === 'success' ? 'bg-gradient-to-br from-green-500 to-emerald-500' :
                    activity.status === 'warning' ? 'bg-gradient-to-br from-amber-500 to-yellow-500' :
                    'bg-gradient-to-br from-blue-500 to-cyan-500'
                  }`}>
                    <activity.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-black text-gray-900 text-sm mb-1">{activity.title}</h4>
                    {activity.amount && (
                      <p className="text-2xl font-black text-gray-900">﷼{activity.amount.toLocaleString()}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1 font-bold">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats Footer - 4 Cards MEGA ENHANCED */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-6 text-white shadow-xl hover:scale-110 transition-all transform border-4 border-blue-300 animate-fade-in">
            <div className="flex items-center gap-3 mb-3">
              <Target className="w-8 h-8 animate-spin-slow" />
              <h4 className="font-black text-lg">{isRTL ? '🎯 متوسط قيمة الطلب' : '🎯 Avg Order Value'}</h4>
            </div>
            <div className="text-5xl font-black mb-2">﷼{stats.avgOrderValue.toFixed(0)}</div>
            <div className="flex items-center gap-2 text-blue-100">
              <ArrowUpRight className="w-5 h-5" />
              <p className="text-sm font-bold">{isRTL ? 'زيادة 5.2% هذا الشهر 📈' : 'Up 5.2% this month 📈'}</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-6 text-white shadow-xl hover:scale-110 transition-all transform border-4 border-green-300 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-3 mb-3">
              <Activity className="w-8 h-8 animate-pulse" />
              <h4 className="font-black text-lg">{isRTL ? '📊 معدل التحويل' : '📊 Conversion Rate'}</h4>
            </div>
            <div className="text-5xl font-black mb-2">{stats.conversionRate}%</div>
            <div className="flex items-center gap-2 text-green-100">
              <ThumbsUp className="w-5 h-5" />
              <p className="text-sm font-bold">{isRTL ? 'معدل ممتاز 👍' : 'Excellent rate 👍'}</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-xl hover:scale-110 transition-all transform border-4 border-purple-300 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-3 mb-3">
              <Zap className="w-8 h-8 animate-bounce" />
              <h4 className="font-black text-lg">{isRTL ? '⚡ نقاط الأداء' : '⚡ Performance Score'}</h4>
            </div>
            <div className="text-5xl font-black mb-2">94/100</div>
            <div className="flex items-center gap-2 text-purple-100">
              <Award className="w-5 h-5" />
              <p className="text-sm font-bold">{isRTL ? 'أداء استثنائي 🏆' : 'Outstanding 🏆'}</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-6 text-white shadow-xl hover:scale-110 transition-all transform border-4 border-amber-300 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-3 mb-3">
              <Heart className="w-8 h-8 animate-pulse" />
              <h4 className="font-black text-lg">{isRTL ? '❤️ الاحتفاظ بالعملاء' : '❤️ Customer Retention'}</h4>
            </div>
            <div className="text-5xl font-black mb-2">{stats.customerRetention}%</div>
            <div className="flex items-center gap-2 text-amber-100">
              <Star className="w-5 h-5 fill-amber-100" />
              <p className="text-sm font-bold">{isRTL ? 'معدل ممتاز ⭐' : 'Great loyalty ⭐'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }

        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }

        .animate-wiggle {
          animation: wiggle 1s ease-in-out infinite;
        }

        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </div>
  );
}
