import React, { useState, useEffect } from 'react';
import { X, Plus, Search, Edit, Trash2, Eye, Download, FileText, Calendar, CheckCircle, AlertCircle, Users, Truck, Package, ClipboardList, Warehouse, Gift, Award, DollarSign, Clock, Camera, Filter } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { BarcodeScanner } from './BarcodeScanner';
import { ExportMenu } from './ExportMenu';

interface UniversalManagementProps {
  module: string;
  subModule: string;
  onClose: () => void;
}

interface DataItem {
  id: string;
  [key: string]: any;
}

export function UniversalManagement({ module, subModule, onClose }: UniversalManagementProps) {
  const [data, setData] = useState<DataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<DataItem | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const moduleConfig = getModuleConfig(module, subModule);

  useEffect(() => {
    loadData();
  }, [module, subModule]);

  const generateSequentialNumber = async (table: string, field: string, prefix: string = '') => {
    try {
      const { data: existingData, error } = await supabase
        .from(table)
        .select(field)
        .order(field, { ascending: false })
        .limit(1);

      if (error) throw error;

      if (!existingData || existingData.length === 0) {
        return `${prefix}${prefix ? '-' : ''}0001`;
      }

      const lastNumber = existingData[0][field];
      const numberMatch = lastNumber.match(/\d+$/);

      if (numberMatch) {
        const nextNumber = parseInt(numberMatch[0]) + 1;
        const paddedNumber = nextNumber.toString().padStart(4, '0');
        return `${prefix}${prefix ? '-' : ''}${paddedNumber}`;
      }

      return `${prefix}${prefix ? '-' : ''}0001`;
    } catch (error) {
      console.error('Error generating sequential number:', error);
      return `${prefix}${prefix ? '-' : ''}${Date.now()}`;
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: result, error } = await supabase
        .from(moduleConfig.table)
        .select(moduleConfig.select || '*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setData(result || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        const { error } = await supabase
          .from(moduleConfig.table)
          .update(formData)
          .eq('id', editingItem.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from(moduleConfig.table)
          .insert([formData]);
        if (error) throw error;
      }
      setShowForm(false);
      setEditingItem(null);
      setFormData({});
      loadData();
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    try {
      const { error } = await supabase
        .from(moduleConfig.table)
        .delete()
        .eq('id', id);
      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting data:', error);
    }
  };

  const handleBarcodeSearch = async (barcode: string) => {
    setSearchTerm(barcode);
    setShowBarcodeScanner(false);

    if (moduleConfig.table === 'products') {
      const { data: product } = await supabase
        .from('products')
        .select('*')
        .eq('barcode', barcode)
        .maybeSingle();

      if (product) {
        setData([product]);
      } else {
        alert('لم يتم العثور على المنتج');
      }
    }
  };

  const filteredData = data.filter(item =>
    moduleConfig.searchFields.some(field =>
      item[field]?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="text-lg font-semibold text-gray-700">جاري التحميل...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className={`bg-gradient-to-r ${moduleConfig.gradient} p-6 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <moduleConfig.icon className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">{moduleConfig.title}</h2>
                <p className="text-sm opacity-90 mt-1">{moduleConfig.description}</p>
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
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="البحث..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pr-12 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                {moduleConfig.table === 'products' && (
                  <button
                    onClick={() => setShowBarcodeScanner(true)}
                    className="flex items-center gap-2 bg-purple-500 text-white px-4 py-3 rounded-lg hover:bg-purple-600 transition-all shadow-md"
                    title="مسح الباركود"
                  >
                    <Camera className="w-5 h-5" />
                    <span className="hidden md:inline font-medium">مسح</span>
                  </button>
                )}

                <button
                  onClick={() => setShowExportMenu(true)}
                  className="flex items-center gap-2 bg-green-500 text-white px-4 py-3 rounded-lg hover:bg-green-600 transition-all shadow-md"
                  title="تصدير البيانات"
                >
                  <Download className="w-5 h-5" />
                  <span className="hidden md:inline font-medium">تصدير</span>
                </button>
              </div>
              <button
                onClick={async () => {
                  const defaultData = { ...moduleConfig.defaultFormData };

                  if (moduleConfig.sequentialField) {
                    const seqNumber = await generateSequentialNumber(
                      moduleConfig.table,
                      moduleConfig.sequentialField,
                      moduleConfig.sequentialPrefix || ''
                    );
                    defaultData[moduleConfig.sequentialField] = seqNumber;
                  }

                  const today = new Date().toISOString().split('T')[0];
                  moduleConfig.formFields.forEach((field: any) => {
                    if (field.type === 'date' && !defaultData[field.name]) {
                      defaultData[field.name] = today;
                    }
                  });

                  setShowForm(true);
                  setEditingItem(null);
                  setFormData(defaultData);
                }}
                className={`flex items-center gap-2 bg-gradient-to-r ${moduleConfig.gradient} text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all`}
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">إضافة جديد</span>
              </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {filteredData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">#</th>
                        {moduleConfig.columns.map((col) => (
                          <th key={col.key} className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">
                            {col.label}
                          </th>
                        ))}
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {paginatedData.map((item, index) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500">{index + 1}</td>
                          {moduleConfig.columns.map((col) => (
                            <td key={col.key} className="px-6 py-4 text-sm">
                              {col.render ? col.render(item[col.key], item) : item[col.key]}
                            </td>
                          ))}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(item);
                                  setFormData(item);
                                  setShowForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                    <FileText className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">لا توجد بيانات</h3>
                  <p className="text-sm text-gray-500">ابدأ بإضافة البيانات باستخدام زر "إضافة جديد"</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>إجمالي السجلات: {filteredData.length}</span>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    السابق
                  </button>
                  <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg font-medium">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    التالي
                  </button>
                </div>
              )}

              <span>آخر تحديث: الآن</span>
            </div>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className={`bg-gradient-to-r ${moduleConfig.gradient} p-6 text-white`}>
                <h3 className="text-2xl font-bold">
                  {editingItem ? 'تعديل' : 'إضافة جديد'} - {moduleConfig.title}
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {moduleConfig.formFields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        required={field.required}
                        value={formData[field.name] || ''}
                        onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                        rows={field.rows || 3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder={field.placeholder}
                      />
                    ) : field.type === 'select' ? (
                      <select
                        required={field.required}
                        value={formData[field.name] || ''}
                        onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">اختر...</option>
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type || 'text'}
                        required={field.required}
                        readOnly={field.readOnly}
                        value={formData[field.name] || ''}
                        onChange={(e) => setFormData({ ...formData, [field.name]: field.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value })}
                        className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${field.readOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                        placeholder={field.placeholder}
                      />
                    )}
                  </div>
                ))}

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className={`flex-1 bg-gradient-to-r ${moduleConfig.gradient} text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium`}
                  >
                    {editingItem ? 'تحديث' : 'حفظ'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingItem(null);
                      setFormData({});
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showBarcodeScanner && (
          <BarcodeScanner
            onScan={handleBarcodeSearch}
            onClose={() => setShowBarcodeScanner(false)}
          />
        )}

        {showExportMenu && (
          <ExportMenu
            data={filteredData}
            filename={`${moduleConfig.title}_${new Date().toISOString().split('T')[0]}`}
            onClose={() => setShowExportMenu(false)}
          />
        )}
      </div>
    </div>
  );
}

function getModuleConfig(module: string, subModule: string, language: 'ar' | 'en' = 'ar'): any {
  const configs: any = {
    'hr-employees': {
      title: 'إدارة الموظفين',
      description: 'إدارة شاملة لبيانات الموظفين',
      icon: Users,
      gradient: 'from-fuchsia-500 to-pink-600',
      table: 'employees',
      sequentialField: 'employee_number',
      sequentialPrefix: 'EMP',
      searchFields: ['full_name', 'employee_number', 'email', 'phone'],
      columns: [
        { key: 'employee_number', label: 'رقم الموظف', render: (val: string) => <span className="font-mono font-semibold">{val}</span> },
        { key: 'full_name', label: 'الاسم', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'position', label: 'المنصب' },
        { key: 'department', label: 'القسم' },
        { key: 'employment_status', label: 'الحالة', render: (val: string) => {
          const colors: Record<string, string> = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-red-100 text-red-800',
            on_leave: 'bg-yellow-100 text-yellow-800'
          };
          const labels: Record<string, string> = {
            active: 'نشط',
            inactive: 'غير نشط',
            on_leave: 'في إجازة'
          };
          return <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[val] || 'bg-gray-100'}`}>{labels[val] || val}</span>;
        }},
        { key: 'basic_salary', label: 'الراتب', render: (val: number) => `${val?.toLocaleString()} ر.س` }
      ],
      formFields: [
        { name: 'employee_number', label: 'رقم الموظف', type: 'text', required: true, readOnly: true },
        { name: 'full_name', label: 'الاسم الكامل', type: 'text', required: true },
        { name: 'email', label: 'البريد الإلكتروني', type: 'email' },
        { name: 'phone', label: 'رقم الهاتف', type: 'tel', required: true },
        { name: 'date_of_birth', label: 'تاريخ الميلاد', type: 'date' },
        { name: 'gender', label: 'الجنس', type: 'select', options: [
          { value: 'male', label: 'ذكر' },
          { value: 'female', label: 'أنثى' }
        ]},
        { name: 'national_id', label: 'رقم الهوية', type: 'text' },
        { name: 'nationality', label: 'الجنسية', type: 'text' },
        { name: 'address', label: 'العنوان', type: 'textarea', rows: 2 },
        { name: 'position', label: 'المنصب', type: 'text', required: true },
        { name: 'department', label: 'القسم', type: 'text', required: true },
        { name: 'hire_date', label: 'تاريخ التعيين', type: 'date', required: true },
        { name: 'contract_type', label: 'نوع العقد', type: 'select', options: [
          { value: 'full_time', label: 'دوام كامل' },
          { value: 'part_time', label: 'دوام جزئي' },
          { value: 'contract', label: 'عقد' }
        ]},
        { name: 'employment_status', label: 'حالة التوظيف', type: 'select', options: [
          { value: 'active', label: 'نشط' },
          { value: 'inactive', label: 'غير نشط' },
          { value: 'on_leave', label: 'في إجازة' }
        ]},
        { name: 'basic_salary', label: 'الراتب الأساسي', type: 'number', required: true },
        { name: 'allowances', label: 'البدلات', type: 'number' },
        { name: 'bank_name', label: 'اسم البنك', type: 'text' },
        { name: 'bank_account', label: 'رقم الحساب', type: 'text' },
        { name: 'emergency_contact_name', label: 'اسم جهة الاتصال للطوارئ', type: 'text' },
        { name: 'emergency_contact_phone', label: 'هاتف الطوارئ', type: 'tel' }
      ],
      defaultFormData: { employment_status: 'active', contract_type: 'full_time', basic_salary: 0, allowances: 0, nationality: 'سعودي', hire_date: new Date().toISOString().split('T')[0] }
    },
    'hr-attendance': {
      title: 'الحضور والانصراف',
      description: 'تسجيل ومتابعة حضور الموظفين',
      icon: CheckCircle,
      gradient: 'from-fuchsia-500 to-pink-600',
      table: 'attendance',
      select: '*, employees(full_name, employee_number)',
      searchFields: ['attendance_date'],
      columns: [
        { key: 'attendance_date', label: 'التاريخ', render: (val: string) => new Date(val).toLocaleDateString('ar-SA') },
        { key: 'employees', label: 'الموظف', render: (val: any) => val?.full_name },
        { key: 'check_in_time', label: 'وقت الدخول' },
        { key: 'check_out_time', label: 'وقت الخروج' },
        { key: 'total_hours', label: 'الساعات', render: (val: number) => `${val || 0} ساعة` },
        { key: 'status', label: 'الحالة', render: (val: string) => {
          const colors: Record<string, string> = {
            present: 'bg-green-100 text-green-800',
            absent: 'bg-red-100 text-red-800',
            late: 'bg-yellow-100 text-yellow-800',
            early_leave: 'bg-orange-100 text-orange-800',
            half_day: 'bg-blue-100 text-blue-800'
          };
          const labels: Record<string, string> = {
            present: 'حاضر',
            absent: 'غائب',
            late: 'متأخر',
            early_leave: 'خروج مبكر',
            half_day: 'نصف يوم'
          };
          return <span className={`px-2 py-1 rounded text-xs font-medium ${colors[val]}`}>{labels[val]}</span>;
        }}
      ],
      formFields: [
        { name: 'attendance_date', label: 'التاريخ', type: 'date', required: true },
        { name: 'check_in_time', label: 'وقت الدخول', type: 'time', required: true },
        { name: 'check_out_time', label: 'وقت الخروج', type: 'time' },
        { name: 'total_hours', label: 'إجمالي الساعات', type: 'number' },
        { name: 'status', label: 'الحالة', type: 'select', required: true, options: [
          { value: 'present', label: 'حاضر' },
          { value: 'absent', label: 'غائب' },
          { value: 'late', label: 'متأخر' },
          { value: 'early_leave', label: 'خروج مبكر' },
          { value: 'half_day', label: 'نصف يوم' }
        ]},
        { name: 'notes', label: 'ملاحظات', type: 'textarea', rows: 2 }
      ],
      defaultFormData: { status: 'present', attendance_date: new Date().toISOString().split('T')[0] }
    },
    'hr-leaves': {
      title: 'الإجازات والغياب',
      description: 'إدارة طلبات الإجازات',
      icon: Calendar,
      gradient: 'from-fuchsia-500 to-pink-600',
      table: 'leaves',
      select: '*, employees(full_name, employee_number)',
      searchFields: ['leave_type'],
      columns: [
        { key: 'employees', label: 'الموظف', render: (val: any) => val?.full_name },
        { key: 'leave_type', label: 'نوع الإجازة', render: (val: string) => {
          const labels: Record<string, string> = {
            annual: 'سنوية',
            sick: 'مرضية',
            emergency: 'طارئة',
            unpaid: 'بدون راتب'
          };
          return labels[val] || val;
        }},
        { key: 'start_date', label: 'من', render: (val: string) => new Date(val).toLocaleDateString('ar-SA') },
        { key: 'end_date', label: 'إلى', render: (val: string) => new Date(val).toLocaleDateString('ar-SA') },
        { key: 'total_days', label: 'الأيام', render: (val: number) => `${val} يوم` },
        { key: 'status', label: 'الحالة', render: (val: string) => {
          const colors: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-800',
            approved: 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800'
          };
          const labels: Record<string, string> = {
            pending: 'قيد الانتظار',
            approved: 'موافق',
            rejected: 'مرفوض'
          };
          return <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[val]}`}>{labels[val]}</span>;
        }}
      ],
      formFields: [
        { name: 'leave_type', label: 'نوع الإجازة', type: 'select', required: true, options: [
          { value: 'annual', label: 'سنوية' },
          { value: 'sick', label: 'مرضية' },
          { value: 'emergency', label: 'طارئة' },
          { value: 'unpaid', label: 'بدون راتب' }
        ]},
        { name: 'start_date', label: 'تاريخ البداية', type: 'date', required: true },
        { name: 'end_date', label: 'تاريخ النهاية', type: 'date', required: true },
        { name: 'total_days', label: 'عدد الأيام', type: 'number', required: true },
        { name: 'reason', label: 'السبب', type: 'textarea', rows: 3 },
        { name: 'status', label: 'الحالة', type: 'select', options: [
          { value: 'pending', label: 'قيد الانتظار' },
          { value: 'approved', label: 'موافق' },
          { value: 'rejected', label: 'مرفوض' }
        ]}
      ],
      defaultFormData: { status: 'pending', total_days: 1 }
    },
    'hr-payroll': {
      title: 'الرواتب والمكافآت',
      description: 'إدارة رواتب الموظفين',
      icon: DollarSign,
      gradient: 'from-fuchsia-500 to-pink-600',
      table: 'payroll',
      select: '*, employees(full_name, employee_number)',
      searchFields: ['month', 'year'],
      columns: [
        { key: 'employees', label: 'الموظف', render: (val: any) => val?.full_name },
        { key: 'month', label: 'الشهر' },
        { key: 'year', label: 'السنة' },
        { key: 'basic_salary', label: 'الراتب الأساسي', render: (val: number) => `${val?.toLocaleString()} ر.س` },
        { key: 'total_salary', label: 'الإجمالي', render: (val: number) => <span className="font-bold text-green-600">{val?.toLocaleString()} ر.س</span> },
        { key: 'payment_status', label: 'حالة الدفع', render: (val: string) => {
          const colors: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-800',
            paid: 'bg-green-100 text-green-800'
          };
          const labels: Record<string, string> = {
            pending: 'قيد الانتظار',
            paid: 'مدفوع'
          };
          return <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[val]}`}>{labels[val]}</span>;
        }}
      ],
      formFields: [
        { name: 'month', label: 'الشهر', type: 'text', required: true, placeholder: 'يناير، فبراير...' },
        { name: 'year', label: 'السنة', type: 'number', required: true },
        { name: 'basic_salary', label: 'الراتب الأساسي', type: 'number', required: true },
        { name: 'allowances', label: 'البدلات', type: 'number' },
        { name: 'bonuses', label: 'المكافآت', type: 'number' },
        { name: 'deductions', label: 'الاستقطاعات', type: 'number' },
        { name: 'overtime_hours', label: 'ساعات الإضافي', type: 'number' },
        { name: 'overtime_amount', label: 'مبلغ الإضافي', type: 'number' },
        { name: 'total_salary', label: 'إجمالي الراتب', type: 'number', required: true },
        { name: 'payment_date', label: 'تاريخ الدفع', type: 'date' },
        { name: 'payment_status', label: 'حالة الدفع', type: 'select', options: [
          { value: 'pending', label: 'قيد الانتظار' },
          { value: 'paid', label: 'مدفوع' }
        ]},
        { name: 'payment_method', label: 'طريقة الدفع', type: 'select', options: [
          { value: 'bank_transfer', label: 'تحويل بنكي' },
          { value: 'cash', label: 'نقدي' },
          { value: 'cheque', label: 'شيك' }
        ]}
      ],
      defaultFormData: { payment_status: 'pending', year: new Date().getFullYear(), basic_salary: 0, allowances: 0, bonuses: 0, deductions: 0, overtime_hours: 0, overtime_amount: 0, total_salary: 0 }
    },
    'hr-performance': {
      title: 'تقييم الأداء',
      description: 'تقييم أداء الموظفين',
      icon: Award,
      gradient: 'from-fuchsia-500 to-pink-600',
      table: 'performance_reviews',
      select: '*, employees(full_name, employee_number)',
      searchFields: ['review_date'],
      columns: [
        { key: 'employees', label: 'الموظف', render: (val: any) => val?.full_name },
        { key: 'review_date', label: 'تاريخ التقييم', render: (val: string) => new Date(val).toLocaleDateString('ar-SA') },
        { key: 'performance_score', label: 'الدرجة', render: (val: number) => (
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            val >= 80 ? 'bg-green-100 text-green-800' : val >= 60 ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            {val}%
          </span>
        )},
        { key: 'status', label: 'الحالة', render: (val: string) => {
          const colors: Record<string, string> = {
            draft: 'bg-gray-100 text-gray-800',
            completed: 'bg-green-100 text-green-800'
          };
          const labels: Record<string, string> = {
            draft: 'مسودة',
            completed: 'مكتمل'
          };
          return <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[val]}`}>{labels[val]}</span>;
        }}
      ],
      formFields: [
        { name: 'review_date', label: 'تاريخ التقييم', type: 'date', required: true },
        { name: 'review_period_start', label: 'بداية فترة التقييم', type: 'date', required: true },
        { name: 'review_period_end', label: 'نهاية فترة التقييم', type: 'date', required: true },
        { name: 'performance_score', label: 'درجة الأداء (0-100)', type: 'number', required: true },
        { name: 'strengths', label: 'نقاط القوة', type: 'textarea', rows: 3 },
        { name: 'areas_for_improvement', label: 'مجالات التحسين', type: 'textarea', rows: 3 },
        { name: 'goals', label: 'الأهداف', type: 'textarea', rows: 3 },
        { name: 'comments', label: 'تعليقات', type: 'textarea', rows: 3 },
        { name: 'status', label: 'الحالة', type: 'select', options: [
          { value: 'draft', label: 'مسودة' },
          { value: 'completed', label: 'مكتمل' }
        ]}
      ],
      defaultFormData: { status: 'draft', performance_score: 0, review_date: new Date().toISOString().split('T')[0] }
    },
    'hr-shifts': {
      title: 'الورديات',
      description: 'إدارة ورديات العمل',
      icon: Clock,
      gradient: 'from-fuchsia-500 to-pink-600',
      table: 'work_shifts',
      searchFields: ['shift_name'],
      columns: [
        { key: 'shift_name', label: 'اسم الوردية', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'start_time', label: 'وقت البداية' },
        { key: 'end_time', label: 'وقت النهاية' },
        { key: 'total_hours', label: 'الساعات', render: (val: number) => `${val} ساعة` },
        { key: 'is_active', label: 'الحالة', render: (val: boolean) => (
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${val ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {val ? 'نشط' : 'غير نشط'}
          </span>
        )}
      ],
      formFields: [
        { name: 'shift_name', label: 'اسم الوردية', type: 'text', required: true },
        { name: 'start_time', label: 'وقت البداية', type: 'time', required: true },
        { name: 'end_time', label: 'وقت النهاية', type: 'time', required: true },
        { name: 'total_hours', label: 'إجمالي الساعات', type: 'number', required: true },
        { name: 'description', label: 'الوصف', type: 'textarea', rows: 2 }
      ],
      defaultFormData: { is_active: true, total_hours: 8 }
    },
    'sales-customers': {
      title: 'إدارة العملاء',
      description: 'إدارة شاملة لبيانات العملاء',
      icon: Users,
      gradient: 'from-emerald-500 to-teal-600',
      table: 'customers',
      searchFields: ['name', 'email', 'phone'],
      columns: [
        { key: 'name', label: 'الاسم', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'phone', label: 'الهاتف' },
        { key: 'email', label: 'البريد الإلكتروني' },
        { key: 'current_balance', label: 'الرصيد', render: (val: number) => <span className={val >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>{val?.toLocaleString()} ر.س</span> },
        { key: 'credit_limit', label: 'الحد الائتماني', render: (val: number) => <span className="text-gray-600">{val?.toLocaleString()} ر.س</span> }
      ],
      formFields: [
        { name: 'name', label: 'اسم العميل', type: 'text', required: true, placeholder: 'أدخل اسم العميل' },
        { name: 'email', label: 'البريد الإلكتروني', type: 'email', placeholder: 'email@example.com' },
        { name: 'phone', label: 'رقم الهاتف', type: 'tel', placeholder: '05xxxxxxxx' },
        { name: 'address', label: 'العنوان', type: 'textarea', rows: 2 },
        { name: 'tax_number', label: 'الرقم الضريبي', type: 'text' },
        { name: 'credit_limit', label: 'الحد الائتماني', type: 'number', placeholder: '0' }
      ],
      defaultFormData: { credit_limit: 0 }
    },
    'purchases-suppliers': {
      title: 'إدارة الموردين',
      description: 'إدارة شاملة لبيانات الموردين',
      icon: Truck,
      gradient: 'from-amber-500 to-orange-600',
      table: 'suppliers',
      searchFields: ['name', 'email', 'phone'],
      columns: [
        { key: 'name', label: 'الاسم', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'phone', label: 'الهاتف' },
        { key: 'email', label: 'البريد الإلكتروني' },
        { key: 'current_balance', label: 'الرصيد', render: (val: number) => <span className={val >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>{val?.toLocaleString()} ر.س</span> }
      ],
      formFields: [
        { name: 'name', label: 'اسم المورد', type: 'text', required: true },
        { name: 'email', label: 'البريد الإلكتروني', type: 'email' },
        { name: 'phone', label: 'رقم الهاتف', type: 'tel' },
        { name: 'address', label: 'العنوان', type: 'textarea', rows: 2 },
        { name: 'tax_number', label: 'الرقم الضريبي', type: 'text' }
      ],
      defaultFormData: {}
    },
    'inventory-products': {
      title: 'إدارة المنتجات',
      description: 'إدارة كتالوج المنتجات الكامل',
      icon: Package,
      gradient: 'from-rose-500 to-pink-600',
      table: 'products',
      searchFields: ['name', 'sku', 'barcode'],
      columns: [
        { key: 'name', label: 'المنتج', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'sku', label: 'SKU', render: (val: string) => <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{val}</span> },
        { key: 'current_stock', label: 'المخزون', render: (val: number, item: any) => (
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${val <= item.min_stock_level ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
            {val} وحدة
          </span>
        )},
        { key: 'selling_price', label: 'سعر البيع', render: (val: number) => <span className="font-semibold text-gray-900">{val?.toLocaleString()} ر.س</span> },
        { key: 'cost_price', label: 'سعر التكلفة', render: (val: number) => <span className="text-gray-600">{val?.toLocaleString()} ر.س</span> }
      ],
      formFields: [
        { name: 'name', label: 'اسم المنتج', type: 'text', required: true },
        { name: 'sku', label: 'رمز المنتج (SKU)', type: 'text', required: true },
        { name: 'barcode', label: 'الباركود', type: 'text' },
        { name: 'description', label: 'الوصف', type: 'textarea', rows: 2 },
        { name: 'unit', label: 'الوحدة', type: 'text', placeholder: 'قطعة، كرتون، كيلو...' },
        { name: 'cost_price', label: 'سعر التكلفة', type: 'number', required: true },
        { name: 'selling_price', label: 'سعر البيع', type: 'number', required: true },
        { name: 'min_stock_level', label: 'الحد الأدنى للمخزون', type: 'number' }
      ],
      defaultFormData: { cost_price: 0, selling_price: 0, min_stock_level: 0, unit: 'قطعة' }
    },
    'inventory-categories': {
      title: 'التصنيفات',
      description: 'إدارة تصنيفات المنتجات',
      icon: ClipboardList,
      gradient: 'from-rose-500 to-pink-600',
      table: 'categories',
      searchFields: ['name', 'description'],
      columns: [
        { key: 'name', label: 'الاسم', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'description', label: 'الوصف' }
      ],
      formFields: [
        { name: 'name', label: 'اسم التصنيف', type: 'text', required: true },
        { name: 'description', label: 'الوصف', type: 'textarea', rows: 2 }
      ],
      defaultFormData: {}
    },
    'inventory-warehouses': {
      title: 'المستودعات',
      description: 'إدارة المستودعات والمخازن',
      icon: Warehouse,
      gradient: 'from-rose-500 to-pink-600',
      table: 'warehouses',
      searchFields: ['name', 'location'],
      columns: [
        { key: 'name', label: 'الاسم', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
        { key: 'location', label: 'الموقع' }
      ],
      formFields: [
        { name: 'name', label: 'اسم المستودع', type: 'text', required: true },
        { name: 'location', label: 'الموقع', type: 'text' }
      ],
      defaultFormData: {}
    },
    'sales-quotes': {
      title: 'عروض الأسعار',
      description: 'إدارة عروض الأسعار للعملاء',
      icon: FileText,
      gradient: 'from-emerald-500 to-teal-600',
      table: 'price_quotes',
      sequentialField: 'quote_number',
      sequentialPrefix: 'QT',
      select: '*, customers(name)',
      searchFields: ['quote_number'],
      columns: [
        { key: 'quote_number', label: 'رقم العرض', render: (val: string) => <span className="font-mono font-semibold">{val}</span> },
        { key: 'quote_date', label: 'التاريخ' },
        { key: 'total_amount', label: 'المبلغ الإجمالي', render: (val: number) => <span className="font-semibold">{val?.toLocaleString()} ر.س</span> },
        { key: 'status', label: 'الحالة', render: (val: string) => {
          const statusColors: Record<string, string> = {
            draft: 'bg-gray-100 text-gray-800',
            sent: 'bg-blue-100 text-blue-800',
            accepted: 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800',
            expired: 'bg-yellow-100 text-yellow-800'
          };
          const statusLabels: Record<string, string> = {
            draft: 'مسودة',
            sent: 'مرسل',
            accepted: 'مقبول',
            rejected: 'مرفوض',
            expired: 'منتهي'
          };
          return <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[val] || 'bg-gray-100 text-gray-800'}`}>{statusLabels[val] || val}</span>;
        }}
      ],
      formFields: [
        { name: 'quote_number', label: 'رقم العرض', type: 'text', required: true, readOnly: true },
        { name: 'quote_date', label: 'تاريخ العرض', type: 'date', required: true },
        { name: 'valid_until', label: 'صالح حتى', type: 'date' },
        { name: 'status', label: 'الحالة', type: 'select', required: true, options: [
          { value: 'draft', label: 'مسودة' },
          { value: 'sent', label: 'مرسل' },
          { value: 'accepted', label: 'مقبول' },
          { value: 'rejected', label: 'مرفوض' },
          { value: 'expired', label: 'منتهي' }
        ]},
        { name: 'notes', label: 'ملاحظات', type: 'textarea', rows: 3 }
      ],
      defaultFormData: { status: 'draft' }
    },
    'sales-discounts': {
      title: 'الخصومات والعروض',
      description: 'إدارة الخصومات والعروض الترويجية',
      icon: Gift,
      gradient: 'from-emerald-500 to-teal-600',
      table: 'discounts',
      searchFields: ['name', 'code'],
      columns: [
        { key: 'name', label: 'الاسم', render: (val: string) => <span className="font-semibold">{val}</span> },
        { key: 'code', label: 'الكود', render: (val: string) => <span className="font-mono bg-gray-100 px-2 py-1 rounded">{val}</span> },
        { key: 'discount_type', label: 'النوع', render: (val: string) => val === 'percentage' ? 'نسبة مئوية' : 'مبلغ ثابت' },
        { key: 'discount_value', label: 'القيمة' },
        { key: 'is_active', label: 'الحالة', render: (val: boolean) => (
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${val ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {val ? 'نشط' : 'غير نشط'}
          </span>
        )}
      ],
      formFields: [
        { name: 'name', label: 'اسم العرض', type: 'text', required: true },
        { name: 'code', label: 'كود الخصم', type: 'text' },
        { name: 'discount_type', label: 'نوع الخصم', type: 'select', required: true, options: [
          { value: 'percentage', label: 'نسبة مئوية %' },
          { value: 'fixed', label: 'مبلغ ثابت' }
        ]},
        { name: 'discount_value', label: 'قيمة الخصم', type: 'number', required: true },
        { name: 'start_date', label: 'تاريخ البداية', type: 'date', required: true },
        { name: 'end_date', label: 'تاريخ النهاية', type: 'date', required: true },
        { name: 'min_purchase_amount', label: 'الحد الأدنى للشراء', type: 'number' }
      ],
      defaultFormData: { discount_type: 'percentage', is_active: true }
    },
    'purchases-purchase-orders': {
      title: 'طلبات الشراء',
      description: 'إدارة طلبات الشراء من الموردين',
      icon: ClipboardList,
      gradient: 'from-amber-500 to-orange-600',
      table: 'supply_requests',
      sequentialField: 'request_number',
      sequentialPrefix: 'PO',
      select: '*, suppliers(name)',
      searchFields: ['request_number'],
      columns: [
        { key: 'request_number', label: 'رقم الطلب', render: (val: string) => <span className="font-mono font-semibold">{val}</span> },
        { key: 'request_date', label: 'التاريخ' },
        { key: 'status', label: 'الحالة', render: (val: string) => {
          const colors: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-800',
            approved: 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800',
            ordered: 'bg-blue-100 text-blue-800'
          };
          const labels: Record<string, string> = {
            pending: 'قيد الانتظار',
            approved: 'موافق عليه',
            rejected: 'مرفوض',
            ordered: 'تم الطلب'
          };
          return <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[val] || 'bg-gray-100'}`}>{labels[val] || val}</span>;
        }},
        { key: 'priority', label: 'الأولوية', render: (val: string) => {
          const colors: Record<string, string> = {
            low: 'bg-gray-100 text-gray-800',
            medium: 'bg-blue-100 text-blue-800',
            high: 'bg-orange-100 text-orange-800',
            urgent: 'bg-red-100 text-red-800'
          };
          const labels: Record<string, string> = {
            low: 'منخفضة',
            medium: 'متوسطة',
            high: 'عالية',
            urgent: 'عاجلة'
          };
          return <span className={`px-2 py-1 rounded text-xs font-medium ${colors[val]}`}>{labels[val]}</span>;
        }}
      ],
      formFields: [
        { name: 'request_number', label: 'رقم الطلب', type: 'text', required: true, readOnly: true },
        { name: 'request_date', label: 'تاريخ الطلب', type: 'date', required: true },
        { name: 'required_date', label: 'التاريخ المطلوب', type: 'date' },
        { name: 'status', label: 'الحالة', type: 'select', options: [
          { value: 'pending', label: 'قيد الانتظار' },
          { value: 'approved', label: 'موافق عليه' },
          { value: 'rejected', label: 'مرفوض' },
          { value: 'ordered', label: 'تم الطلب' }
        ]},
        { name: 'priority', label: 'الأولوية', type: 'select', options: [
          { value: 'low', label: 'منخفضة' },
          { value: 'medium', label: 'متوسطة' },
          { value: 'high', label: 'عالية' },
          { value: 'urgent', label: 'عاجلة' }
        ]},
        { name: 'notes', label: 'ملاحظات', type: 'textarea', rows: 3 }
      ],
      defaultFormData: { status: 'pending', priority: 'medium' }
    }
  };

  const key = `${module}-${subModule}`;

  if (configs[key]) {
    return configs[key];
  }

  const moduleTitles: Record<string, string> = {
    'accounting-journals': 'القيود اليومية',
    'accounting-payments': 'المدفوعات',
    'accounting-receipts': 'المقبوضات',
    'accounting-expenses': 'المصروفات',
    'accounting-banks': 'إدارة البنوك',
    'accounting-reconciliation': 'التسويات البنكية',
    'assets-fixed-assets': 'الأصول الثابتة',
    'assets-vehicles': 'المركبات',
    'assets-properties': 'العقارات',
    'assets-equipment': 'الأجهزة والمعدات',
    'assets-tools': 'الأدوات',
    'assets-maintenance': 'الصيانة',
    'assets-depreciation': 'الإهلاك',
    'assets-asset-register': 'سجل الأصول',
    'assets-asset-transfer': 'نقل الأصول',
    'assets-asset-disposal': 'التخلص من الأصول',
    'crm-opportunities': 'الفرص البيعية',
    'crm-contact-history': 'سجل الاتصالات',
    'crm-campaigns': 'الحملات التسويقية',
    'crm-complaints': 'الشكاوى والاقتراحات',
    'crm-customer-rating': 'تقييم العملاء',
    'crm-loyalty-programs': 'برامج الولاء',
    'crm-customer-behavior': 'تحليل سلوك العملاء',
    'crm-auto-communication': 'التواصل التلقائي',
    'contracts-customer-contracts': 'عقود العملاء',
    'contracts-supplier-contracts': 'عقود الموردين',
    'contracts-rental-contracts': 'عقود الإيجار',
    'contracts-employee-contracts': 'عقود الموظفين',
    'contracts-renewal-alerts': 'تنبيهات التجديد',
    'contracts-contract-evaluation': 'تقييم العقود',
    'contracts-contract-templates': 'نماذج العقود',
    'contracts-contract-archive': 'أرشيف العقود',
    'customer-service-ticketing': 'نظام التذاكر',
    'customer-service-live-chat': 'الدردشة المباشرة',
    'customer-service-call-center': 'مركز الاتصال',
    'customer-service-email-management': 'إدارة البريد الإلكتروني',
    'customer-service-service-rating': 'تقييم الخدمة',
    'customer-service-performance-reports': 'تقارير الأداء',
    'customer-service-auto-responses': 'الردود الآلية',
    'customer-service-knowledge-base': 'قاعدة المعرفة',
    'projects-projects-list': 'إدارة المشاريع',
    'projects-tasks': 'المهام والأنشطة',
    'projects-project-teams': 'فرق العمل',
    'projects-time-tracking': 'تتبع الوقت',
    'projects-project-budget': 'ميزانية المشاريع',
    'projects-project-reports': 'تقارير المشاريع',
    'projects-milestones': 'المعالم الرئيسية',
    'projects-project-progress': 'تقدم المشروع',
    'budgeting-budget-prep': 'إعداد الميزانية',
    'budgeting-budget-monitor': 'مراقبة الميزانية',
    'budgeting-forecasts': 'التوقعات المالية',
    'budgeting-strategic-planning': 'التخطيط الاستراتيجي',
    'budgeting-variance-analysis': 'تحليل التباين',
    'budgeting-budget-reallocation': 'إعادة تخصيص الميزانية',
    'budgeting-dept-budgets': 'الميزانيات الفرعية',
    'budgeting-financial-performance': 'تقارير الأداء المالي',
    'settings-company': 'بيانات الشركة',
    'settings-branches': 'إدارة الفروع',
    'settings-users': 'المستخدمين',
    'settings-loyalty': 'نظام الولاء',
    'settings-ai': 'الذكاء الاصطناعي',
    'settings-notifications': 'الإشعارات',
    'settings-integrations': 'التكاملات الخارجية',
    'settings-backup': 'النسخ الاحتياطي',
    'settings-security': 'الأمان',
    'settings-general': 'إعدادات عامة',
    'sales-returns': 'المرتجعات',
    'sales-sales-orders': 'طلبات المبيعات',
    'purchases-purchase-returns': 'مرتجعات المشتريات',
    'purchases-price-comparison': 'مقارنة الأسعار',
    'inventory-inventory-movement': 'حركة المخزون',
    'inventory-inventory-count': 'الجرد',
    'inventory-stock-transfer': 'نقل البضائع',
    'inventory-stock-alerts': 'تنبيهات المخزون',
    'inventory-expiry-tracking': 'تتبع الصلاحيات',
    'inventory-barcode': 'إدارة الباركود',
    'hr-permissions-hr': 'الصلاحيات والأدوار'
  };

  const defaultConfig = {
    title: moduleTitles[key] || subModule,
    description: `إدارة ${moduleTitles[key] || subModule}`,
    icon: FileText,
    gradient: 'from-blue-500 to-cyan-600',
    table: 'general_data',
    searchFields: ['name', 'description'],
    columns: [
      { key: 'name', label: 'الاسم', render: (val: string) => <span className="font-semibold text-gray-900">{val}</span> },
      { key: 'description', label: 'الوصف' },
      { key: 'created_at', label: 'تاريخ الإنشاء', render: (val: string) => new Date(val).toLocaleDateString('ar-SA') }
    ],
    formFields: [
      { name: 'name', label: 'الاسم', type: 'text', required: true, placeholder: 'أدخل الاسم' },
      { name: 'description', label: 'الوصف', type: 'textarea', rows: 3, placeholder: 'أدخل الوصف' },
      { name: 'status', label: 'الحالة', type: 'select', options: [
        { value: 'active', label: 'نشط' },
        { value: 'inactive', label: 'غير نشط' }
      ]}
    ],
    defaultFormData: { status: 'active' }
  };

  return defaultConfig;
}