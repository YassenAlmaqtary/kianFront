import React, { useState } from 'react';
import { X, Search, Filter, Download, Eye, Calendar, Package, Users, Receipt, Warehouse, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AdvancedSearchProps {
  searchType: string;
  onClose: () => void;
}

export function AdvancedSearch({ searchType, onClose }: AdvancedSearchProps) {
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<any>({});
  const [showFilters, setShowFilters] = useState(false);

  const searchConfig = getSearchConfig(searchType);

  const handleSearch = async () => {
    setLoading(true);
    try {
      let query = supabase.from(searchConfig.table).select(searchConfig.select || '*');

      if (searchTerm) {
        const orConditions = searchConfig.searchFields.map((field: string) =>
          `${field}.ilike.%${searchTerm}%`
        ).join(',');
        query = query.or(orConditions);
      }

      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          query = query.eq(key, value);
        }
      });

      const { data, error } = await query.order('created_at', { ascending: false }).limit(100);

      if (error) throw error;
      setSearchResults(data || []);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(searchResults);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${searchConfig.title}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const convertToCSV = (data: any[]) => {
    if (!data.length) return '';
    const headers = searchConfig.columns.map((c: any) => c.label).join(',');
    const rows = data.map(row =>
      searchConfig.columns.map((c: any) => row[c.key] || '').join(',')
    );
    return [headers, ...rows].join('\n');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className={`bg-gradient-to-r ${searchConfig.gradient} p-6 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <searchConfig.icon className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">{searchConfig.title}</h2>
                <p className="text-sm opacity-90 mt-1">{searchConfig.description}</p>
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

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={`البحث في ${searchConfig.title}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="w-full pr-12 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                />
              </div>
              <button
                onClick={handleSearch}
                className={`flex items-center gap-2 bg-gradient-to-r ${searchConfig.gradient} text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium`}
              >
                <Search className="w-5 h-5" />
                <span>بحث</span>
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Filter className="w-5 h-5" />
                <span>فلتر</span>
              </button>
              {searchResults.length > 0 && (
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  <span>تصدير</span>
                </button>
              )}
            </div>

            {showFilters && searchConfig.filters && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">خيارات البحث المتقدم</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {searchConfig.filters.map((filter: any) => (
                    <div key={filter.name}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {filter.label}
                      </label>
                      {filter.type === 'select' ? (
                        <select
                          value={filters[filter.name] || ''}
                          onChange={(e) => setFilters({ ...filters, [filter.name]: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">الكل</option>
                          {filter.options?.map((opt: any) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      ) : filter.type === 'date' ? (
                        <input
                          type="date"
                          value={filters[filter.name] || ''}
                          onChange={(e) => setFilters({ ...filters, [filter.name]: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <input
                          type="text"
                          value={filters[filter.name] || ''}
                          onChange={(e) => setFilters({ ...filters, [filter.name]: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder={filter.placeholder}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="flex items-center gap-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="text-lg font-semibold text-gray-700">جاري البحث...</span>
                </div>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900">
                      نتائج البحث ({searchResults.length})
                    </h3>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">#</th>
                        {searchConfig.columns.map((col: any) => (
                          <th key={col.key} className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">
                            {col.label}
                          </th>
                        ))}
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {searchResults.map((item, index) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500">{index + 1}</td>
                          {searchConfig.columns.map((col: any) => (
                            <td key={col.key} className="px-6 py-4 text-sm">
                              {col.render ? col.render(item[col.key], item) : item[col.key]}
                            </td>
                          ))}
                          <td className="px-6 py-4">
                            <button
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="عرض التفاصيل"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : searchTerm || Object.keys(filters).length > 0 ? (
              <div className="text-center py-20">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
                  <Search className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد نتائج</h3>
                <p className="text-gray-500">حاول تغيير معايير البحث أو الفلاتر</p>
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
                  <Search className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">ابدأ البحث</h3>
                <p className="text-gray-500">أدخل كلمة البحث أو استخدم الفلاتر المتقدمة</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getSearchConfig(searchType: string): any {
  const configs: any = {
    'quick-search': {
      title: 'البحث السريع',
      description: 'بحث شامل في جميع السجلات',
      icon: Search,
      gradient: 'from-blue-500 to-cyan-600',
      table: 'products',
      searchFields: ['name', 'sku', 'barcode'],
      columns: [
        { key: 'name', label: 'الاسم', render: (val: string) => <span className="font-semibold">{val}</span> },
        { key: 'sku', label: 'SKU' },
        { key: 'current_stock', label: 'المخزون' },
        { key: 'selling_price', label: 'السعر', render: (val: number) => `${val?.toLocaleString()} ر.س` }
      ],
      filters: []
    },
    'customer-inquiry': {
      title: 'استعلام عن عميل',
      description: 'البحث في سجلات العملاء',
      icon: Users,
      gradient: 'from-emerald-500 to-teal-600',
      table: 'customers',
      searchFields: ['name', 'email', 'phone', 'tax_number'],
      columns: [
        { key: 'name', label: 'الاسم', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'phone', label: 'الهاتف' },
        { key: 'email', label: 'البريد الإلكتروني' },
        { key: 'current_balance', label: 'الرصيد', render: (val: number) => (
          <span className={val >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
            {val?.toLocaleString()} ر.س
          </span>
        )},
        { key: 'credit_limit', label: 'الحد الائتماني', render: (val: number) => `${val?.toLocaleString()} ر.س` }
      ],
      filters: [
        {
          name: 'current_balance',
          label: 'حالة الرصيد',
          type: 'select',
          options: [
            { value: 'positive', label: 'رصيد موجب' },
            { value: 'negative', label: 'رصيد سالب' }
          ]
        }
      ]
    },
    'product-inquiry': {
      title: 'استعلام عن منتج',
      description: 'البحث في كتالوج المنتجات',
      icon: Package,
      gradient: 'from-rose-500 to-pink-600',
      table: 'products',
      searchFields: ['name', 'sku', 'barcode', 'description'],
      columns: [
        { key: 'name', label: 'المنتج', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'sku', label: 'SKU', render: (val: string) => <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{val}</span> },
        { key: 'barcode', label: 'الباركود' },
        { key: 'current_stock', label: 'المخزون', render: (val: number, item: any) => (
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            val <= item.min_stock_level ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
          }`}>
            {val} {item.unit}
          </span>
        )},
        { key: 'selling_price', label: 'سعر البيع', render: (val: number) => <span className="font-semibold">{val?.toLocaleString()} ر.س</span> },
        { key: 'cost_price', label: 'سعر التكلفة', render: (val: number) => `${val?.toLocaleString()} ر.س` }
      ],
      filters: [
        {
          name: 'category_id',
          label: 'التصنيف',
          type: 'select',
          options: []
        },
        {
          name: 'stock_status',
          label: 'حالة المخزون',
          type: 'select',
          options: [
            { value: 'in_stock', label: 'متوفر' },
            { value: 'low_stock', label: 'مخزون منخفض' },
            { value: 'out_of_stock', label: 'غير متوفر' }
          ]
        }
      ]
    },
    'invoice-inquiry': {
      title: 'استعلام عن فاتورة',
      description: 'البحث في الفواتير',
      icon: Receipt,
      gradient: 'from-blue-500 to-cyan-600',
      table: 'invoices',
      select: '*, customers(name), suppliers(name)',
      searchFields: ['invoice_number'],
      columns: [
        { key: 'invoice_number', label: 'رقم الفاتورة', render: (val: string) => <span className="font-mono font-semibold">{val}</span> },
        { key: 'invoice_type', label: 'النوع', render: (val: string) => (
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            val === 'sale' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
          }`}>
            {val === 'sale' ? 'مبيعات' : 'مشتريات'}
          </span>
        )},
        { key: 'invoice_date', label: 'التاريخ', render: (val: string) => new Date(val).toLocaleDateString('ar-SA') },
        { key: 'total_amount', label: 'المبلغ الإجمالي', render: (val: number) => <span className="font-semibold">{val?.toLocaleString()} ر.س</span> },
        { key: 'payment_status', label: 'حالة الدفع', render: (val: string) => {
          const colors: Record<string, string> = {
            paid: 'bg-green-100 text-green-800',
            partial: 'bg-yellow-100 text-yellow-800',
            unpaid: 'bg-red-100 text-red-800'
          };
          const labels: Record<string, string> = {
            paid: 'مدفوع',
            partial: 'دفع جزئي',
            unpaid: 'غير مدفوع'
          };
          return <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[val]}`}>{labels[val]}</span>;
        }}
      ],
      filters: [
        {
          name: 'invoice_type',
          label: 'نوع الفاتورة',
          type: 'select',
          options: [
            { value: 'sale', label: 'مبيعات' },
            { value: 'purchase', label: 'مشتريات' }
          ]
        },
        {
          name: 'payment_status',
          label: 'حالة الدفع',
          type: 'select',
          options: [
            { value: 'paid', label: 'مدفوع' },
            { value: 'partial', label: 'دفع جزئي' },
            { value: 'unpaid', label: 'غير مدفوع' }
          ]
        },
        {
          name: 'invoice_date',
          label: 'من تاريخ',
          type: 'date'
        }
      ]
    },
    'stock-inquiry': {
      title: 'استعلام عن المخزون',
      description: 'البحث في حركات المخزون',
      icon: Warehouse,
      gradient: 'from-purple-500 to-pink-600',
      table: 'products',
      select: '*, warehouses(name)',
      searchFields: ['name', 'sku'],
      columns: [
        { key: 'name', label: 'المنتج', render: (val: string) => <span className="font-semibold">{val}</span> },
        { key: 'sku', label: 'SKU', render: (val: string) => <span className="font-mono bg-gray-100 px-2 py-1 rounded">{val}</span> },
        { key: 'current_stock', label: 'المخزون الحالي', render: (val: number, item: any) => (
          <span className={`font-semibold ${val <= item.min_stock_level ? 'text-red-600' : 'text-green-600'}`}>
            {val} {item.unit}
          </span>
        )},
        { key: 'min_stock_level', label: 'الحد الأدنى', render: (val: number, item: any) => `${val} ${item.unit}` },
        { key: 'cost_price', label: 'قيمة المخزون', render: (val: number, item: any) => (
          <span className="font-semibold">{(val * item.current_stock).toLocaleString()} ر.س</span>
        )}
      ],
      filters: [
        {
          name: 'warehouse_id',
          label: 'المستودع',
          type: 'select',
          options: []
        },
        {
          name: 'stock_alert',
          label: 'حالة المخزون',
          type: 'select',
          options: [
            { value: 'all', label: 'الكل' },
            { value: 'low', label: 'مخزون منخفض' },
            { value: 'out', label: 'غير متوفر' }
          ]
        }
      ]
    },
    'transaction-history': {
      title: 'سجل العمليات',
      description: 'تتبع جميع العمليات المالية',
      icon: TrendingUp,
      gradient: 'from-indigo-500 to-blue-600',
      table: 'invoices',
      select: '*',
      searchFields: ['invoice_number', 'notes'],
      columns: [
        { key: 'invoice_number', label: 'رقم العملية', render: (val: string) => <span className="font-mono font-semibold">{val}</span> },
        { key: 'invoice_type', label: 'النوع', render: (val: string) => val === 'sale' ? 'مبيعات' : 'مشتريات' },
        { key: 'invoice_date', label: 'التاريخ', render: (val: string) => new Date(val).toLocaleDateString('ar-SA') },
        { key: 'total_amount', label: 'المبلغ', render: (val: number, item: any) => (
          <span className={`font-semibold ${item.invoice_type === 'sale' ? 'text-green-600' : 'text-red-600'}`}>
            {item.invoice_type === 'sale' ? '+' : '-'}{val?.toLocaleString()} ر.س
          </span>
        )},
        { key: 'payment_status', label: 'الحالة', render: (val: string) => {
          const colors: Record<string, string> = {
            paid: 'bg-green-100 text-green-800',
            partial: 'bg-yellow-100 text-yellow-800',
            unpaid: 'bg-red-100 text-red-800'
          };
          const labels: Record<string, string> = {
            paid: 'مدفوع',
            partial: 'جزئي',
            unpaid: 'غير مدفوع'
          };
          return <span className={`px-2 py-1 rounded text-xs font-medium ${colors[val]}`}>{labels[val]}</span>;
        }}
      ],
      filters: [
        {
          name: 'invoice_type',
          label: 'نوع العملية',
          type: 'select',
          options: [
            { value: 'sale', label: 'مبيعات' },
            { value: 'purchase', label: 'مشتريات' }
          ]
        },
        {
          name: 'date_from',
          label: 'من تاريخ',
          type: 'date'
        },
        {
          name: 'date_to',
          label: 'إلى تاريخ',
          type: 'date'
        }
      ]
    }
  };

  return configs[searchType] || configs['quick-search'];
}
