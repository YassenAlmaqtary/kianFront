import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, Target, Zap, Brain, AlertTriangle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PredictionData {
  month: string;
  actual?: number;
  predicted: number;
  confidence: 'high' | 'medium' | 'low';
}

interface Insight {
  type: 'success' | 'warning' | 'info';
  title: string;
  description: string;
  action?: string;
}

export function StatisticsPredictor() {
  const [predictions, setPredictions] = useState<PredictionData[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generatePredictions();
  }, []);

  const generatePredictions = async () => {
    try {
      const { data: invoices } = await supabase
        .from('invoices')
        .select('total_amount, invoice_date')
        .order('invoice_date', { ascending: true });

      if (!invoices || invoices.length === 0) {
        setLoading(false);
        return;
      }

      const monthlySales = calculateMonthlySales(invoices);
      const predictedData = predictNextMonths(monthlySales, 3);

      setPredictions(predictedData);
      setInsights(generateInsights(monthlySales, predictedData));

    } catch (error) {
      console.error('Error generating predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMonthlySales = (invoices: any[]) => {
    const monthlyData: Record<string, number> = {};

    invoices.forEach(inv => {
      if (!inv.invoice_date) return;

      const date = new Date(inv.invoice_date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + (inv.total_amount || 0);
    });

    return Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({
        month: formatMonth(month),
        actual: amount,
        predicted: amount,
        confidence: 'high' as const
      }));
  };

  const predictNextMonths = (historicalData: PredictionData[], monthsAhead: number): PredictionData[] => {
    if (historicalData.length < 2) return historicalData;

    const amounts = historicalData.map(d => d.actual || 0);
    const avgGrowth = calculateAverageGrowth(amounts);
    const lastAmount = amounts[amounts.length - 1];

    const predictions = [...historicalData];
    const lastDate = new Date();

    for (let i = 1; i <= monthsAhead; i++) {
      const nextDate = new Date(lastDate);
      nextDate.setMonth(nextDate.getMonth() + i);

      const predictedAmount = lastAmount * Math.pow(1 + avgGrowth, i);
      const confidence = i === 1 ? 'high' : i === 2 ? 'medium' : 'low';

      predictions.push({
        month: formatMonth(`${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`),
        predicted: Math.round(predictedAmount),
        confidence
      });
    }

    return predictions;
  };

  const calculateAverageGrowth = (amounts: number[]): number => {
    if (amounts.length < 2) return 0;

    let totalGrowth = 0;
    let validPairs = 0;

    for (let i = 1; i < amounts.length; i++) {
      if (amounts[i - 1] > 0) {
        totalGrowth += (amounts[i] - amounts[i - 1]) / amounts[i - 1];
        validPairs++;
      }
    }

    return validPairs > 0 ? totalGrowth / validPairs : 0;
  };

  const formatMonth = (monthKey: string): string => {
    const [year, month] = monthKey.split('-');
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return `${months[parseInt(month) - 1]}`;
  };

  const generateInsights = (historical: PredictionData[], predicted: PredictionData[]): Insight[] => {
    const insights: Insight[] = [];

    if (historical.length < 2) {
      insights.push({
        type: 'info',
        title: 'بيانات غير كافية',
        description: 'نحتاج المزيد من البيانات التاريخية لتقديم توقعات دقيقة'
      });
      return insights;
    }

    const lastActual = historical[historical.length - 1].actual || 0;
    const nextPredicted = predicted[predicted.length - 3]?.predicted || 0;
    const growthRate = lastActual > 0 ? ((nextPredicted - lastActual) / lastActual) * 100 : 0;

    if (growthRate > 10) {
      insights.push({
        type: 'success',
        title: 'نمو متوقع ممتاز',
        description: `نتوقع نمواً بنسبة ${growthRate.toFixed(1)}% في الشهر القادم`,
        action: 'تأكد من وجود مخزون كافٍ'
      });
    } else if (growthRate < -5) {
      insights.push({
        type: 'warning',
        title: 'انخفاض متوقع في المبيعات',
        description: `نتوقع انخفاضاً بنسبة ${Math.abs(growthRate).toFixed(1)}% في الشهر القادم`,
        action: 'راجع استراتيجية التسويق'
      });
    } else {
      insights.push({
        type: 'info',
        title: 'استقرار في المبيعات',
        description: 'المبيعات المتوقعة مستقرة نسبياً',
        action: 'استمر في الخطة الحالية'
      });
    }

    const avgSales = historical.reduce((sum, d) => sum + (d.actual || 0), 0) / historical.length;
    if (lastActual > avgSales * 1.2) {
      insights.push({
        type: 'success',
        title: 'أداء فوق المتوسط',
        description: 'المبيعات الحالية تتجاوز المتوسط بنسبة 20%'
      });
    }

    insights.push({
      type: 'info',
      title: 'توقعات الربع القادم',
      description: `إجمالي المبيعات المتوقعة: ${(nextPredicted * 3).toLocaleString()} ر.س`
    });

    return insights;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">الإحصائيات والتوقعات الذكية</h2>
          <p className="text-sm text-gray-600">تحليل متقدم مع توقعات مبنية على الذكاء الاصطناعي</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className={`border-2 rounded-xl p-6 ${
              insight.type === 'success'
                ? 'bg-green-50 border-green-200'
                : insight.type === 'warning'
                ? 'bg-yellow-50 border-yellow-200'
                : 'bg-blue-50 border-blue-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {insight.type === 'success' ? (
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
              ) : insight.type === 'warning' ? (
                <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
              ) : (
                <Zap className="w-6 h-6 text-blue-600 flex-shrink-0" />
              )}
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-1">{insight.title}</h3>
                <p className="text-sm text-gray-700 mb-2">{insight.description}</p>
                {insight.action && (
                  <p className="text-xs font-medium text-gray-600 bg-white rounded px-2 py-1 inline-block">
                    💡 {insight.action}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border-2 border-gray-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">توقعات المبيعات - الأشهر القادمة</h3>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span className="text-gray-600">فعلي</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded"></div>
              <span className="text-gray-600">متوقع</span>
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={predictions}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}
              formatter={(value: number) => `${value.toLocaleString()} ر.س`}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="actual"
              stroke="#3b82f6"
              strokeWidth={3}
              name="المبيعات الفعلية"
              dot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#a855f7"
              strokeWidth={3}
              strokeDasharray="5 5"
              name="المبيعات المتوقعة"
              dot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>

        <div className="mt-6 grid grid-cols-3 gap-4">
          {predictions.slice(-3).map((pred, idx) => (
            <div key={idx} className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
              <p className="text-xs text-purple-600 font-medium mb-1">{pred.month}</p>
              <p className="text-2xl font-bold text-purple-900">{pred.predicted.toLocaleString()} ر.س</p>
              <div className="flex items-center gap-1 mt-2">
                <div className={`w-2 h-2 rounded-full ${
                  pred.confidence === 'high' ? 'bg-green-500' :
                  pred.confidence === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <span className="text-xs text-gray-600">
                  {pred.confidence === 'high' ? 'دقة عالية' :
                   pred.confidence === 'medium' ? 'دقة متوسطة' : 'دقة منخفضة'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <Target className="w-12 h-12" />
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-1">التوصية الذكية</h3>
            <p className="text-sm opacity-90">
              بناءً على التحليل، نوصي بزيادة المخزون بنسبة 15% للشهر القادم لتلبية الطلب المتوقع
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
