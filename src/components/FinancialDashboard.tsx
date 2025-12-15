import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3, ArrowUpRight, ArrowDownRight, Calendar, Download, RefreshCw, AlertCircle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart as RechartsPie, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { supabase } from '../lib/supabase';

interface FinancialDashboardProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

export function FinancialDashboard({ language, isDarkMode }: FinancialDashboardProps) {
  const isRTL = language === 'ar';
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'quarter' | 'year'>('month');
  const [loading, setLoading] = useState(true);
  const [financialData, setFinancialData] = useState({
    revenue: 0,
    expenses: 0,
    profit: 0,
    cashFlow: 0,
    revenueChange: 0,
    expensesChange: 0,
    profitChange: 0
  });

  const cashFlowData = [
    { month: isRTL ? 'يناير' : 'Jan', income: 45000, expenses: 32000, net: 13000 },
    { month: isRTL ? 'فبراير' : 'Feb', income: 52000, expenses: 35000, net: 17000 },
    { month: isRTL ? 'مارس' : 'Mar', income: 48000, expenses: 33000, net: 15000 },
    { month: isRTL ? 'أبريل' : 'Apr', income: 61000, expenses: 38000, net: 23000 },
    { month: isRTL ? 'مايو' : 'May', income: 55000, expenses: 36000, net: 19000 },
    { month: isRTL ? 'يونيو' : 'Jun', income: 67000, expenses: 41000, net: 26000 }
  ];

  const profitLossData = [
    { category: isRTL ? 'الإيرادات' : 'Revenue', amount: 285000, color: '#10b981' },
    { category: isRTL ? 'تكلفة المبيعات' : 'COGS', amount: -120000, color: '#f59e0b' },
    { category: isRTL ? 'المصاريف التشغيلية' : 'Operating Expenses', amount: -65000, color: '#ef4444' },
    { category: isRTL ? 'صافي الربح' : 'Net Profit', amount: 100000, color: '#3b82f6' }
  ];

  const balanceSheetData = [
    { name: isRTL ? 'الأصول المتداولة' : 'Current Assets', value: 450000 },
    { name: isRTL ? 'الأصول الثابتة' : 'Fixed Assets', value: 350000 },
    { name: isRTL ? 'الالتزامات المتداولة' : 'Current Liabilities', value: 200000 },
    { name: isRTL ? 'الالتزامات طويلة الأجل' : 'Long-term Liabilities', value: 150000 },
    { name: isRTL ? 'حقوق الملكية' : 'Equity', value: 450000 }
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  useEffect(() => {
    fetchFinancialData();
  }, [selectedPeriod]);

  const fetchFinancialData = async () => {
    setLoading(true);
    try {
      const { data: invoices } = await supabase
        .from('invoices')
        .select('total_amount, type, created_at')
        .gte('created_at', getStartDate());

      if (invoices) {
        const revenue = invoices
          .filter(inv => inv.type === 'sale')
          .reduce((sum, inv) => sum + inv.total_amount, 0);

        const expenses = invoices
          .filter(inv => inv.type === 'purchase')
          .reduce((sum, inv) => sum + inv.total_amount, 0);

        setFinancialData({
          revenue,
          expenses,
          profit: revenue - expenses,
          cashFlow: revenue - expenses,
          revenueChange: 12.5,
          expensesChange: -8.3,
          profitChange: 15.7
        });
      }
    } catch (error) {
      console.error('Error fetching financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStartDate = () => {
    const now = new Date();
    switch (selectedPeriod) {
      case 'today':
        return new Date(now.setHours(0, 0, 0, 0)).toISOString();
      case 'week':
        return new Date(now.setDate(now.getDate() - 7)).toISOString();
      case 'month':
        return new Date(now.setMonth(now.getMonth() - 1)).toISOString();
      case 'quarter':
        return new Date(now.setMonth(now.getMonth() - 3)).toISOString();
      case 'year':
        return new Date(now.setFullYear(now.getFullYear() - 1)).toISOString();
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(isRTL ? 'ar-SA' : 'en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const StatCard = ({ title, value, change, icon: Icon, color }: any) => (
    <div className={`p-6 rounded-2xl ${
      isDarkMode ? 'bg-gray-800' : 'bg-white'
    } shadow-lg border-2 ${
      isDarkMode ? 'border-gray-700' : 'border-gray-200'
    } hover:shadow-xl transition-all duration-300`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${
            change >= 0 ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
          }`}>
            {change >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            <span className="text-sm font-bold">{Math.abs(change)}%</span>
          </div>
        )}
      </div>
      <div className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        {title}
      </div>
      <div className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        {formatCurrency(value)}
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {isRTL ? 'لوحة التحكم المالية' : 'Financial Dashboard'}
            </h1>
            <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
              {isRTL ? 'تحليل مالي شامل للأداء' : 'Comprehensive financial performance analysis'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className={`px-4 py-2 rounded-xl border-2 ${
                isDarkMode
                  ? 'bg-gray-800 border-gray-700 text-white'
                  : 'bg-white border-gray-200 text-gray-900'
              } focus:outline-none focus:border-blue-500`}
            >
              <option value="today">{isRTL ? 'اليوم' : 'Today'}</option>
              <option value="week">{isRTL ? 'هذا الأسبوع' : 'This Week'}</option>
              <option value="month">{isRTL ? 'هذا الشهر' : 'This Month'}</option>
              <option value="quarter">{isRTL ? 'هذا الربع' : 'This Quarter'}</option>
              <option value="year">{isRTL ? 'هذا العام' : 'This Year'}</option>
            </select>
            <button
              onClick={fetchFinancialData}
              className="p-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title={isRTL ? 'إجمالي الإيرادات' : 'Total Revenue'}
            value={financialData.revenue}
            change={financialData.revenueChange}
            icon={DollarSign}
            color="from-green-500 to-emerald-600"
          />
          <StatCard
            title={isRTL ? 'إجمالي المصروفات' : 'Total Expenses'}
            value={financialData.expenses}
            change={financialData.expensesChange}
            icon={TrendingDown}
            color="from-red-500 to-pink-600"
          />
          <StatCard
            title={isRTL ? 'صافي الربح' : 'Net Profit'}
            value={financialData.profit}
            change={financialData.profitChange}
            icon={TrendingUp}
            color="from-blue-500 to-cyan-600"
          />
          <StatCard
            title={isRTL ? 'التدفق النقدي' : 'Cash Flow'}
            value={financialData.cashFlow}
            icon={BarChart3}
            color="from-purple-500 to-indigo-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className={`p-6 rounded-2xl ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          } shadow-lg border-2 ${
            isDarkMode ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {isRTL ? 'التدفق النقدي' : 'Cash Flow'}
              </h2>
              <button className="p-2 rounded-lg hover:bg-gray-700 transition-colors">
                <Download className="w-5 h-5" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={cashFlowData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
                <XAxis dataKey="month" stroke={isDarkMode ? '#9ca3af' : '#6b7280'} />
                <YAxis stroke={isDarkMode ? '#9ca3af' : '#6b7280'} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpenses)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className={`p-6 rounded-2xl ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          } shadow-lg border-2 ${
            isDarkMode ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {isRTL ? 'قائمة الدخل' : 'Profit & Loss'}
              </h2>
              <button className="p-2 rounded-lg hover:bg-gray-700 transition-colors">
                <Download className="w-5 h-5" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={profitLossData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
                <XAxis dataKey="category" stroke={isDarkMode ? '#9ca3af' : '#6b7280'} />
                <YAxis stroke={isDarkMode ? '#9ca3af' : '#6b7280'} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {profitLossData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`p-6 rounded-2xl ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        } shadow-lg border-2 ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {isRTL ? 'الميزانية العمومية' : 'Balance Sheet'}
            </h2>
            <button className="p-2 rounded-lg hover:bg-gray-700 transition-colors">
              <Download className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPie>
                <Pie
                  data={balanceSheetData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {balanceSheetData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPie>
            </ResponsiveContainer>
            <div className="space-y-4">
              {balanceSheetData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>
                      {item.name}
                    </span>
                  </div>
                  <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {formatCurrency(item.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
