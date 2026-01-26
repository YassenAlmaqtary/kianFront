import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Package, Loader2, X, CheckCircle, XCircle } from 'lucide-react';
import { productGroupsApi, ProductGroup, CreateProductGroupData } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface ProductGroupsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function ProductGroupsManagement({ language, isDarkMode, onClose }: ProductGroupsManagementProps) {
  const [groups, setGroups] = useState<ProductGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ProductGroup | null>(null);
  const [groupToDelete, setGroupToDelete] = useState<ProductGroup | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateProductGroupData>({
    groupName: '',
    status: true,
    arrayShow: 0,
  });

  const isRTL = language === 'ar';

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
        const data = await productGroupsApi.getAll();
        setGroups(data);
      } catch (e: any) {
        console.error('Error loading product groups:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب مجموعات المنتجات من الخادم' : 'Failed to load product groups from server');
        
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

  const filtered = groups.filter((g) => {
    const term = searchTerm.toLowerCase();
    return g.groupName.toLowerCase().includes(term);
  });

  const resetForm = () => {
    setEditingGroup(null);
    setFormData({
      groupName: '',
      status: true,
      arrayShow: 0,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.groupName?.trim()) {
      toast.requiredFields();
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const cleanData: CreateProductGroupData = {
        groupName: formData.groupName.trim(),
        status: formData.status !== undefined ? formData.status : true,
        arrayShow: formData.arrayShow || 0,
      };

      console.log('📝 Submitting product group data:', cleanData);

      if (editingGroup) {
        if (editingGroup.groupId === undefined || editingGroup.groupId === null) {
          throw new Error(isRTL ? 'معرف المجموعة غير موجود' : 'Group ID not found');
        }
        
        console.log(`📝 Updating product group with ID: ${editingGroup.groupId}`);
        const updated = await productGroupsApi.update(editingGroup.groupId, cleanData);
        setGroups((prev) => prev.map(g => g.groupId === editingGroup.groupId ? updated : g));
        setShowForm(false);
        setEditingGroup(null);
        resetForm();
        toast.updateSuccess(isRTL ? 'مجموعة المنتجات' : 'Product Group');
      } else {
        const created = await productGroupsApi.create(cleanData);
        setGroups((prev) => [created, ...prev]);
        setShowForm(false);
        resetForm();
        toast.addSuccess(isRTL ? 'مجموعة المنتجات' : 'Product Group');
      }
    } catch (e: any) {
      console.error('Error saving product group:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حفظ مجموعة المنتجات' : 'Failed to save product group');
      
      if (errorMsg.includes('500') || errorMsg.includes('Internal Server Error')) {
        errorMsg = isRTL
          ? 'خطأ في الخادم (500). يرجى التحقق من البيانات والتأكد من أن جميع الحقول صحيحة.'
          : 'Server error (500). Please check the data and ensure all fields are correct.';
      }
      
      toast.saveError(errorMsg);
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (group: ProductGroup) => {
    setGroupToDelete(group);
    setError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!groupToDelete || (groupToDelete.groupId === undefined || groupToDelete.groupId === null)) {
      setError(isRTL ? 'معرف المجموعة غير موجود' : 'Group ID not found');
      setGroupToDelete(null);
      return;
    }

    const groupIdToDelete = groupToDelete.groupId;

    setDeleting(groupIdToDelete);
    setError(null);
    
    try {
      await productGroupsApi.delete(groupIdToDelete);
      setGroups((prev) => prev.filter(g => g.groupId !== groupIdToDelete));
      toast.deleteSuccess(isRTL ? 'مجموعة المنتجات' : 'Product Group');
      setGroupToDelete(null);
    } catch (e: any) {
      console.error('Error deleting product group:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف مجموعة المنتجات' : 'Failed to delete product group');
      
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        toast.authError();
        errorMsg = isRTL
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else {
        toast.deleteError(errorMsg);
      }
      
      setError(errorMsg);
      setTimeout(() => {
        setGroupToDelete(null);
      }, 2000);
    } finally {
      setDeleting(null);
    }
  };

  const handleDeleteCancel = () => {
    setGroupToDelete(null);
    setError(null);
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
        <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Package className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {isRTL ? 'إدارة مجموعات المنتجات' : 'Product Groups Management'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL ? 'إضافة وتعديل تصنيفات المنتجات' : 'Add and manage product categories'}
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
        <div className="flex-1 overflow-auto p-6">
          {/* Top Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              <span>{isRTL ? 'إضافة جديد' : 'Add New'}</span>
            </button>
            
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400`} />
              <input
                type="text"
                placeholder={isRTL ? 'بحث باسم المجموعة...' : 'Search by group name...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all`}
                dir={isRTL ? 'rtl' : 'ltr'}
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

        {/* Loading */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
            <span className="mr-3 text-gray-600 dark:text-gray-400">
              {isRTL ? 'جاري التحميل...' : 'Loading...'}
            </span>
          </div>
        ) : (
          /* Table */
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {isRTL ? 'المعرف' : 'ID'}
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {isRTL ? 'اسم المجموعة' : 'Group Name'}
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {isRTL ? 'ترتيب العرض' : 'Display Order'}
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {isRTL ? 'الحالة' : 'Status'}
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {isRTL ? 'الإجراءات' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        <Package className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                        <p>{isRTL ? 'لا توجد مجموعات منتجات' : 'No product groups found'}</p>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((group) => (
                      <tr
                        key={group.groupId}
                        className="hover:bg-rose-50/50 dark:hover:bg-slate-700/50 transition-colors"
                      >
                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400 font-mono">
                          #{group.groupId}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-lg">
                              <Package className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                            </div>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {group.groupName}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                          {group.arrayShow}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center">
                            {group.status ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-medium">
                                <CheckCircle className="w-4 h-4" />
                                {isRTL ? 'نشط' : 'Active'}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-sm font-medium">
                                <XCircle className="w-4 h-4" />
                                {isRTL ? 'غير نشط' : 'Inactive'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setEditingGroup(group);
                                setFormData({
                                  groupName: group.groupName,
                                  status: group.status,
                                  arrayShow: group.arrayShow,
                                });
                                setShowForm(true);
                              }}
                              className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                              title={isRTL ? 'تعديل' : 'Edit'}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(group)}
                              disabled={deleting === group.groupId}
                              className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                              title={isRTL ? 'حذف' : 'Delete'}
                            >
                              {deleting === group.groupId ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                  {editingGroup
                    ? (isRTL ? 'تعديل مجموعة المنتجات' : 'Edit Product Group')
                    : (isRTL ? 'إضافة مجموعة منتجات جديدة' : 'Add New Product Group')
                  }
                </h2>
                <button
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* اسم المجموعة */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {isRTL ? 'اسم المجموعة' : 'Group Name'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.groupName}
                  onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
                  placeholder={isRTL ? 'أدخل اسم المجموعة' : 'Enter group name'}
                  dir={isRTL ? 'rtl' : 'ltr'}
                  required
                />
              </div>

              {/* ترتيب العرض */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {isRTL ? 'ترتيب العرض' : 'Display Order'}
                </label>
                <input
                  type="number"
                  value={formData.arrayShow || 0}
                  onChange={(e) => setFormData({ ...formData, arrayShow: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
                  placeholder="0"
                  min="0"
                />
              </div>

              {/* الحالة */}
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.checked })}
                    className="w-5 h-5 text-rose-600 bg-gray-100 border-gray-300 rounded focus:ring-rose-500 dark:focus:ring-rose-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {isRTL ? 'نشط' : 'Active'}
                  </span>
                </label>
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-3 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl hover:from-rose-600 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{isRTL ? 'جاري الحفظ...' : 'Saving...'}</span>
                    </>
                  ) : (
                    <span>{isRTL ? 'حفظ' : 'Save'}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="px-6 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-slate-700 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
                >
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!groupToDelete}
        title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
        message={
          isRTL
            ? `هل أنت متأكد من حذف المجموعة "${groupToDelete?.groupName}"؟ لا يمكن التراجع عن هذا الإجراء.`
            : `Are you sure you want to delete the group "${groupToDelete?.groupName}"? This action cannot be undone.`
        }
        confirmText={isRTL ? 'حذف' : 'Delete'}
        cancelText={isRTL ? 'إلغاء' : 'Cancel'}
        onConfirm={handleDeleteConfirm}
        onClose={handleDeleteCancel}
        confirmButtonColor="red"
        isLoading={deleting !== null}
      />
    </div>
  );
}
