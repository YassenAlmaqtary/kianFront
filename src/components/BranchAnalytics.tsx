import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Building2, TrendingUp, DollarSign, Users, Package, MapPin, Award, Target, Zap, ArrowUpRight, ArrowDownRight, Activity, Star, Percent } from 'lucide-react';

interface BranchAnalyticsProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

export function BranchAnalytics({ language, isDarkMode }: BranchAnalyticsProps) {
  const isRTL = language === 'ar';

  const branchesData = [
    {
      name: isRTL ? 'الفرع الرئيسي' : 'Main Branch',
      sales: 450000,
      profit: 85000,
      customers: 342,
      products: 1250,
      growth: 15.5,
      rating: 4.8,
      efficiency: 92,
      color: '#0ea5e9'
    },
    {
      name: isRTL ? 'فرع الشمال' : 'North Branch',
      sales: 380000,
      profit: 72000,
      customers: 267,
      products: 980,
      growth: 12.3,
      rating: 4.6,
      efficiency: 88,
      color: '#10b981'
    },
    {
      name: isRTL ? 'فرع الجنوب' : 'South Branch',
      sales: 320000,
      profit: 58000,
      customers: 198,
      products: 850,
      growth: -3.2,
      rating: 4.2,
      efficiency: 75,
      color: '#f59e0b'
    },
    {
      name: isRTL ? 'فرع الشرق' : 'East Branch',
      sales: 290000,
      profit: 52000,
      customers: 176,
      products: 720,
      growth: 8.7,
      rating: 4.4,
      efficiency: 82,
      color: '#8b5cf6'
    },
    {
      name: isRTL ? 'فرع الغرب' : 'West Branch',
      sales: 260000,
      profit: 48000,
      customers: 154,
      products: 650,
      growth: 18.9,
      rating: 4.7,
      efficiency: 90,
      color: '#ec4899'
    }
  ];

  const monthlyData = [
    { month: isRTL ? 'يناير' : 'Jan', main: 45000, north: 38000, south: 32000, east: 29000, west: 26000 },
    { month: isRTL ? 'فبراير' : 'Feb', main: 48000, north: 40000, south: 30000, east: 30000, west: 27000 },
    { month: isRTL ? 'مارس' : 'Mar', main: 52000, north: 42000, south: 35000, east: 31000, west: 28000 },
    { month: isRTL ? 'أبريل' : 'Apr', main: 50000, north: 39000, south: 33000, east: 28000, west: 29000 },
    { month: isRTL ? 'مايو' : 'May', main: 53000, north: 43000, south: 31000, east: 32000, west: 30000 },
    { month: isRTL ? 'يونيو' : 'Jun', main: 55000, north: 45000, south: 34000, east: 33000, west: 31000 },
  ];

  const performanceData = branchesData.map(b => ({
    branch: b.name,
    sales: (b.sales / 450000) * 100,
    profit: (b.profit / 85000) * 100,
    customers: (b.customers / 342) * 100,
    efficiency: b.efficiency
  }));

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {isRTL ? 'تحليلات الفروع' : 'Branch Analytics'}
          </h1>
          <p className={`text-[10px] ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {isRTL ? 'مقارنة شاملة لأداء جميع الفروع' : 'Comprehensive Comparison of All Branches'}
          </p>
        </div>
        <div className="flex items-center gap-1 bg-gradient-to-r from-green-500 to-emerald-600 px-2 py-1 rounded shadow text-white text-[10px]">
          <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
          <span className="font-medium">{isRTL ? 'بيانات حية' : 'Live Data'}</span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {branchesData.map((branch, index) => (
          <div
            key={index}
            className={`${isDarkMode ? 'bg-slate-800/40' : 'bg-white/80'} rounded p-2 shadow hover:shadow-md transition-all border-l-2`}
            style={{ borderColor: branch.color }}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="p-1 rounded" style={{ backgroundColor: branch.color + '15' }}>
                <Building2 className="w-3 h-3" style={{ color: branch.color }} />
              </div>
              <div className={`flex items-center gap-0.5 px-1 py-0.5 rounded-full text-[9px] font-semibold ${branch.growth >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {branch.growth >= 0 ? <ArrowUpRight className="w-2 h-2" /> : <ArrowDownRight className="w-2 h-2" />}
                <span>{Math.abs(branch.growth)}%</span>
              </div>
            </div>

            <h3 className={`text-[11px] font-bold mb-1.5 ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
              {branch.name}
            </h3>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className={`text-[9px] ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isRTL ? 'المبيعات' : 'Sales'}
                </span>
                <span className={`text-[10px] font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  ﷼{(branch.sales / 1000).toFixed(0)}K
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-[9px] ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isRTL ? 'الربح' : 'Profit'}
                </span>
                <span className={`text-[10px] font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  ﷼{(branch.profit / 1000).toFixed(0)}K
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-[9px] ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isRTL ? 'العملاء' : 'Customers'}
                </span>
                <span className={`text-[10px] font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {branch.customers}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-gray-200/20">
                <div className="flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                  <span className={`text-[9px] font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {branch.rating}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  <Percent className="w-2.5 h-2.5 text-blue-500" />
                  <span className={`text-[9px] font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {branch.efficiency}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
        <div className={`lg:col-span-2 ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2`}>
          <h3 className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-1 flex items-center gap-1`}>
            <TrendingUp className="w-3 h-3" />
            {isRTL ? 'مقارنة المبيعات الشهرية' : 'Monthly Sales Comparison'}
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
              <XAxis dataKey="month" stroke={isDarkMode ? '#9ca3af' : '#6b7280'} style={{ fontSize: '9px' }} />
              <YAxis stroke={isDarkMode ? '#9ca3af' : '#6b7280'} style={{ fontSize: '9px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                  border: '1px solid #0ea5e9',
                  borderRadius: '6px',
                  fontSize: '10px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '9px' }} />
              <Line type="monotone" dataKey="main" stroke="#0ea5e9" strokeWidth={2} name={isRTL ? 'الرئيسي' : 'Main'} dot={{ r: 2 }} />
              <Line type="monotone" dataKey="north" stroke="#10b981" strokeWidth={2} name={isRTL ? 'الشمال' : 'North'} dot={{ r: 2 }} />
              <Line type="monotone" dataKey="south" stroke="#f59e0b" strokeWidth={2} name={isRTL ? 'الجنوب' : 'South'} dot={{ r: 2 }} />
              <Line type="monotone" dataKey="east" stroke="#8b5cf6" strokeWidth={2} name={isRTL ? 'الشرق' : 'East'} dot={{ r: 2 }} />
              <Line type="monotone" dataKey="west" stroke="#ec4899" strokeWidth={2} name={isRTL ? 'الغرب' : 'West'} dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className={`${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2`}>
          <h3 className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-1 flex items-center gap-1`}>
            <Target className="w-3 h-3" />
            {isRTL ? 'مؤشر الأداء الشامل' : 'Performance Index'}
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={performanceData.slice(0, 5)}>
              <PolarGrid stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
              <PolarAngleAxis dataKey="branch" tick={{ fontSize: 8, fill: isDarkMode ? '#9ca3af' : '#6b7280' }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 8 }} />
              <Radar name="المبيعات" dataKey="sales" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.3} />
              <Radar name="الكفاءة" dataKey="efficiency" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
              <Tooltip contentStyle={{ fontSize: '10px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        <div className={`${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2`}>
          <h3 className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-1 flex items-center gap-1`}>
            <Award className="w-3 h-3" />
            {isRTL ? 'ترتيب الفروع حسب الأداء' : 'Branch Performance Ranking'}
          </h3>
          <div className="space-y-1.5">
            {branchesData.slice(0, 5).map((branch, index) => (
              <div key={index} className={`p-1.5 rounded border-l-2 ${isDarkMode ? 'bg-slate-700/30' : 'bg-gray-50'}`} style={{ borderColor: branch.color }}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                    </span>
                    <span className={`font-semibold text-[10px] ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{branch.name}</span>
                  </div>
                  <span className={`text-[9px] font-bold ${branch.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {branch.growth >= 0 ? '↑' : '↓'} {Math.abs(branch.growth)}%
                  </span>
                </div>
                <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(branch.sales / branchesData[0].sales) * 100}%`,
                      backgroundColor: branch.color
                    }}
                  ></div>
                </div>
                <div className="flex justify-between mt-0.5 text-[9px]">
                  <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
                    ﷼{(branch.sales / 1000).toFixed(0)}K
                  </span>
                  <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
                    {branch.efficiency}% كفاءة
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white/80 border-slate-200'} border rounded p-2`}>
          <h3 className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-1 flex items-center gap-1`}>
            <Activity className="w-3 h-3" />
            {isRTL ? 'نسب المساهمة في المبيعات' : 'Sales Contribution'}
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={branchesData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name.split(' ')[0]}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={60}
                fill="#8884d8"
                dataKey="sales"
                style={{ fontSize: '8px' }}
              >
                {branchesData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: '10px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded p-2 text-white shadow">
          <div className="flex items-center gap-1 mb-1">
            <DollarSign className="w-3 h-3" />
            <h4 className="text-[10px] font-medium">{isRTL ? 'إجمالي المبيعات' : 'Total Sales'}</h4>
          </div>
          <p className="text-lg font-bold leading-tight">﷼1.7M</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded p-2 text-white shadow">
          <div className="flex items-center gap-1 mb-1">
            <TrendingUp className="w-3 h-3" />
            <h4 className="text-[10px] font-medium">{isRTL ? 'إجمالي الأرباح' : 'Total Profit'}</h4>
          </div>
          <p className="text-lg font-bold leading-tight">﷼315K</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded p-2 text-white shadow">
          <div className="flex items-center gap-1 mb-1">
            <Users className="w-3 h-3" />
            <h4 className="text-[10px] font-medium">{isRTL ? 'إجمالي العملاء' : 'Total Customers'}</h4>
          </div>
          <p className="text-lg font-bold leading-tight">1,137</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded p-2 text-white shadow">
          <div className="flex items-center gap-1 mb-1">
            <Package className="w-3 h-3" />
            <h4 className="text-[10px] font-medium">{isRTL ? 'إجمالي المنتجات' : 'Total Products'}</h4>
          </div>
          <p className="text-lg font-bold leading-tight">4,450</p>
        </div>
      </div>
    </div>
  );
}
