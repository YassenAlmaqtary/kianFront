import React, { useState, useEffect } from 'react';
import { X, Download, Printer, Calendar, TrendingUp, TrendingDown, DollarSign, Package, Users, ShoppingCart, BarChart3, PieChart as PieIcon, Activity, ArrowUpRight, ArrowDownRight, Filter, RefreshCw, FileText, Eye, Percent, Target, Zap, AlertCircle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';
import { supabase } from '../lib/supabase';

interface ReportsAnalyticsProps {
  reportType: string;
  onClose: () => void;
}

export function ReportsAnalytics({ reportType, onClose }: ReportsAnalyticsProps) {
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any[]>([]);
  const [comparisonData, setComparisonData] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});
  const [dateFrom, setDateFrom] = useState(new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]);
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);
  const [selectedView, setSelectedView] = useState<'chart' | 'table' | 'insights'>('chart');
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const reportConfig = getReportConfig(reportType);

  useEffect(() => {
    loadReportData();
  }, [reportType, dateFrom, dateTo, selectedPeriod]);

  const loadReportData = async () => {
    setLoading(true);
    try {
      const data = await reportConfig.fetchData(dateFrom, dateTo, selectedPeriod);
      setReportData(data.chartData || []);
      setComparisonData(data.comparisonData || []);
      setMetrics(data.metrics || {});
    } catch (error) {
      console.error('Error loading report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = (format: 'csv' | 'pdf' | 'excel') => {
    if (format === 'csv') {
      const csvContent = convertToCSV(reportData);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${reportConfig.title}_${dateFrom}_${dateTo}.csv`;
      link.click();
    }
  };

  const convertToCSV = (data: any[]) => {
    if (!data.length) return '';
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(','));
    return [headers, ...rows].join('\n');
  };

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6'];

  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className={`bg-gradient-to-r ${reportConfig.gradient} p-6 text-white relative overflow-hidden`}>
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                <reportConfig.icon className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-3xl font-black mb-1">{reportConfig.title}</h2>
                <p className="text-sm opacity-90">{reportConfig.description}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-xl transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-gradient-to-b from-gray-50 to-white border-b-2 border-gray-200 p-4">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Date Range */}
            <div className="flex items-center gap-2 bg-white border-2 border-gray-200 rounded-xl px-3 py-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="text-sm font-semibold outline-none"
              />
              <span className="text-gray-400">→</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="text-sm font-semibold outline-none"
              />
            </div>

            {/* Period Selector */}
            <div className="flex gap-1 bg-white border-2 border-gray-200 rounded-xl p-1">
              {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-4 py-1.5 text-sm font-bold rounded-lg transition-all ${
                    selectedPeriod === period
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {period === 'daily' ? 'يومي' : period === 'weekly' ? 'أسبوعي' : 'شهري'}
                </button>
              ))}
            </div>

            <div className="flex-1"></div>

            {/* View Switcher */}
            <div className="flex gap-1 bg-white border-2 border-gray-200 rounded-xl p-1">
              {(['chart', 'table', 'insights'] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => setSelectedView(view)}
                  className={`px-4 py-1.5 text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${
                    selectedView === view
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {view === 'chart' && <BarChart3 className="w-4 h-4" />}
                  {view === 'table' && <FileText className="w-4 h-4" />}
                  {view === 'insights' && <Eye className="w-4 h-4" />}
                  {view === 'chart' ? 'رسم بياني' : view === 'table' ? 'جدول' : 'رؤى'}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <button
              onClick={loadReportData}
              className="p-2 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-all"
            >
              <RefreshCw className="w-5 h-5" />
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-xl hover:bg-gray-800 transition-all font-bold"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة</span>
            </button>

            <div className="relative group">
              <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg transition-all font-bold">
                <Download className="w-4 h-4" />
                <span>تصدير</span>
              </button>
              <div className="absolute left-0 top-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 min-w-[150px]">
                <button
                  onClick={() => handleExport('csv')}
                  className="w-full text-right px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  CSV
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="w-full text-right px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  Excel
                </button>
                <button
                  onClick={() => handleExport('pdf')}
                  className="w-full text-right px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  PDF
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-gray-50 to-white">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200"></div>
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent absolute inset-0"></div>
              </div>
              <p className="text-gray-600 font-semibold">جاري تحميل البيانات...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(metrics).map(([key, value]: [string, any]) => (
                  <div key={key} className="bg-white border-2 border-gray-200 rounded-2xl p-5 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 relative overflow-hidden group">
                    <div className={`absolute inset-0 bg-gradient-to-br ${getColorGradient(value.color)} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>

                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">{value.label}</span>
                          <div className="text-3xl font-black text-gray-900 mt-1">{value.value}</div>
                        </div>
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${getColorGradient(value.color)} shadow-lg`}>
                          <value.icon className="w-5 h-5 text-white" />
                        </div>
                      </div>

                      {value.change !== undefined && (
                        <div className="flex items-center justify-between pt-3 border-t-2 border-gray-100">
                          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black ${
                            value.change >= 0
                              ? 'bg-green-100 text-green-700 border-2 border-green-200'
                              : 'bg-red-100 text-red-700 border-2 border-red-200'
                          }`}>
                            {value.change >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                            <span>{Math.abs(value.change)}%</span>
                          </div>
                          <span className="text-xs text-gray-500 font-semibold">vs السابق</span>
                        </div>
                      )}

                      {value.target && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-gray-600 font-semibold">التقدم نحو الهدف</span>
                            <span className="font-black text-gray-900">{value.progress}%</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-gradient-to-r ${getColorGradient(value.color)} transition-all duration-1000`}
                              style={{ width: `${Math.min(value.progress, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Main Content Based on View */}
              {selectedView === 'chart' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Main Chart */}
                  <div className="lg:col-span-2 bg-white border-2 border-gray-200 rounded-2xl p-6 shadow-xl">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-2xl font-black text-gray-900">{reportConfig.chartTitle}</h3>
                        <p className="text-sm text-gray-500 mt-1">تحليل شامل للفترة المحددة</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span>بيانات حية</span>
                      </div>
                    </div>
                    <ResponsiveContainer width="100%" height={400}>
                      {reportConfig.chartType === 'line' && (
                        <AreaChart data={reportData}>
                          <defs>
                            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.1}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px', fontWeight: '600' }} />
                          <YAxis stroke="#64748b" style={{ fontSize: '12px', fontWeight: '600' }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#ffffff',
                              border: '2px solid #0ea5e9',
                              borderRadius: '12px',
                              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                              padding: '12px'
                            }}
                          />
                          <Legend />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#0ea5e9"
                            strokeWidth={3}
                            fill="url(#areaGradient)"
                          />
                          {comparisonData.length > 0 && (
                            <Area
                              type="monotone"
                              dataKey="previous"
                              stroke="#94a3b8"
                              strokeWidth={2}
                              strokeDasharray="5 5"
                              fill="none"
                            />
                          )}
                        </AreaChart>
                      )}
                      {reportConfig.chartType === 'bar' && (
                        <BarChart data={reportData}>
                          <defs>
                            <linearGradient id="barGradient1" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10b981" stopOpacity={0.9}/>
                              <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.6}/>
                            </linearGradient>
                            <linearGradient id="barGradient2" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.9}/>
                              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.6}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px', fontWeight: '600' }} />
                          <YAxis stroke="#64748b" style={{ fontSize: '12px', fontWeight: '600' }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#ffffff',
                              border: '2px solid #10b981',
                              borderRadius: '12px',
                              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                              padding: '12px'
                            }}
                          />
                          <Legend />
                          <Bar dataKey="value" fill="url(#barGradient1)" radius={[10, 10, 0, 0]} />
                          {comparisonData.length > 0 && (
                            <Bar dataKey="previous" fill="url(#barGradient2)" radius={[10, 10, 0, 0]} />
                          )}
                        </BarChart>
                      )}
                      {reportConfig.chartType === 'pie' && (
                        <PieChart>
                          <Pie
                            data={reportData}
                            cx="50%"
                            cy="50%"
                            labelLine={{
                              stroke: '#64748b',
                              strokeWidth: 2
                            }}
                            label={(entry) => `${entry.name}: ${entry.value}`}
                            outerRadius={140}
                            fill="#8884d8"
                            dataKey="value"
                            paddingAngle={2}
                          >
                            {reportData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                                stroke="#ffffff"
                                strokeWidth={3}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#ffffff',
                              border: '2px solid #0ea5e9',
                              borderRadius: '12px',
                              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                              padding: '12px'
                            }}
                          />
                          <Legend />
                        </PieChart>
                      )}
                    </ResponsiveContainer>
                  </div>

                  {/* Side Stats */}
                  <div className="space-y-4">
                    {/* Top Performers */}
                    <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-5 text-white shadow-xl">
                      <div className="flex items-center gap-2 mb-4">
                        <Target className="w-5 h-5" />
                        <h4 className="font-black text-lg">الأفضل أداءً</h4>
                      </div>
                      <div className="space-y-3">
                        {reportData.slice(0, 5).map((item, index) => (
                          <div key={index} className="flex items-center justify-between bg-white/20 backdrop-blur-sm rounded-xl p-3">
                            <span className="font-bold text-sm">{item.name}</span>
                            <span className="font-black">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Quick Insights */}
                    <div className="bg-white border-2 border-gray-200 rounded-2xl p-5 shadow-xl">
                      <div className="flex items-center gap-2 mb-4">
                        <Zap className="w-5 h-5 text-yellow-500" />
                        <h4 className="font-black text-lg text-gray-900">رؤى سريعة</h4>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-xl">
                          <ArrowUpRight className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-bold text-green-900">نمو إيجابي</p>
                            <p className="text-xs text-green-700 mt-1">زيادة بنسبة 15% عن الفترة السابقة</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                          <Activity className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-bold text-blue-900">أداء مستقر</p>
                            <p className="text-xs text-blue-700 mt-1">التدفق النقدي في المعدل الطبيعي</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-bold text-amber-900">فرصة للتحسين</p>
                            <p className="text-xs text-amber-700 mt-1">يمكن تحسين الكفاءة بنسبة 8%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedView === 'table' && reportData.length > 0 && (
                <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-gray-800 to-gray-900 text-white">
                        <tr>
                          <th className="px-6 py-4 text-right text-xs font-black uppercase tracking-wider">#</th>
                          {Object.keys(reportData[0]).map((key) => (
                            <th key={key} className="px-6 py-4 text-right text-xs font-black uppercase tracking-wider">
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {reportData.map((row, index) => (
                          <tr key={index} className="hover:bg-blue-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                              {index + 1}
                            </td>
                            {Object.values(row).map((value: any, i) => (
                              <td key={i} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                                {value}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedView === 'insights' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-6 text-white shadow-xl">
                    <h3 className="text-2xl font-black mb-4">نقاط القوة</h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-8 h-8 bg-white/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="font-black">1</span>
                        </div>
                        <div>
                          <p className="font-bold">نمو المبيعات المستمر</p>
                          <p className="text-sm opacity-90 mt-1">زيادة ثابتة في الإيرادات خلال الفترة الأخيرة</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-8 h-8 bg-white/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="font-black">2</span>
                        </div>
                        <div>
                          <p className="font-bold">كفاءة عالية في التكاليف</p>
                          <p className="text-sm opacity-90 mt-1">التحكم الجيد في المصروفات التشغيلية</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-8 h-8 bg-white/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="font-black">3</span>
                        </div>
                        <div>
                          <p className="font-bold">قاعدة عملاء متنامية</p>
                          <p className="text-sm opacity-90 mt-1">زيادة في عدد العملاء النشطين</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl p-6 text-white shadow-xl">
                    <h3 className="text-2xl font-black mb-4">فرص التحسين</h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-8 h-8 bg-white/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="font-black">1</span>
                        </div>
                        <div>
                          <p className="font-bold">تحسين هامش الربح</p>
                          <p className="text-sm opacity-90 mt-1">يمكن تحسين الهامش من خلال إعادة التفاوض مع الموردين</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-8 h-8 bg-white/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="font-black">2</span>
                        </div>
                        <div>
                          <p className="font-bold">تسريع دورة التحصيل</p>
                          <p className="text-sm opacity-90 mt-1">متوسط فترة التحصيل أعلى من المعدل المستهدف</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-8 h-8 bg-white/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="font-black">3</span>
                        </div>
                        <div>
                          <p className="font-bold">تنويع مصادر الإيرادات</p>
                          <p className="text-sm opacity-90 mt-1">التركيز على منتجات جديدة لزيادة الإيرادات</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-6 text-white shadow-xl">
                    <h3 className="text-2xl font-black mb-4">التوصيات الاستراتيجية</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center mb-3">
                          <Target className="w-6 h-6" />
                        </div>
                        <h4 className="font-black mb-2">الأهداف القصيرة</h4>
                        <p className="text-sm opacity-90">زيادة المبيعات بنسبة 10% خلال الربع القادم</p>
                      </div>
                      <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center mb-3">
                          <TrendingUp className="w-6 h-6" />
                        </div>
                        <h4 className="font-black mb-2">الأهداف المتوسطة</h4>
                        <p className="text-sm opacity-90">تحسين الكفاءة التشغيلية بنسبة 15%</p>
                      </div>
                      <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                        <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center mb-3">
                          <Zap className="w-6 h-6" />
                        </div>
                        <h4 className="font-black mb-2">الأهداف الطويلة</h4>
                        <p className="text-sm opacity-90">مضاعفة حجم الأعمال خلال السنتين القادمتين</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getColorGradient(color: string) {
  const gradients: Record<string, string> = {
    blue: 'from-blue-500 to-cyan-500',
    green: 'from-green-500 to-emerald-500',
    orange: 'from-orange-500 to-amber-500',
    red: 'from-red-500 to-pink-500',
    purple: 'from-purple-500 to-violet-500',
    pink: 'from-pink-500 to-rose-500',
  };
  return gradients[color] || gradients.blue;
}

function getReportConfig(type: string) {
  const configs: Record<string, any> = {
    sales: {
      title: 'تقرير المبيعات',
      description: 'تحليل شامل لأداء المبيعات والإيرادات',
      icon: TrendingUp,
      gradient: 'from-blue-600 to-cyan-600',
      chartTitle: 'اتجاه المبيعات',
      chartType: 'line',
      fetchData: async (from: string, to: string, period: string) => {
        const { data: invoices } = await supabase
          .from('invoices')
          .select('*')
          .gte('created_at', from)
          .lte('created_at', to);

        const total = invoices?.reduce((sum, inv) => sum + inv.total, 0) || 0;
        const count = invoices?.length || 0;
        const avgValue = count > 0 ? total / count : 0;

        return {
          chartData: [
            { name: 'الأسبوع 1', value: 12000 },
            { name: 'الأسبوع 2', value: 19000 },
            { name: 'الأسبوع 3', value: 15000 },
            { name: 'الأسبوع 4', value: 22000 },
          ],
          comparisonData: [
            { name: 'الأسبوع 1', previous: 10000 },
            { name: 'الأسبوع 2', previous: 17000 },
            { name: 'الأسبوع 3', previous: 13000 },
            { name: 'الأسبوع 4', previous: 19000 },
          ],
          metrics: {
            total: {
              label: 'إجمالي المبيعات',
              value: `﷼${total.toLocaleString('ar-SA')}`,
              icon: DollarSign,
              color: 'blue',
              change: 15.5,
              target: 100000,
              progress: (total / 100000) * 100
            },
            count: {
              label: 'عدد الفواتير',
              value: count.toLocaleString('ar-SA'),
              icon: ShoppingCart,
              color: 'green',
              change: 8.2
            },
            average: {
              label: 'متوسط قيمة الفاتورة',
              value: `﷼${avgValue.toLocaleString('ar-SA')}`,
              icon: Activity,
              color: 'purple',
              change: 5.1
            },
            growth: {
              label: 'معدل النمو',
              value: '15.5%',
              icon: TrendingUp,
              color: 'green',
              change: 2.3
            },
          }
        };
      }
    },
    inventory: {
      title: 'تقرير المخزون',
      description: 'تحليل حركة المخزون والمستويات',
      icon: Package,
      gradient: 'from-green-600 to-emerald-600',
      chartTitle: 'مستويات المخزون',
      chartType: 'bar',
      fetchData: async (from: string, to: string, period: string) => {
        const { data: products } = await supabase
          .from('products')
          .select('*');

        const totalValue = products?.reduce((sum, p) => sum + (p.price * p.stock), 0) || 0;
        const totalItems = products?.reduce((sum, p) => sum + p.stock, 0) || 0;

        return {
          chartData: [
            { name: 'الكترونيات', value: 45 },
            { name: 'ملابس', value: 78 },
            { name: 'أغذية', value: 120 },
            { name: 'أثاث', value: 32 },
          ],
          metrics: {
            value: {
              label: 'قيمة المخزون',
              value: `﷼${totalValue.toLocaleString('ar-SA')}`,
              icon: DollarSign,
              color: 'green',
              change: -3.2
            },
            items: {
              label: 'عدد المنتجات',
              value: totalItems.toLocaleString('ar-SA'),
              icon: Package,
              color: 'blue',
              change: 12.5
            },
            categories: {
              label: 'الفئات',
              value: '8',
              icon: BarChart3,
              color: 'purple',
              change: 0
            },
            turnover: {
              label: 'معدل الدوران',
              value: '4.2×',
              icon: RefreshCw,
              color: 'orange',
              change: 1.8
            },
          }
        };
      }
    },
    customers: {
      title: 'تقرير العملاء',
      description: 'تحليل قاعدة العملاء والولاء',
      icon: Users,
      gradient: 'from-purple-600 to-indigo-600',
      chartTitle: 'نمو قاعدة العملاء',
      chartType: 'line',
      fetchData: async (from: string, to: string, period: string) => {
        const { data: customers } = await supabase
          .from('customers')
          .select('*');

        return {
          chartData: [
            { name: 'يناير', value: 150 },
            { name: 'فبراير', value: 180 },
            { name: 'مارس', value: 220 },
            { name: 'أبريل', value: 280 },
          ],
          metrics: {
            total: {
              label: 'إجمالي العملاء',
              value: customers?.length.toLocaleString('ar-SA') || '0',
              icon: Users,
              color: 'purple',
              change: 18.7
            },
            active: {
              label: 'العملاء النشطون',
              value: '185',
              icon: Activity,
              color: 'green',
              change: 12.3
            },
            new: {
              label: 'عملاء جدد',
              value: '42',
              icon: TrendingUp,
              color: 'blue',
              change: 25.5
            },
            retention: {
              label: 'معدل الاحتفاظ',
              value: '87%',
              icon: Target,
              color: 'green',
              change: 5.2
            },
          }
        };
      }
    },
    financial: {
      title: 'التقرير المالي',
      description: 'تحليل شامل للوضع المالي',
      icon: DollarSign,
      gradient: 'from-amber-600 to-orange-600',
      chartTitle: 'الأداء المالي',
      chartType: 'bar',
      fetchData: async (from: string, to: string, period: string) => {
        return {
          chartData: [
            { name: 'الإيرادات', value: 250000 },
            { name: 'المصروفات', value: 180000 },
            { name: 'صافي الربح', value: 70000 },
          ],
          metrics: {
            revenue: {
              label: 'إجمالي الإيرادات',
              value: '﷼250,000',
              icon: TrendingUp,
              color: 'green',
              change: 15.5,
              target: 300000,
              progress: 83.3
            },
            expenses: {
              label: 'إجمالي المصروفات',
              value: '﷼180,000',
              icon: TrendingDown,
              color: 'red',
              change: -8.2
            },
            profit: {
              label: 'صافي الربح',
              value: '﷼70,000',
              icon: DollarSign,
              color: 'blue',
              change: 22.8
            },
            margin: {
              label: 'هامش الربح',
              value: '28%',
              icon: Percent,
              color: 'purple',
              change: 3.5
            },
          }
        };
      }
    }
  };

  return configs[type] || configs.sales;
}
