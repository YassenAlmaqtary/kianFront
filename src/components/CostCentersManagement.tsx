import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, GitCompare, Loader2, X } from 'lucide-react';
import { costCentersApi, CostCenter, CreateCostCenterData, branchesApi, Branch } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';

interface CostCentersManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function CostCentersManagement({ language, isDarkMode, onClose }: CostCentersManagementProps) {
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCostCenter, setEditingCostCenter] = useState<CostCenter | null>(null);
  const [costCenterToDelete, setCostCenterToDelete] = useState<CostCenter | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateCostCenterData>({
    costCenterCode: '',
    costCenterName: '',
    branchId: 0,
    isActive: true,
    notes: '',
    parentId: 0,
  });

  const isRTL = language === 'ar';

  // جلب الفروع
  useEffect(() => {
    const loadBranches = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoadingBranches(false);
        return;
      }
      setLoadingBranches(true);
      try {
        const data = await branchesApi.getAll();
        setBranches(data);
        console.log('✅ Branches loaded successfully for CostCentersManagement:', data);
      } catch (e: any) {
        console.error('Error loading branches for CostCentersManagement:', e);
        setError(isRTL ? 'فشل في جلب الفروع.' : 'Failed to load branches.');
      } finally {
        setLoadingBranches(false);
      }
    };
    loadBranches();
  }, []);

  // عند فتح النموذج، ثبت النافذة في المنتصف ومنع التمرير
  useEffect(() => {
    if (showForm) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
    } else {
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
    }
    
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
    };
  }, [showForm]);

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError(isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await costCentersApi.getAll();
        setCostCenters(data);
      } catch (e: any) {
        console.error('Error loading cost centers:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب مراكز التكلفة من الخادم' : 'Failed to load cost centers from server');
        
        if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
          errorMsg = isRTL 
            ? 'خطأ في المصادقة (401). التوكن منتهي الصلاحية أو غير صالح. يرجى تسجيل الدخول مرة أخرى.'
            : 'Authentication error (401). Token expired or invalid. Please login again.';
        }
        
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isRTL]);

  const getBranchName = (branchId: number): string => {
    const branch = branches.find(b => b.branchId === branchId || b.id === branchId);
    return branch ? branch.branchName : (isRTL ? 'غير محدد' : 'Not specified');
  };

  const filtered = costCenters.filter((cc) => {
    const term = searchTerm.toLowerCase();
    return (
      cc.costCenterCode.toLowerCase().includes(term) ||
      cc.costCenterName.toLowerCase().includes(term) ||
      getBranchName(cc.branchId).toLowerCase().includes(term) ||
      (cc.notes || '').toLowerCase().includes(term)
    );
  });

  const resetForm = () => {
    setEditingCostCenter(null);
    setFormData({
      costCenterCode: '',
      costCenterName: '',
      branchId: 0,
      isActive: true,
      notes: '',
      parentId: null,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.costCenterCode?.trim() || !formData.costCenterName?.trim() || formData.branchId === 0) {
      setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const cleanData: CreateCostCenterData = {
        costCenterCode: formData.costCenterCode.trim(),
        costCenterName: formData.costCenterName.trim(),
        branchId: formData.branchId,
        isActive: formData.isActive !== undefined ? formData.isActive : true,
        notes: formData.notes?.trim() || null,
        parentId: formData.parentId || null,
      };

      console.log('📝 Submitting cost center data:', cleanData);

      if (editingCostCenter) {
        if (editingCostCenter.costCenterId === undefined || editingCostCenter.costCenterId === null) {
          throw new Error(isRTL ? 'معرف مركز التكلفة غير موجود' : 'Cost center ID not found');
        }
        
        console.log(`📝 Updating cost center with ID: ${editingCostCenter.costCenterId}`);
        const updated = await costCentersApi.update(editingCostCenter.costCenterId, cleanData);
        setCostCenters((prev) => prev.map(cc => cc.costCenterId === editingCostCenter.costCenterId ? updated : cc));
        setShowForm(false);
        setEditingCostCenter(null);
        resetForm();
      } else {
        const created = await costCentersApi.create(cleanData);
        setCostCenters((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
      }
    } catch (e: any) {
      console.error('❌ Error saving cost center:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ بيانات مركز التكلفة' : 'Failed to save cost center');
      
      if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL 
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      } else if (errorMsg.includes('already exists') || errorMsg.includes('موجود')) {
        errorMsg = isRTL 
          ? 'مركز التكلفة موجود بالفعل. يرجى التحقق من البيانات وإعادة المحاولة.'
          : 'Cost center already exists. Please check the data and try again.';
      } else if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('مطلوب') || errorMsg.includes('required')) {
        errorMsg = isRTL 
          ? 'يرجى ملء جميع الحقول المطلوبة'
          : 'Please fill all required fields';
      }
      
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (costCenter: CostCenter) => {
    setCostCenterToDelete(costCenter);
    setError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!costCenterToDelete || (costCenterToDelete.costCenterId === undefined || costCenterToDelete.costCenterId === null)) {
      setError(isRTL ? 'معرف مركز التكلفة غير موجود' : 'Cost center ID not found');
      setCostCenterToDelete(null);
      return;
    }

    const costCenterIdToDelete = costCenterToDelete.costCenterId;
    
    setDeleting(costCenterIdToDelete);
    setError(null);
    
    try {
      await costCentersApi.delete(costCenterIdToDelete);
      setCostCenters((prev) => prev.filter(cc => cc.costCenterId !== costCenterIdToDelete));
      setCostCenterToDelete(null);
    } catch (e: any) {
      console.error('Error deleting cost center:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف مركز التكلفة' : 'Failed to delete cost center');
      
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        errorMsg = isRTL 
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('404') || errorMsg.includes('not found')) {
        errorMsg = isRTL 
          ? 'مركز التكلفة غير موجود في الخادم. لم يتم الحذف.'
          : 'Cost center not found on server. Deletion failed.';
      }
      
      setError(errorMsg);
      setTimeout(() => {
        setCostCenterToDelete(null);
      }, 2000);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <GitCompare className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'إدارة مراكز التكلفة' : 'Cost Centers Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إضافة وتعديل مراكز التكلفة في نظام KAYAN ERP'
                    : 'Add and manage cost centers in KAYAN ERP system'}
                </p>
              </div>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500 w-5 h-5" />
                  <input
                    type="text"
                    placeholder={isRTL ? 'بحث بالكود، الاسم، الفرع...' : 'Search by code, name, branch...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">{isRTL ? 'إضافة جديد' : 'Add New'}</span>
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 px-4 py-3 text-sm flex items-center justify-between gap-4">
                <span>{error}</span>
                {error.includes('401') || error.includes('Unauthorized') || error.includes('المصادقة') ? (
                  <button
                    onClick={() => {
                      localStorage.removeItem('auth_token');
                      localStorage.removeItem('user');
                      window.location.reload();
                    }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors whitespace-nowrap"
                  >
                    {isRTL ? 'تسجيل الدخول مرة أخرى' : 'Login Again'}
                  </button>
                ) : null}
              </div>
            )}

            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
              {loading ? (
                <div className="flex items-center justify-center py-16 gap-3 text-gray-500">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm">{isRTL ? 'جاري تحميل مراكز التكلفة...' : 'Loading cost centers...'}</span>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                    <GitCompare className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
                    {isRTL ? 'لا توجد بيانات' : 'No data found'}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    {isRTL ? 'ابدأ بإضافة البيانات باستخدام زر "إضافة جديد"' : 'Start by adding data using the "Add New" button'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
                      <tr>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">#</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الكود' : 'Code'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الاسم' : 'Name'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الفرع' : 'Branch'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الحالة' : 'Status'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'ملاحظات' : 'Notes'}
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                          {isRTL ? 'الإجراءات' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                      {filtered.map((cc, idx) => (
                        <tr key={cc.costCenterId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">
                            {cc.costCenterCode}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-lg bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300">
                                <GitCompare className="w-4 h-4" />
                              </div>
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {cc.costCenterName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                            {getBranchName(cc.branchId)}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              cc.isActive 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' 
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                            }`}>
                              {cc.isActive ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'غير نشط' : 'Inactive')}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">
                            {cc.notes || '-'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingCostCenter(cc);
                                  setFormData({
                                    costCenterCode: cc.costCenterCode,
                                    costCenterName: cc.costCenterName,
                                    branchId: cc.branchId,
                                    isActive: cc.isActive,
                                    notes: cc.notes || '',
                                    parentId: cc.parentId || null,
                                  });
                                  setShowForm(true);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'تعديل' : 'Edit'}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(cc)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                title={isRTL ? 'حذف' : 'Delete'}
                                disabled={deleting === cc.costCenterId}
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
              )}
            </div>

            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-slate-400">
              <span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {filtered.length}</span>
              <span>{isRTL ? 'آخر تحديث: الآن' : 'Last updated: Now'}</span>
            </div>
          </div>
        </div>

        {/* Add/Edit Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
                <h3 className="text-2xl font-bold">
                  {editingCostCenter 
                    ? (isRTL ? 'تعديل' : 'Edit') + ' - ' + (isRTL ? 'إدارة مراكز التكلفة' : 'Cost Centers Management')
                    : (isRTL ? 'إضافة جديد' : 'Add New') + ' - ' + (isRTL ? 'إدارة مراكز التكلفة' : 'Cost Centers Management')
                  }
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* الكود - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'كود مركز التكلفة' : 'Cost Center Code'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.costCenterCode}
                    onChange={(e) => setFormData({ ...formData, costCenterCode: e.target.value })}
                    placeholder={isRTL ? 'مثال: 01' : 'Example: 01'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* الاسم - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم مركز التكلفة' : 'Cost Center Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.costCenterName}
                    onChange={(e) => setFormData({ ...formData, costCenterName: e.target.value })}
                    placeholder={isRTL ? 'مثال: تكلفة الرياض جاليري' : 'Example: Riyadh Gallery Cost'}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* الفرع - حقل مطلوب */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الفرع' : 'Branch'} <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.branchId}
                    onChange={(e) => setFormData({ ...formData, branchId: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    disabled={loadingBranches}
                  >
                    <option value={0}>{isRTL ? 'اختر الفرع' : 'Select Branch'}</option>
                    {branches.map((branch) => (
                      <option key={branch.branchId || branch.id} value={branch.branchId || branch.id}>
                        {branch.branchName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* الحالة */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'الحالة' : 'Status'}
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-slate-200">
                      {isRTL ? 'نشط' : 'Active'}
                    </span>
                  </label>
                </div>

                {/* الملاحظات */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'ملاحظات' : 'Notes'}
                  </label>
                  <textarea
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder={isRTL ? 'أدخل ملاحظات إضافية...' : 'Enter additional notes...'}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingCostCenter ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      resetForm();
                    }}
                    className="flex-1 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 px-6 py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors font-medium"
                    disabled={saving}
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        {costCenterToDelete && (
          <ConfirmDialog
            isOpen={!!costCenterToDelete}
            onClose={() => setCostCenterToDelete(null)}
            onConfirm={handleDeleteConfirm}
            title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
            message={
              isRTL
                ? `هل أنت متأكد من حذف مركز التكلفة "${costCenterToDelete.costCenterName}" (${costCenterToDelete.costCenterCode})؟`
                : `Are you sure you want to delete the cost center "${costCenterToDelete.costCenterName}" (${costCenterToDelete.costCenterCode})?`
            }
            confirmText={isRTL ? 'حذف' : 'Delete'}
            cancelText={isRTL ? 'إلغاء' : 'Cancel'}
            confirmButtonColor="red"
            isLoading={deleting === costCenterToDelete.costCenterId}
            isRTL={isRTL}
            icon={<Trash2 className="w-6 h-6" />}
          />
        )}
      </div>
    </div>
  );
}


