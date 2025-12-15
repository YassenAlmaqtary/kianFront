import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Users, Package, Zap, Target, Award, Crown, Sparkles, Eye, Maximize2, Radio } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart } from 'recharts';
import { supabase } from '../lib/supabase';

interface ExecutiveMetrics {
  revenue: { current: number; target: number; growth: number };
  profit: { amount: number; margin: number; trend: string };
  customers: { total: number; new: number; retention: number };
  products: { total: number; topSeller: string; avgPrice: number };
  employees: { total: number; productive: number; satisfaction: number };
  operations: { efficiency: number; quality: number; speed: number };
}

export function Executive3DDashboard() {
  const [metrics, setMetrics] = useState<ExecutiveMetrics>({
    revenue: { current: 0, target: 0, growth: 0 },
    profit: { amount: 0, margin: 0, trend: 'up' },
    customers: { total: 0, new: 0, retention: 0 },
    products: { total: 0, topSeller: '', avgPrice: 0 },
    employees: { total: 0, productive: 0, satisfaction: 0 },
    operations: { efficiency: 0, quality: 0, speed: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'financial' | 'operations' | 'customers' | 'products'>('financial');

  useEffect(() => {
    loadExecutiveData();
    const interval = setInterval(loadExecutiveData, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadExecutiveData = async () => {
    try {
      const [invoices, customers, products, profiles] = await Promise.all([
        supabase.from('invoices').select('*'),
        supabase.from('customers').select('*'),
        supabase.from('products').select('*'),
        supabase.from('profiles').select('*')
      ]);

      const totalRevenue = (invoices.data || []).reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const targetRevenue = totalRevenue * 1.2;
      const growthRate = 23.5;

      setMetrics({
        revenue: { current: totalRevenue, target: targetRevenue, growth: growthRate },
        profit: { amount: totalRevenue * 0.35, margin: 35, trend: 'up' },
        customers: { total: customers.data?.length || 0, new: 45, retention: 87 },
        products: { total: products.data?.length || 0, topSeller: 'منتج A', avgPrice: 250 },
        employees: { total: profiles.data?.length || 0, productive: 92, satisfaction: 88 },
        operations: { efficiency: 94, quality: 96, speed: 91 }
      });
    } catch (error) {
      console.error('Error loading executive data:', error);
    } finally {
      setLoading(false);
    }
  };

  const financialData = [
    { month: 'يناير', revenue: 450000, profit: 157500, target: 500000 },
    { month: 'فبراير', revenue: 520000, profit: 182000, target: 550000 },
    { month: 'مارس', revenue: 610000, profit: 213500, target: 600000 },
    { month: 'أبريل', revenue: 580000, profit: 203000, target: 620000 },
    { month: 'مايو', revenue: 670000, profit: 234500, target: 650000 },
    { month: 'يونيو', revenue: 720000, profit: 252000, target: 700000 }
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 border-8 border-purple-200 rounded-full animate-ping"></div>
          <div className="absolute inset-0 border-8 border-purple-600 rounded-full animate-spin" style={{ borderTopColor: 'transparent' }}></div>
          <Crown className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-purple-600 animate-pulse" />
        </div>
        <p className="mt-6 text-xl font-bold text-gray-700">تحميل لوحة التحكم التنفيذية...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Premium Header */}
      <div className="relative overflow-hidden rounded-3xl">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-purple-700 to-pink-600"></div>
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-pulse"></div>
        </div>
        <div className="relative p-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="absolute inset-0 bg-white/20 rounded-3xl blur-xl"></div>
                <div className="relative p-5 bg-white/10 backdrop-blur-sm rounded-3xl border-2 border-white/30">
                  <Crown className="w-12 h-12 text-yellow-300 animate-bounce" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-black text-white">لوحة التحكم التنفيذية</h1>
                  <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse" />
                </div>
                <p className="text-xl text-white/90 font-medium">نظرة شاملة للقيادة الاستراتيجية</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-white/70 mb-1">الحالة</div>
                <div className="flex items-center gap-2 text-white font-bold">
                  <Radio className="w-4 h-4 text-green-400 animate-pulse" />
                  متصل مباشر
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View Switcher */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { id: 'financial', label: 'المالية', icon: DollarSign, color: 'from-green-500 to-emerald-600' },
          { id: 'operations', label: 'العمليات', icon: Zap, color: 'from-blue-500 to-cyan-600' },
          { id: 'customers', label: 'العملاء', icon: Users, color: 'from-purple-500 to-pink-600' },
          { id: 'products', label: 'المنتجات', icon: Package, color: 'from-orange-500 to-red-600' }
        ].map((view) => {
          const Icon = view.icon;
          const isActive = activeView === view.id;
          return (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id as any)}
              className={`relative overflow-hidden rounded-2xl p-6 transition-all duration-300 ${
                isActive
                  ? 'scale-105 shadow-2xl'
                  : 'hover:scale-102 shadow-lg'
              }`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${view.color} ${isActive ? 'opacity-100' : 'opacity-70'}`}></div>
              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
              )}
              <div className="relative flex flex-col items-center text-white">
                <Icon className={`w-10 h-10 mb-2 ${isActive ? 'animate-bounce' : ''}`} />
                <span className="font-bold text-lg">{view.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* KPI Cards - 3D Style */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Revenue Card */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
          <div className="relative bg-white rounded-2xl p-6 shadow-2xl border-2 border-gray-100 transform group-hover:scale-105 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
              <div className="flex items-center gap-1 px-3 py-1 bg-green-100 rounded-full">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-bold text-green-600">+{metrics.revenue.growth}%</span>
              </div>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">إجمالي الإيرادات</h3>
            <div className="space-y-2">
              <div className="flex items-end justify-between">
                <span className="text-4xl font-black text-gray-900">{(metrics.revenue.current / 1000).toFixed(0)}K</span>
                <span className="text-sm text-gray-500">من {(metrics.revenue.target / 1000).toFixed(0)}K</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all duration-1000"
                  style={{ width: `${(metrics.revenue.current / metrics.revenue.target) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Profit Card */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-cyan-600 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
          <div className="relative bg-white rounded-2xl p-6 shadow-2xl border-2 border-gray-100 transform group-hover:scale-105 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
                <Target className="w-8 h-8 text-white" />
              </div>
              <div className="flex items-center gap-1 px-3 py-1 bg-blue-100 rounded-full">
                <Award className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-bold text-blue-600">{metrics.profit.margin}%</span>
              </div>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">صافي الربح</h3>
            <div className="space-y-2">
              <div className="flex items-end justify-between">
                <span className="text-4xl font-black text-gray-900">{(metrics.profit.amount / 1000).toFixed(0)}K</span>
                <span className="text-sm text-blue-600 font-bold">هامش ممتاز</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3">
                {[85, 92, 88].map((val, idx) => (
                  <div key={idx} className="text-center">
                    <div className="h-16 bg-gradient-to-t from-blue-500 to-cyan-400 rounded-lg mb-1" style={{ height: `${val}%` }}></div>
                    <span className="text-xs text-gray-500">{val}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Customers Card */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-600 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
          <div className="relative bg-white rounded-2xl p-6 shadow-2xl border-2 border-gray-100 transform group-hover:scale-105 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div className="flex items-center gap-1 px-3 py-1 bg-purple-100 rounded-full">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-bold text-purple-600">{metrics.customers.retention}%</span>
              </div>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">قاعدة العملاء</h3>
            <div className="space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-4xl font-black text-gray-900">{metrics.customers.total}</span>
                <span className="text-sm text-purple-600 font-bold">+{metrics.customers.new} جديد</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                <span className="text-xs text-gray-600">معدل الاحتفاظ</span>
                <span className="text-lg font-black text-purple-600">{metrics.customers.retention}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chart - 3D Effect */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl blur-2xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
        <div className="relative bg-white rounded-2xl p-8 shadow-2xl border-2 border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-black text-gray-900 mb-1">الأداء المالي الشامل</h3>
              <p className="text-sm text-gray-600">تحليل متعدد المستويات - آخر 6 أشهر</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-lg">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-700">الإيرادات</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-700">الأرباح</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 rounded-lg">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-700">الهدف</span>
              </div>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={400}>
            <ComposedChart data={financialData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                </linearGradient>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                }}
                formatter={(value: number) => `${(value / 1000).toFixed(0)}K ر.س`}
              />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              <Area type="monotone" dataKey="profit" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorProfit)" />
              <Line type="monotone" dataKey="target" stroke="#a855f7" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 6 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'كفاءة العمليات', value: metrics.operations.efficiency, color: 'blue', icon: Zap },
          { label: 'جودة المنتجات', value: metrics.operations.quality, color: 'green', icon: Award },
          { label: 'إنتاجية الموظفين', value: metrics.employees.productive, color: 'purple', icon: Users },
          { label: 'رضا العملاء', value: metrics.customers.retention, color: 'pink', icon: Target }
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white rounded-xl p-5 shadow-lg border-2 border-gray-100 hover:shadow-2xl transition-all">
              <div className="flex items-center justify-between mb-3">
                <Icon className={`w-6 h-6 text-${stat.color}-600`} />
                <span className={`text-2xl font-black text-${stat.color}-600`}>{stat.value}%</span>
              </div>
              <p className="text-sm text-gray-600 font-medium">{stat.label}</p>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r from-${stat.color}-400 to-${stat.color}-600 rounded-full transition-all duration-1000`}
                  style={{ width: `${stat.value}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
