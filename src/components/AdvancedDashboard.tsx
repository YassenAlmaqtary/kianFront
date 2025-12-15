import React, { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, Users, ArrowUp, ArrowDown, Activity, Target, Zap, Clock, Award, AlertCircle, RefreshCw, Sparkles, Flame, Rocket, Bell } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AdvancedDashboardProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

interface DashboardStats {
  revenue: { current: number; previous: number; growth: number };
  orders: { current: number; previous: number; growth: number };
  customers: { current: number; previous: number; growth: number };
  products: { current: number; lowStock: number; outOfStock: number };
  topProducts: Array<{ name: string; sales: number; revenue: number }>;
  recentActivity: Array<{ type: string; description: string; time: string }>;
  salesTrend: Array<{ date: string; sales: number; revenue: number }>;
  categoryBreakdown: Array<{ name: string; value: number }>;
}

export function AdvancedDashboard({ language, isDarkMode }: AdvancedDashboardProps) {
  const [stats, setStats] = useState<DashboardStats>({
    revenue: { current: 0, previous: 0, growth: 0 },
    orders: { current: 0, previous: 0, growth: 0 },
    customers: { current: 0, previous: 0, growth: 0 },
    products: { current: 0, lowStock: 0, outOfStock: 0 },
    topProducts: [],
    recentActivity: [],
    salesTrend: [],
    categoryBreakdown: []
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    setRefreshing(true);
    try {
      const today = new Date();
      const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

      const [productsResult, customersResult, invoicesResult, auditResult] = await Promise.all([
        supabase.from('products').select('*'),
        supabase.from('customers').select('*'),
        supabase.from('invoices').select('*'),
        supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(10)
      ]);

      const products = productsResult.data || [];
      const customers = customersResult.data || [];
      const invoices = invoicesResult.data || [];

      const currentMonthInvoices = invoices.filter(inv => {
        const invDate = new Date(inv.invoice_date);
        return invDate.getMonth() === today.getMonth();
      });

      const previousMonthInvoices = invoices.filter(inv => {
        const invDate = new Date(inv.invoice_date);
        return invDate.getMonth() === today.getMonth() - 1;
      });

      const currentRevenue = currentMonthInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const previousRevenue = previousMonthInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const revenueGrowth = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;

      const salesTrend = generateSalesTrend(invoices);
      const categoryBreakdown = generateCategoryBreakdown(products);

      const recentActivity = (auditResult.data || []).map(log => ({
        type: log.action,
        description: log.description || `${log.action} في ${log.table_name}`,
        time: formatTimeAgo(log.created_at)
      }));

      setStats({
        revenue: {
          current: currentRevenue,
          previous: previousRevenue,
          growth: revenueGrowth
        },
        orders: {
          current: currentMonthInvoices.length,
          previous: previousMonthInvoices.length,
          growth: previousMonthInvoices.length > 0
            ? ((currentMonthInvoices.length - previousMonthInvoices.length) / previousMonthInvoices.length) * 100
            : 0
        },
        customers: {
          current: customers.length,
          previous: customers.length,
          growth: 0
        },
        products: {
          current: products.length,
          lowStock: products.filter(p => p.current_stock <= p.min_stock_level && p.current_stock > 0).length,
          outOfStock: products.filter(p => p.current_stock === 0).length
        },
        topProducts: generateTopProducts(products),
        recentActivity,
        salesTrend,
        categoryBreakdown
      });

    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const generateSalesTrend = (invoices: any[]) => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayInvoices = invoices.filter(inv =>
        inv.invoice_date?.startsWith(dateStr)
      );

      last7Days.push({
        date: date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }),
        sales: dayInvoices.length,
        revenue: dayInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0)
      });
    }
    return last7Days;
  };

  const generateCategoryBreakdown = (products: any[]) => {
    const categories: Record<string, number> = {};
    products.forEach(product => {
      const cat = product.category || 'غير مصنف';
      categories[cat] = (categories[cat] || 0) + 1;
    });

    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  const generateTopProducts = (products: any[]) => {
    return products
      .sort((a, b) => (b.current_stock || 0) - (a.current_stock || 0))
      .slice(0, 5)
      .map(p => ({
        name: p.name,
        sales: p.current_stock || 0,
        revenue: (p.selling_price || 0) * (p.current_stock || 0)
      }));
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'الآن';
    if (seconds < 3600) return `منذ ${Math.floor(seconds / 60)} دقيقة`;
    if (seconds < 86400) return `منذ ${Math.floor(seconds / 3600)} ساعة`;
    return `منذ ${Math.floor(seconds / 86400)} يوم`;
  };

  const StatCard = ({ icon: Icon, title, value, change, color }: any) => (
    <div className={`${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2 shadow hover:shadow-md transition-all`}>
      <div className="flex items-center justify-between mb-1">
        <div className={`p-1.5 rounded bg-gradient-to-r ${color}`}>
          <Icon className="w-3 h-3 text-white" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-full ${change >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {change >= 0 ? <ArrowUp className="w-2 h-2" /> : <ArrowDown className="w-2 h-2" />}
            <span className="text-[9px] font-semibold">{Math.abs(change).toFixed(1)}%</span>
          </div>
        )}
      </div>
      <h3 className={`text-[10px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} mb-0.5`}>{title}</h3>
      <p className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'} leading-tight`}>{value}</p>
    </div>
  );

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-4 gap-1.5">
        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-md p-2 text-white shadow hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-1">
            <TrendingUp className="w-4 h-4" />
            <Sparkles className="w-3 h-3" />
          </div>
          <h3 className="text-[10px] font-medium mb-0.5 flex items-center gap-0.5">
            <Zap className="w-2.5 h-2.5" />
            {language === 'ar' ? 'الربح' : 'Profit'}
          </h3>
          <p className="text-lg font-bold leading-tight">﷼125K</p>
          <div className="mt-0.5 flex items-center gap-0.5 text-[10px]">
            <ArrowUp className="w-2.5 h-2.5" />
            <span>32.1%+</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-md p-2 text-white shadow hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-1">
            <Package className="w-4 h-4" />
            <Sparkles className="w-3 h-3" />
          </div>
          <h3 className="text-[10px] font-medium mb-0.5 flex items-center gap-0.5">
            <Target className="w-2.5 h-2.5" />
            {language === 'ar' ? 'المنتجات' : 'Products'}
          </h3>
          <p className="text-lg font-bold leading-tight">856</p>
          <div className="mt-0.5 flex items-center gap-0.5 text-[10px]">
            <ArrowUp className="w-2.5 h-2.5" />
            <span>12.8%+</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-md p-2 text-white shadow hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-1">
            <Users className="w-4 h-4" />
            <Sparkles className="w-3 h-3" />
          </div>
          <h3 className="text-[10px] font-medium mb-0.5 flex items-center gap-0.5">
            <Award className="w-2.5 h-2.5" />
            {language === 'ar' ? 'العملاء' : 'Customers'}
          </h3>
          <p className="text-lg font-bold leading-tight">1,234</p>
          <div className="mt-0.5 flex items-center gap-0.5 text-[10px]">
            <ArrowUp className="w-2.5 h-2.5" />
            <span>18.2%+</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-md p-2 text-white shadow hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-1">
            <DollarSign className="w-4 h-4" />
            <Sparkles className="w-3 h-3" />
          </div>
          <h3 className="text-[10px] font-medium mb-0.5 flex items-center gap-0.5">
            <Flame className="w-2.5 h-2.5" />
            {language === 'ar' ? 'المبيعات الكلية' : 'Total Sales'}
          </h3>
          <p className="text-lg font-bold leading-tight">﷼450K</p>
          <div className="mt-0.5 flex items-center gap-0.5 text-[10px]">
            <ArrowUp className="w-2.5 h-2.5" />
            <span>25.5%+</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            {language === 'ar' ? 'لوحة التحكم المتقدمة' : 'Advanced Dashboard'}
          </h2>
          <p className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} mt-0.5`}>
            {language === 'ar' ? 'نظرة شاملة على أداء عملك' : 'Complete overview of your business'}
          </p>
        </div>
        <button
          onClick={loadDashboardData}
          disabled={refreshing}
          className="flex items-center gap-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-2 py-1 rounded text-[10px] hover:shadow transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{language === 'ar' ? 'تحديث' : 'Refresh'}</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        <StatCard
          icon={DollarSign}
          title={language === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'}
          value={`${stats.revenue.current.toLocaleString()} ر.س`}
          change={stats.revenue.growth}
          color="from-emerald-500 to-teal-600"
        />
        <StatCard
          icon={ShoppingCart}
          title={language === 'ar' ? 'إجمالي الطلبات' : 'Total Orders'}
          value={stats.orders.current.toLocaleString()}
          change={stats.orders.growth}
          color="from-blue-500 to-cyan-600"
        />
        <StatCard
          icon={Users}
          title={language === 'ar' ? 'إجمالي العملاء' : 'Total Customers'}
          value={stats.customers.current.toLocaleString()}
          change={stats.customers.growth}
          color="from-purple-500 to-pink-600"
        />
        <StatCard
          icon={Package}
          title={language === 'ar' ? 'المنتجات' : 'Products'}
          value={stats.products.current.toLocaleString()}
          color="from-amber-500 to-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
        <div className={`lg:col-span-2 ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2`}>
          <h3 className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-1`}>
            {language === 'ar' ? 'اتجاه المبيعات - آخر 7 أيام' : 'Sales Trend - Last 7 Days'}
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={stats.salesTrend}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#334155' : '#e2e8f0'} />
              <XAxis dataKey="date" stroke={isDarkMode ? '#94a3b8' : '#64748b'} style={{ fontSize: '10px' }} />
              <YAxis stroke={isDarkMode ? '#94a3b8' : '#64748b'} style={{ fontSize: '10px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                  border: `1px solid ${isDarkMode ? '#334155' : '#e2e8f0'}`,
                  borderRadius: '6px',
                  fontSize: '11px'
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className={`${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2`}>
          <h3 className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-1`}>
            {language === 'ar' ? 'توزيع الفئات' : 'Category Distribution'}
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={stats.categoryBreakdown}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => entry.name}
                outerRadius={60}
                fill="#8884d8"
                dataKey="value"
                style={{ fontSize: '9px' }}
              >
                {stats.categoryBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: '10px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        <div className={`${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2`}>
          <h3 className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-1.5 flex items-center gap-1`}>
            <Activity className="w-3 h-3" />
            {language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}
          </h3>
          <div className="space-y-1.5">
            {stats.recentActivity.map((activity, idx) => (
              <div key={idx} className={`flex items-center gap-1.5 p-1.5 rounded ${isDarkMode ? 'bg-slate-700/30' : 'bg-slate-50'}`}>
                <div className={`w-1 h-1 rounded-full ${
                  activity.type === 'insert' ? 'bg-green-500' :
                  activity.type === 'update' ? 'bg-blue-500' :
                  activity.type === 'delete' ? 'bg-red-500' : 'bg-gray-500'
                }`}></div>
                <div className="flex-1">
                  <p className={`text-[10px] leading-tight ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{activity.description}</p>
                </div>
                <span className={`text-[9px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2`}>
          <h3 className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'} mb-1.5 flex items-center gap-1`}>
            <AlertCircle className="w-3 h-3" />
            {language === 'ar' ? 'تنبيهات المخزون' : 'Stock Alerts'}
          </h3>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between p-1.5 rounded bg-red-500/10 border border-red-500/20">
              <div>
                <p className="text-[10px] font-medium text-red-600">{language === 'ar' ? 'منتجات نفذت' : 'Out of Stock'}</p>
                <p className="text-sm font-bold text-red-700">{stats.products.outOfStock}</p>
              </div>
              <Package className="w-4 h-4 text-red-500" />
            </div>
            <div className="flex items-center justify-between p-1.5 rounded bg-yellow-500/10 border border-yellow-500/20">
              <div>
                <p className="text-[10px] font-medium text-yellow-600">{language === 'ar' ? 'مخزون منخفض' : 'Low Stock'}</p>
                <p className="text-sm font-bold text-yellow-700">{stats.products.lowStock}</p>
              </div>
              <AlertCircle className="w-4 h-4 text-yellow-500" />
            </div>
            <div className="flex items-center justify-between p-1.5 rounded bg-green-500/10 border border-green-500/20">
              <div>
                <p className="text-[10px] font-medium text-green-600">{language === 'ar' ? 'متوفر' : 'In Stock'}</p>
                <p className="text-sm font-bold text-green-700">
                  {stats.products.current - stats.products.lowStock - stats.products.outOfStock}
                </p>
              </div>
              <Target className="w-4 h-4 text-green-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
