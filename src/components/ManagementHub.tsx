import React, { useState } from 'react';
import { X, Plus, Search, Edit, Trash2, Package, Users, ShoppingCart, ShoppingBag, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

interface ManagementHubProps {
  module: 'sales' | 'purchases' | 'inventory';
  onClose: () => void;
}

export function ManagementHub({ module, onClose }: ManagementHubProps) {
  const [activeTab, setActiveTab] = useState('');

  const modules = {
    sales: {
      title: 'إدارة المبيعات المتكاملة',
      color: 'emerald',
      icon: ShoppingCart,
      tabs: [
        { id: 'customers', name: 'إدارة العملاء', icon: Users },
        { id: 'invoices', name: 'فواتير المبيعات', icon: ShoppingCart },
        { id: 'quotes', name: 'عروض الأسعار', icon: Package },
        { id: 'returns', name: 'مرتجع المبيعات', icon: TrendingUp },
        { id: 'delivery', name: 'إدارة التوصيل', icon: Package },
        { id: 'discounts', name: 'الخصومات والعروض', icon: AlertCircle }
      ]
    },
    purchases: {
      title: 'إدارة المشتريات المتكاملة',
      color: 'amber',
      icon: ShoppingBag,
      tabs: [
        { id: 'suppliers', name: 'إدارة الموردين', icon: Users },
        { id: 'purchase-orders', name: 'طلبات الشراء', icon: ShoppingBag },
        { id: 'purchase-invoices', name: 'فواتير المشتريات', icon: Package },
        { id: 'purchase-returns', name: 'مرتجع المشتريات', icon: TrendingUp },
        { id: 'supply-requests', name: 'طلبات التوريد', icon: AlertCircle },
        { id: 'supplier-evaluation', name: 'تقييم الموردين', icon: CheckCircle }
      ]
    },
    inventory: {
      title: 'إدارة المخزون المتكاملة',
      color: 'rose',
      icon: Package,
      tabs: [
        { id: 'products', name: 'إدارة المنتجات', icon: Package },
        { id: 'categories', name: 'التصنيفات', icon: Package },
        { id: 'warehouses', name: 'المستودعات', icon: Package },
        { id: 'stock-transfer', name: 'نقل المخزون', icon: TrendingUp },
        { id: 'stock-count', name: 'جرد المخزون', icon: CheckCircle },
        { id: 'stock-alerts', name: 'تنبيهات المخزون', icon: AlertCircle },
        { id: 'expiry-tracking', name: 'تتبع الصلاحيات', icon: AlertCircle },
        { id: 'barcode', name: 'إدارة الباركود', icon: Package }
      ]
    }
  };

  const currentModule = modules[module];
  const Icon = currentModule.icon;

  React.useEffect(() => {
    if (currentModule.tabs.length > 0) {
      setActiveTab(currentModule.tabs[0].id);
    }
  }, [module]);

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className={`bg-gradient-to-r from-${currentModule.color}-500 to-${currentModule.color}-600 p-6 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Icon className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">{currentModule.title}</h2>
                <p className="text-sm opacity-90 mt-1">نظام متكامل لإدارة جميع العمليات</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-64 bg-gray-50 border-l border-gray-200 overflow-y-auto">
            <div className="p-4 space-y-2">
              {currentModule.tabs.map((tab) => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-right transition-all ${
                      activeTab === tab.id
                        ? `bg-${currentModule.color}-500 text-white shadow-md`
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <TabIcon className="w-5 h-5" />
                    <span className="font-medium">{tab.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8">
            <div className="max-w-6xl mx-auto">
              <TabContent moduleType={module} tabId={activeTab} color={currentModule.color} />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 bg-gray-50 px-8 py-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                متصل بالخادم
              </span>
              <span>آخر تحديث: الآن</span>
            </div>
            <div className="flex items-center gap-4">
              <button className="text-gray-600 hover:text-gray-800 font-medium">مساعدة</button>
              <button className="text-gray-600 hover:text-gray-800 font-medium">إعدادات</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabContent({ moduleType, tabId, color }: { moduleType: string; tabId: string; color: string }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);

  const getContentTitle = () => {
    const titles: Record<string, string> = {
      customers: 'إدارة العملاء',
      suppliers: 'إدارة الموردين',
      products: 'إدارة المنتجات',
      invoices: 'فواتير المبيعات',
      'purchase-invoices': 'فواتير المشتريات',
      quotes: 'عروض الأسعار',
      'stock-count': 'جرد المخزون',
      warehouses: 'المستودعات',
      'stock-alerts': 'تنبيهات المخزون',
      'supply-requests': 'طلبات التوريد',
      discounts: 'الخصومات والعروض'
    };
    return titles[tabId] || tabId;
  };

  const getDemoData = () => {
    if (moduleType === 'sales' && tabId === 'customers') {
      return [
        { id: 1, name: 'شركة النجاح التجارية', phone: '0501234567', balance: 15000, credit: 50000 },
        { id: 2, name: 'مؤسسة الأمل', phone: '0559876543', balance: -2500, credit: 30000 },
        { id: 3, name: 'شركة الرواد', phone: '0561112233', balance: 8000, credit: 40000 }
      ];
    } else if (moduleType === 'purchases' && tabId === 'suppliers') {
      return [
        { id: 1, name: 'مورد المواد الغذائية', phone: '0501234567', balance: 25000, rating: 4.5 },
        { id: 2, name: 'شركة الإلكترونيات', phone: '0559876543', balance: 15000, rating: 4.8 },
        { id: 3, name: 'مورد الأدوات المكتبية', phone: '0561112233', balance: 8500, rating: 4.2 }
      ];
    } else if (moduleType === 'inventory' && tabId === 'products') {
      return [
        { id: 1, name: 'لابتوب ديل XPS 15', sku: 'DELL-XPS-15', stock: 45, price: 5500, min: 10 },
        { id: 2, name: 'ماوس لوجيتك MX Master', sku: 'LOG-MX-M3', stock: 120, price: 350, min: 20 },
        { id: 3, name: 'كيبورد ميكانيكي', sku: 'KEY-MECH-01', stock: 5, price: 450, min: 15 }
      ];
    }
    return [];
  };

  const data = getDemoData();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">{getContentTitle()}</h3>
          <p className="text-sm text-gray-500 mt-1">إدارة شاملة مع جميع الأدوات اللازمة</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className={`flex items-center gap-2 bg-${color}-500 text-white px-6 py-3 rounded-lg hover:bg-${color}-600 transition-all shadow-md hover:shadow-lg`}
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">إضافة جديد</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="البحث..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-12 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-${color}-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  #
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  الاسم
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {moduleType === 'inventory' ? 'SKU' : 'الهاتف'}
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {moduleType === 'inventory' ? 'المخزون' : 'الرصيد'}
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {moduleType === 'inventory' ? 'السعر' : moduleType === 'purchases' ? 'التقييم' : 'الائتمان'}
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.map((item: any, index) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{item.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {item.phone || item.sku}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {moduleType === 'inventory' ? (
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        item.stock <= item.min ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {item.stock} وحدة
                      </span>
                    ) : (
                      <span className={`text-sm font-semibold ${item.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {item.balance.toLocaleString()} ر.س
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {moduleType === 'inventory' ? (
                      <span className="font-semibold text-gray-900">{item.price.toLocaleString()} ر.س</span>
                    ) : moduleType === 'purchases' ? (
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-500">★</span>
                        <span className="font-semibold">{item.rating}</span>
                      </div>
                    ) : (
                      <span className="text-gray-600">{item.credit.toLocaleString()} ر.س</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Package className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">لا توجد بيانات</h3>
            <p className="text-sm text-gray-500">ابدأ بإضافة البيانات باستخدام الزر أعلاه</p>
          </div>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">ميزات النظام المتكامل:</p>
            <ul className="list-disc list-inside space-y-1 text-blue-700">
              <li>إدارة شاملة مع جميع البيانات في مكان واحد</li>
              <li>تقارير تفصيلية وتحليلات متقدمة</li>
              <li>تنبيهات تلقائية للأحداث المهمة</li>
              <li>ربط تلقائي مع المخزون والحسابات</li>
              <li>حفظ تلقائي ومزامنة فورية</li>
            </ul>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">إضافة {getContentTitle()}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الاسم</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-${color}-500"
                  placeholder="أدخل الاسم"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الهاتف</label>
                  <input
                    type="tel"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-${color}-500"
                    placeholder="05xxxxxxxx"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">البريد</label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-${color}-500"
                    placeholder="email@example.com"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  className={`flex-1 bg-${color}-500 text-white px-6 py-3 rounded-lg hover:bg-${color}-600 font-medium`}
                >
                  حفظ
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 font-medium"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}