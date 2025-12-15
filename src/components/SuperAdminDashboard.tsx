import React, { useState, useEffect } from 'react';
import {
  Building2, Users, CreditCard, TrendingUp, Search, Filter,
  Plus, Edit, Trash2, Eye, Ban, CheckCircle, XCircle,
  DollarSign, Calendar, BarChart3, Settings, Download,
  AlertCircle, Crown, Package, Activity, Database, Clock
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SuperAdminDashboardProps {
  language: string;
  isDarkMode: boolean;
  onClose: () => void;
}

interface Tenant {
  id: string;
  name: string;
  company_name: string;
  email: string;
  phone: string;
  status: string;
  subscription_plan: string;
  max_users: number;
  monthly_price: number;
  subscription_end_date: string;
  created_at: string;
}

interface TenantStats {
  total_tenants: number;
  active_tenants: number;
  trial_tenants: number;
  suspended_tenants: number;
  total_revenue: number;
  monthly_revenue: number;
}

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({
  language,
  isDarkMode,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tenants' | 'subscriptions' | 'analytics' | 'settings'>('overview');
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [stats, setStats] = useState<TenantStats>({
    total_tenants: 0,
    active_tenants: 0,
    trial_tenants: 0,
    suspended_tenants: 0,
    total_revenue: 0,
    monthly_revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAddTenant, setShowAddTenant] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);

  const isRTL = language === 'ar';

  const t = {
    title: { ar: 'لوحة تحكم السوبر أدمن', en: 'Super Admin Dashboard' },
    overview: { ar: 'نظرة عامة', en: 'Overview' },
    tenants: { ar: 'العملاء', en: 'Tenants' },
    subscriptions: { ar: 'الاشتراكات', en: 'Subscriptions' },
    analytics: { ar: 'التحليلات', en: 'Analytics' },
    settings: { ar: 'الإعدادات', en: 'Settings' },
    totalTenants: { ar: 'إجمالي العملاء', en: 'Total Tenants' },
    activeTenants: { ar: 'العملاء النشطين', en: 'Active Tenants' },
    trialTenants: { ar: 'العملاء التجريبيين', en: 'Trial Tenants' },
    suspendedTenants: { ar: 'العملاء المعلقين', en: 'Suspended Tenants' },
    monthlyRevenue: { ar: 'الإيرادات الشهرية', en: 'Monthly Revenue' },
    totalRevenue: { ar: 'إجمالي الإيرادات', en: 'Total Revenue' },
    addTenant: { ar: 'إضافة عميل جديد', en: 'Add New Tenant' },
    search: { ar: 'البحث...', en: 'Search...' },
    filter: { ar: 'تصفية', en: 'Filter' },
    all: { ar: 'الكل', en: 'All' },
    active: { ar: 'نشط', en: 'Active' },
    trial: { ar: 'تجريبي', en: 'Trial' },
    suspended: { ar: 'معلق', en: 'Suspended' },
    expired: { ar: 'منتهي', en: 'Expired' },
    companyName: { ar: 'اسم الشركة', en: 'Company Name' },
    email: { ar: 'البريد الإلكتروني', en: 'Email' },
    status: { ar: 'الحالة', en: 'Status' },
    plan: { ar: 'الخطة', en: 'Plan' },
    users: { ar: 'المستخدمين', en: 'Users' },
    price: { ar: 'السعر', en: 'Price' },
    expiryDate: { ar: 'تاريخ الانتهاء', en: 'Expiry Date' },
    actions: { ar: 'الإجراءات', en: 'Actions' },
    view: { ar: 'عرض', en: 'View' },
    edit: { ar: 'تعديل', en: 'Edit' },
    suspend: { ar: 'تعليق', en: 'Suspend' },
    activate: { ar: 'تفعيل', en: 'Activate' },
    delete: { ar: 'حذف', en: 'Delete' },
    close: { ar: 'إغلاق', en: 'Close' }
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const { data: tenantsData, error: tenantsError } = await supabase
        .from('tenants')
        .select('*')
        .order('created_at', { ascending: false });

      if (tenantsError) throw tenantsError;

      setTenants(tenantsData || []);

      const activeTenants = tenantsData?.filter(t => t.status === 'active').length || 0;
      const trialTenants = tenantsData?.filter(t => t.status === 'trial').length || 0;
      const suspendedTenants = tenantsData?.filter(t => t.status === 'suspended').length || 0;
      const monthlyRevenue = tenantsData?.reduce((sum, t) => sum + (t.monthly_price || 0), 0) || 0;

      setStats({
        total_tenants: tenantsData?.length || 0,
        active_tenants: activeTenants,
        trial_tenants: trialTenants,
        suspended_tenants: suspendedTenants,
        monthly_revenue: monthlyRevenue,
        total_revenue: monthlyRevenue * 12
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch = tenant.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tenant.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || tenant.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const StatCard = ({ icon: Icon, title, value, color, trend }: any) => (
    <div className={`${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}
      border rounded-2xl p-6 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.02]`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {title}
          </p>
          <p className={`text-3xl font-black mb-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            {value}
          </p>
          {trend && (
            <div className="flex items-center gap-1 text-xs text-emerald-500 font-semibold">
              <TrendingUp className="w-3 h-3" />
              <span>{trend}</span>
            </div>
          )}
        </div>
        <div className={`p-4 rounded-xl bg-gradient-to-br ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const StatusBadge = ({ status }: { status: string }) => {
    const colors: any = {
      active: 'bg-emerald-500/20 text-emerald-600 border-emerald-500/30',
      trial: 'bg-blue-500/20 text-blue-600 border-blue-500/30',
      suspended: 'bg-red-500/20 text-red-600 border-red-500/30',
      expired: 'bg-amber-500/20 text-amber-600 border-amber-500/30',
      cancelled: 'bg-slate-500/20 text-slate-600 border-slate-500/30'
    };

    return (
      <span className={`px-2 py-1 rounded-lg text-xs font-bold border ${colors[status] || colors.active}`}>
        {t[status as keyof typeof t]?.[language as 'ar' | 'en'] || status}
      </span>
    );
  };

  const PlanBadge = ({ plan }: { plan: string }) => {
    const colors: any = {
      trial: 'from-slate-500 to-slate-600',
      basic: 'from-blue-500 to-blue-600',
      professional: 'from-purple-500 to-purple-600',
      enterprise: 'from-amber-500 to-amber-600',
      custom: 'from-pink-500 to-pink-600'
    };

    return (
      <span className={`px-2 py-1 rounded-lg text-xs font-bold text-white bg-gradient-to-r ${colors[plan] || colors.basic}`}>
        {plan.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center overflow-y-auto p-4">
      <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}
        border rounded-3xl w-full max-w-[1800px] my-4 shadow-2xl`}>

        {/* Header */}
        <div className={`${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200'}
          border-b px-8 py-6 flex items-center justify-between rounded-t-3xl`}>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600">
              <Crown className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {t.title[language as 'ar' | 'en']}
              </h2>
              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                {language === 'ar' ? 'إدارة شاملة للنظام والعملاء' : 'Complete System & Customer Management'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}
              transition-all duration-300`}
          >
            <XCircle className={`w-6 h-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`} />
          </button>
        </div>

        {/* Tabs */}
        <div className={`${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-slate-200'}
          border-b px-8 py-4`}>
          <div className="flex gap-2">
            {[
              { id: 'overview', icon: BarChart3, label: t.overview },
              { id: 'tenants', icon: Building2, label: t.tenants },
              { id: 'subscriptions', icon: CreditCard, label: t.subscriptions },
              { id: 'analytics', icon: Activity, label: t.analytics },
              { id: 'settings', icon: Settings, label: t.settings }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg'
                    : isDarkMode
                    ? 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label[language as 'ar' | 'en']}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                  icon={Building2}
                  title={t.totalTenants[language as 'ar' | 'en']}
                  value={stats.total_tenants}
                  color="from-blue-500 to-blue-600"
                  trend="+12%"
                />
                <StatCard
                  icon={CheckCircle}
                  title={t.activeTenants[language as 'ar' | 'en']}
                  value={stats.active_tenants}
                  color="from-emerald-500 to-emerald-600"
                  trend="+8%"
                />
                <StatCard
                  icon={Clock}
                  title={t.trialTenants[language as 'ar' | 'en']}
                  value={stats.trial_tenants}
                  color="from-cyan-500 to-cyan-600"
                />
                <StatCard
                  icon={Ban}
                  title={t.suspendedTenants[language as 'ar' | 'en']}
                  value={stats.suspended_tenants}
                  color="from-red-500 to-red-600"
                />
                <StatCard
                  icon={DollarSign}
                  title={t.monthlyRevenue[language as 'ar' | 'en']}
                  value={`${stats.monthly_revenue.toLocaleString()} SAR`}
                  color="from-purple-500 to-purple-600"
                  trend="+15%"
                />
                <StatCard
                  icon={TrendingUp}
                  title={t.totalRevenue[language as 'ar' | 'en']}
                  value={`${stats.total_revenue.toLocaleString()} SAR`}
                  color="from-amber-500 to-amber-600"
                  trend="+20%"
                />
              </div>

              {/* Recent Activity */}
              <div className={`${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}
                border rounded-2xl p-6`}>
                <h3 className={`text-lg font-black mb-4 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {language === 'ar' ? 'النشاطات الأخيرة' : 'Recent Activity'}
                </h3>
                <div className="space-y-3">
                  {tenants.slice(0, 5).map((tenant) => (
                    <div key={tenant.id} className={`flex items-center justify-between p-4 rounded-xl
                      ${isDarkMode ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                          <Building2 className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            {tenant.company_name}
                          </p>
                          <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                            {tenant.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={tenant.status} />
                        <PlanBadge plan={tenant.subscription_plan} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tenants' && (
            <div className="space-y-6">
              {/* Search and Filter */}
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex-1 min-w-[300px]">
                  <div className="relative">
                    <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5
                      ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.search[language as 'ar' | 'en']}
                      className={`w-full ${isRTL ? 'pr-11 pl-4' : 'pl-11 pr-4'} py-3 rounded-xl border
                        ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}
                        focus:ring-2 focus:ring-blue-500 transition-all`}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  {['all', 'active', 'trial', 'suspended'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                        filterStatus === status
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                          : isDarkMode
                          ? 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {t[status as keyof typeof t]?.[language as 'ar' | 'en'] || status}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setShowAddTenant(true)}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white
                    rounded-xl font-bold hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  {t.addTenant[language as 'ar' | 'en']}
                </button>
              </div>

              {/* Tenants Table */}
              <div className={`${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}
                border rounded-2xl overflow-hidden`}>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className={`${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'} border-b
                      ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                      <tr>
                        <th className={`${isRTL ? 'text-right' : 'text-left'} px-6 py-4 font-black text-sm
                          ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t.companyName[language as 'ar' | 'en']}
                        </th>
                        <th className={`${isRTL ? 'text-right' : 'text-left'} px-6 py-4 font-black text-sm
                          ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t.email[language as 'ar' | 'en']}
                        </th>
                        <th className={`${isRTL ? 'text-right' : 'text-left'} px-6 py-4 font-black text-sm
                          ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t.status[language as 'ar' | 'en']}
                        </th>
                        <th className={`${isRTL ? 'text-right' : 'text-left'} px-6 py-4 font-black text-sm
                          ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t.plan[language as 'ar' | 'en']}
                        </th>
                        <th className={`${isRTL ? 'text-right' : 'text-left'} px-6 py-4 font-black text-sm
                          ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t.users[language as 'ar' | 'en']}
                        </th>
                        <th className={`${isRTL ? 'text-right' : 'text-left'} px-6 py-4 font-black text-sm
                          ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t.price[language as 'ar' | 'en']}
                        </th>
                        <th className={`${isRTL ? 'text-right' : 'text-left'} px-6 py-4 font-black text-sm
                          ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {t.actions[language as 'ar' | 'en']}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTenants.map((tenant) => (
                        <tr key={tenant.id} className={`border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}
                          hover:bg-blue-500/5 transition-colors`}>
                          <td className="px-6 py-4">
                            <div>
                              <p className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                {tenant.company_name}
                              </p>
                              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                {tenant.name}
                              </p>
                            </div>
                          </td>
                          <td className={`px-6 py-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            {tenant.email}
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={tenant.status} />
                          </td>
                          <td className="px-6 py-4">
                            <PlanBadge plan={tenant.subscription_plan} />
                          </td>
                          <td className={`px-6 py-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            {tenant.max_users}
                          </td>
                          <td className={`px-6 py-4 font-bold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                            {tenant.monthly_price} SAR
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button className="p-2 rounded-lg bg-blue-500/20 text-blue-600 hover:bg-blue-500/30 transition-all">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-2 rounded-lg bg-amber-500/20 text-amber-600 hover:bg-amber-500/30 transition-all">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button className="p-2 rounded-lg bg-red-500/20 text-red-600 hover:bg-red-500/30 transition-all">
                                <Ban className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'subscriptions' && (
            <div className={`${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}
              border rounded-2xl p-8`}>
              <div className="text-center py-12">
                <CreditCard className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} />
                <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {language === 'ar' ? 'إدارة الاشتراكات' : 'Subscription Management'}
                </h3>
                <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {language === 'ar' ? 'قريباً: إدارة شاملة للاشتراكات والفواتير' : 'Coming Soon: Complete subscription and billing management'}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className={`${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}
              border rounded-2xl p-8`}>
              <div className="text-center py-12">
                <Activity className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} />
                <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {language === 'ar' ? 'التحليلات المتقدمة' : 'Advanced Analytics'}
                </h3>
                <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {language === 'ar' ? 'قريباً: تحليلات وإحصائيات متقدمة لجميع العملاء' : 'Coming Soon: Advanced analytics and statistics for all customers'}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className={`${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-200'}
              border rounded-2xl p-8`}>
              <div className="text-center py-12">
                <Settings className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} />
                <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {language === 'ar' ? 'إعدادات النظام' : 'System Settings'}
                </h3>
                <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {language === 'ar' ? 'قريباً: إدارة شاملة لإعدادات النظام العامة' : 'Coming Soon: Complete system-wide settings management'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
