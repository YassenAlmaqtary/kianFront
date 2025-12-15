import React, { useState, useEffect } from 'react';
import { Gift, Star, Award, TrendingUp, Users, Crown, Zap, X, Check, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LoyaltyProgramProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
}

interface CustomerLoyalty {
  id: string;
  name: string;
  email: string;
  phone: string;
  points: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalSpent: number;
  lastPurchase: Date;
  joinDate: Date;
}

export function LoyaltyProgram({ language, isDarkMode }: LoyaltyProgramProps) {
  const isRTL = language === 'ar';
  const [customers, setCustomers] = useState<CustomerLoyalty[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'customers' | 'rewards' | 'settings'>('overview');

  useEffect(() => {
    fetchLoyaltyData();
  }, []);

  const fetchLoyaltyData = async () => {
    setLoading(true);
    try {
      const mockData: CustomerLoyalty[] = [
        {
          id: '1',
          name: 'أحمد محمد',
          email: 'ahmed@example.com',
          phone: '0501234567',
          points: 2500,
          tier: 'gold',
          totalSpent: 25000,
          lastPurchase: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
          joinDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365)
        },
        {
          id: '2',
          name: 'سارة علي',
          email: 'sara@example.com',
          phone: '0557654321',
          points: 1200,
          tier: 'silver',
          totalSpent: 12000,
          lastPurchase: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
          joinDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 180)
        },
        {
          id: '3',
          name: 'خالد عبدالله',
          email: 'khaled@example.com',
          phone: '0501112233',
          points: 5000,
          tier: 'platinum',
          totalSpent: 50000,
          lastPurchase: new Date(Date.now() - 1000 * 60 * 60 * 24),
          joinDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 730)
        },
        {
          id: '4',
          name: 'فاطمة حسن',
          email: 'fatima@example.com',
          phone: '0554445566',
          points: 800,
          tier: 'bronze',
          totalSpent: 8000,
          lastPurchase: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
          joinDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90)
        }
      ];
      setCustomers(mockData);
    } catch (error) {
      console.error('Error fetching loyalty data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTierColor = (tier: CustomerLoyalty['tier']) => {
    switch (tier) {
      case 'platinum':
        return 'from-slate-400 to-slate-600';
      case 'gold':
        return 'from-yellow-400 to-amber-600';
      case 'silver':
        return 'from-gray-300 to-gray-500';
      case 'bronze':
        return 'from-orange-400 to-orange-600';
    }
  };

  const getTierName = (tier: CustomerLoyalty['tier']) => {
    if (isRTL) {
      switch (tier) {
        case 'platinum': return 'بلاتيني';
        case 'gold': return 'ذهبي';
        case 'silver': return 'فضي';
        case 'bronze': return 'برونزي';
      }
    } else {
      return tier.charAt(0).toUpperCase() + tier.slice(1);
    }
  };

  const getTierIcon = (tier: CustomerLoyalty['tier']) => {
    switch (tier) {
      case 'platinum': return Crown;
      case 'gold': return Award;
      case 'silver': return Star;
      case 'bronze': return Gift;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(isRTL ? 'ar-SA' : 'en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const totalPoints = customers.reduce((sum, c) => sum + c.points, 0);
  const totalCustomers = customers.length;
  const avgPoints = totalPoints / totalCustomers || 0;

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {isRTL ? 'برنامج ولاء العملاء' : 'Customer Loyalty Program'}
            </h1>
            <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
              {isRTL ? 'إدارة نقاط الولاء والمكافآت' : 'Manage loyalty points and rewards'}
            </p>
          </div>
          <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-bold hover:shadow-lg transition-all">
            <Plus className="w-5 h-5 inline mr-2" />
            {isRTL ? 'إضافة مكافأة' : 'Add Reward'}
          </button>
        </div>

        <div className="flex items-center gap-4 mb-8 overflow-x-auto">
          <button
            onClick={() => setSelectedTab('overview')}
            className={`px-6 py-3 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedTab === 'overview'
                ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg'
                : isDarkMode
                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {isRTL ? 'نظرة عامة' : 'Overview'}
          </button>
          <button
            onClick={() => setSelectedTab('customers')}
            className={`px-6 py-3 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedTab === 'customers'
                ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg'
                : isDarkMode
                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {isRTL ? 'العملاء' : 'Customers'}
          </button>
          <button
            onClick={() => setSelectedTab('rewards')}
            className={`px-6 py-3 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedTab === 'rewards'
                ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg'
                : isDarkMode
                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {isRTL ? 'المكافآت' : 'Rewards'}
          </button>
          <button
            onClick={() => setSelectedTab('settings')}
            className={`px-6 py-3 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedTab === 'settings'
                ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg'
                : isDarkMode
                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {isRTL ? 'الإعدادات' : 'Settings'}
          </button>
        </div>

        {selectedTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className={`p-6 rounded-2xl ${
                isDarkMode ? 'bg-gray-800' : 'bg-white'
              } shadow-lg border-2 ${
                isDarkMode ? 'border-gray-700' : 'border-gray-200'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                    <Users className="w-6 h-6" />
                  </div>
                </div>
                <div className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isRTL ? 'إجمالي العملاء' : 'Total Customers'}
                </div>
                <div className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {totalCustomers}
                </div>
              </div>

              <div className={`p-6 rounded-2xl ${
                isDarkMode ? 'bg-gray-800' : 'bg-white'
              } shadow-lg border-2 ${
                isDarkMode ? 'border-gray-700' : 'border-gray-200'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                    <Star className="w-6 h-6" />
                  </div>
                </div>
                <div className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isRTL ? 'إجمالي النقاط' : 'Total Points'}
                </div>
                <div className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {totalPoints.toLocaleString()}
                </div>
              </div>

              <div className={`p-6 rounded-2xl ${
                isDarkMode ? 'bg-gray-800' : 'bg-white'
              } shadow-lg border-2 ${
                isDarkMode ? 'border-gray-700' : 'border-gray-200'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                </div>
                <div className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isRTL ? 'متوسط النقاط' : 'Avg Points'}
                </div>
                <div className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {Math.round(avgPoints).toLocaleString()}
                </div>
              </div>

              <div className={`p-6 rounded-2xl ${
                isDarkMode ? 'bg-gray-800' : 'bg-white'
              } shadow-lg border-2 ${
                isDarkMode ? 'border-gray-700' : 'border-gray-200'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-600 text-white">
                    <Crown className="w-6 h-6" />
                  </div>
                </div>
                <div className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {isRTL ? 'عملاء VIP' : 'VIP Customers'}
                </div>
                <div className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {customers.filter(c => c.tier === 'platinum' || c.tier === 'gold').length}
                </div>
              </div>
            </div>

            <div className={`p-6 rounded-2xl ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            } shadow-lg border-2 ${
              isDarkMode ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {isRTL ? 'أفضل العملاء' : 'Top Customers'}
              </h2>
              <div className="space-y-4">
                {customers
                  .sort((a, b) => b.points - a.points)
                  .slice(0, 5)
                  .map((customer, index) => {
                    const TierIcon = getTierIcon(customer.tier);
                    return (
                      <div
                        key={customer.id}
                        className={`flex items-center gap-4 p-4 rounded-xl ${
                          isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
                        } hover:shadow-lg transition-all`}
                      >
                        <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold ${
                          index === 0 ? 'bg-yellow-400 text-yellow-900' :
                          index === 1 ? 'bg-gray-300 text-gray-800' :
                          index === 2 ? 'bg-orange-400 text-orange-900' :
                          'bg-gray-600 text-white'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {customer.name}
                          </div>
                          <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {customer.email}
                          </div>
                        </div>
                        <div className={`px-4 py-2 rounded-lg bg-gradient-to-r ${getTierColor(customer.tier)} text-white font-bold`}>
                          <TierIcon className="w-5 h-5 inline mr-1" />
                          {getTierName(customer.tier)}
                        </div>
                        <div className="text-right">
                          <div className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {customer.points.toLocaleString()}
                          </div>
                          <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {isRTL ? 'نقطة' : 'points'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'customers' && (
          <div className={`p-6 rounded-2xl ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          } shadow-lg border-2 ${
            isDarkMode ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={`border-b-2 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <th className={`py-4 px-4 text-${isRTL ? 'right' : 'left'} font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {isRTL ? 'العميل' : 'Customer'}
                    </th>
                    <th className={`py-4 px-4 text-${isRTL ? 'right' : 'left'} font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {isRTL ? 'المستوى' : 'Tier'}
                    </th>
                    <th className={`py-4 px-4 text-${isRTL ? 'right' : 'left'} font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {isRTL ? 'النقاط' : 'Points'}
                    </th>
                    <th className={`py-4 px-4 text-${isRTL ? 'right' : 'left'} font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {isRTL ? 'الإنفاق الكلي' : 'Total Spent'}
                    </th>
                    <th className={`py-4 px-4 text-${isRTL ? 'right' : 'left'} font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {isRTL ? 'آخر شراء' : 'Last Purchase'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => {
                    const TierIcon = getTierIcon(customer.tier);
                    return (
                      <tr
                        key={customer.id}
                        className={`border-b ${
                          isDarkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-100 hover:bg-gray-50'
                        } transition-colors`}
                      >
                        <td className="py-4 px-4">
                          <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {customer.name}
                          </div>
                          <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {customer.phone}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-gradient-to-r ${getTierColor(customer.tier)} text-white font-bold`}>
                            <TierIcon className="w-4 h-4" />
                            {getTierName(customer.tier)}
                          </div>
                        </td>
                        <td className={`py-4 px-4 font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {customer.points.toLocaleString()}
                        </td>
                        <td className={`py-4 px-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {formatCurrency(customer.totalSpent)}
                        </td>
                        <td className={`py-4 px-4 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {customer.lastPurchase.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
