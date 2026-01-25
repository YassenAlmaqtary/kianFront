import React, { useEffect, useState, useMemo } from 'react';
import { Search, Trash2, GitCompare, Loader2, X, FileText, Save } from 'lucide-react';
import { costCentersApi, CostCenter, CreateCostCenterData, branchesApi, Branch } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface CostCentersManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

interface CostCenterWithChildren extends CostCenter {
  children?: CostCenterWithChildren[];
}

export function CostCentersManagement({ language, isDarkMode, onClose }: CostCentersManagementProps) {
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCostCenter, setSelectedCostCenter] = useState<CostCenter | null>(null);
  const [costCenterToDelete, setCostCenterToDelete] = useState<CostCenter | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [formData, setFormData] = useState<CreateCostCenterData>({
    costCenterCode: '',
    costCenterName: '',
    branchId: 0,
    isActive: true,
    notes: '',
    parentId: null,
  });

  const isRTL = language === 'ar';

  const getBranchName = (branchId: number): string => {
    const branch = branches.find(b => b.branchId === branchId || b.id === branchId);
    return branch ? branch.branchName : (isRTL ? 'غير محدد' : 'Not specified');
  };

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

  // بناء هيكل شجري من مراكز التكلفة
  const treeStructure = useMemo(() => {
    const buildTree = (items: CostCenter[], parentId: number | null = null): CostCenterWithChildren[] => {
      return items
        .filter(item => (item.parentId === null && parentId === null) || (item.parentId === parentId))
        .map(item => ({
          ...item,
          children: buildTree(items, item.costCenterId)
        }))
        .sort((a, b) => {
          // ترتيب حسب الكود
          return a.costCenterCode.localeCompare(b.costCenterCode);
        });
    };

    const filtered = searchTerm
      ? costCenters.filter((cc) => {
          const term = searchTerm.toLowerCase();
          return (
            cc.costCenterCode.toLowerCase().includes(term) ||
            cc.costCenterName.toLowerCase().includes(term) ||
            getBranchName(cc.branchId).toLowerCase().includes(term) ||
            (cc.notes || '').toLowerCase().includes(term)
          );
        })
      : costCenters;

    return buildTree(filtered);
  }, [costCenters, searchTerm, branches]);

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

  const getParentName = (parentId: number | null): string => {
    if (!parentId) return isRTL ? 'بدون رئيسي (مستوى أول)' : 'No Parent (Level One)';
    const parent = costCenters.find(cc => cc.costCenterId === parentId);
    return parent ? `${parent.costCenterCode} - ${parent.costCenterName}` : (isRTL ? 'غير محدد' : 'Not specified');
  };

  const getLevelText = (level: number): string => {
    if (!isRTL) {
      // English - convert number to ordinal text
      const levelNames = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
      if (level >= 1 && level <= 10) {
        return `Level ${levelNames[level]}`;
      }
      // For numbers > 10, use ordinal suffix
      const lastDigit = level % 10;
      const lastTwoDigits = level % 100;
      let suffix = 'th';
      if (lastTwoDigits < 10 || lastTwoDigits > 20) {
        if (lastDigit === 1) suffix = 'st';
        else if (lastDigit === 2) suffix = 'nd';
        else if (lastDigit === 3) suffix = 'rd';
      }
      return `Level ${level}${suffix}`;
    } else {
      // Arabic - convert number to Arabic ordinal text
      const levelNames = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
      if (level >= 1 && level <= 10) {
        return `المستوى ${levelNames[level]}`;
      }
      // For numbers > 10, convert to Arabic text
      return `المستوى ${convertNumberToArabicOrdinal(level)}`;
    }
  };

  // دالة لتحويل الأرقام إلى ترتيبية عربية
  const convertNumberToArabicOrdinal = (num: number): string => {
    if (num <= 0) return 'صفر';
    
    const ones = ['', 'أول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس', 'سابع', 'ثامن', 'تاسع', 'عاشر'];
    const tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
    const hundreds = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];
    
    if (num <= 10) {
      return ones[num];
    }
    
    if (num < 20) {
      if (num === 11) return 'حادي عشر';
      if (num === 12) return 'ثاني عشر';
      return ones[num % 10] + ' عشر';
    }
    
    if (num < 100) {
      const onesDigit = num % 10;
      const tensDigit = Math.floor(num / 10);
      if (onesDigit === 0) {
        return tens[tensDigit];
      }
      return ones[onesDigit] + ' و' + tens[tensDigit];
    }
    
    if (num < 1000) {
      const hundredsDigit = Math.floor(num / 100);
      const remainder = num % 100;
      if (remainder === 0) {
        return hundreds[hundredsDigit];
      }
      return hundreds[hundredsDigit] + ' و' + convertNumberToArabicOrdinal(remainder);
    }
    
    // للأرقام الكبيرة، نستخدم التنسيق البسيط
    return `ال${num}`;
  };

  const resetForm = () => {
    setSelectedCostCenter(null);
    setFormData({
      costCenterCode: '',
      costCenterName: '',
      branchId: 0,
      isActive: true,
      notes: '',
      parentId: null,
    });
  };

  const handleSelectCostCenter = (costCenter: CostCenter) => {
    setSelectedCostCenter(costCenter);
    setFormData({
      costCenterCode: costCenter.costCenterCode,
      costCenterName: costCenter.costCenterName,
      branchId: costCenter.branchId,
      isActive: costCenter.isActive,
      notes: costCenter.notes || '',
      parentId: costCenter.parentId || null,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.costCenterCode?.trim() || !formData.costCenterName?.trim() || formData.branchId === 0) {
      toast.requiredFields();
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

      if (selectedCostCenter) {
        if (selectedCostCenter.costCenterId === undefined || selectedCostCenter.costCenterId === null) {
          throw new Error(isRTL ? 'معرف مركز التكلفة غير موجود' : 'Cost center ID not found');
        }

        console.log(`📝 Updating cost center with ID: ${selectedCostCenter.costCenterId}`);
        const updated = await costCentersApi.update(selectedCostCenter.costCenterId, cleanData);
        setCostCenters((prev) => prev.map(cc => cc.costCenterId === selectedCostCenter.costCenterId ? updated : cc));
        setSelectedCostCenter(updated);
        setFormData({
          costCenterCode: updated.costCenterCode,
          costCenterName: updated.costCenterName,
          branchId: updated.branchId,
          isActive: updated.isActive,
          notes: updated.notes || '',
          parentId: updated.parentId || null,
        });
        // إظهار تنبيه نجاح التحديث
        toast.updateSuccess(isRTL ? 'مركز التكلفة' : 'Cost Center');
      } else {
        const created = await costCentersApi.create(cleanData);
        setCostCenters((prev) => [created, ...prev]);
        setSelectedCostCenter(created);
        setFormData({
          costCenterCode: created.costCenterCode,
          costCenterName: created.costCenterName,
          branchId: created.branchId,
          isActive: created.isActive,
          notes: created.notes || '',
          parentId: created.parentId || null,
        });
        // إظهار تنبيه نجاح الإضافة
        toast.addSuccess(isRTL ? 'مركز التكلفة' : 'Cost Center');
      }
      setError(null);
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
      // إظهار تنبيه نجاح الحذف
      toast.deleteSuccess(isRTL ? 'مركز التكلفة' : 'Cost Center');
    } catch (e: any) {
      console.error('Error deleting cost center:', e);
      let errorMsg = e?.message || (isRTL ? 'فشل في حذف مركز التكلفة' : 'Failed to delete cost center');

      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        toast.authError();
        errorMsg = isRTL
          ? 'خطأ في المصادقة. يرجى تسجيل الدخول مرة أخرى.'
          : 'Authentication error. Please login again.';
      } else if (errorMsg.includes('404') || errorMsg.includes('not found')) {
        errorMsg = isRTL
          ? 'مركز التكلفة غير موجود في الخادم. لم يتم الحذف.'
          : 'Cost center not found on server. Deletion failed.';
        toast.deleteError(errorMsg);
      } else {
        toast.deleteError(errorMsg);
      }

      setError(errorMsg);
      setTimeout(() => {
        setCostCenterToDelete(null);
      }, 2000);
    } finally {
      setDeleting(null);
    }
  };

  // مكون لعرض عنصر الشجرة
  const renderTreeItem = (item: CostCenterWithChildren, level: number = 0, index: number = 0) => {
    const isSelected = selectedCostCenter?.costCenterId === item.costCenterId;
    const indent = level * 20;

    return (
      <React.Fragment key={item.costCenterId}>
        <tr
          className={`hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
          onClick={() => handleSelectCostCenter(item)}
        >
          <td className="px-4 py-3 text-sm text-gray-500 dark:text-slate-400" style={{ paddingRight: `${indent + 16}px` }}>
            {index + 1}
          </td>
          <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">
            {item.costCenterCode}
          </td>
          <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">
            {item.costCenterName}
          </td>
          <td className="px-4 py-3 text-sm text-gray-700 dark:text-slate-200">
            {getBranchName(item.branchId)}
          </td>
          <td className="px-4 py-3 text-sm text-gray-700 dark:text-slate-200">
            {item.level || level + 1}
          </td>
          <td className="px-4 py-3 text-sm">
            <input
              type="checkbox"
              checked={item.isActive}
              readOnly
              className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
            />
          </td>
          <td className="px-4 py-3 text-sm text-gray-600 dark:text-slate-400">
            {item.parentId ? getParentName(item.parentId) : (isRTL ? 'بدون رئيسي' : 'No Parent')}
          </td>
          <td className="px-4 py-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteClick(item);
              }}
              className="p-1.5 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded transition-colors"
              title={isRTL ? 'حذف' : 'Delete'}
              disabled={deleting === item.costCenterId}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </td>
        </tr>
        {item.children && item.children.map((child, childIndex) => renderTreeItem(child, level + 1, index + childIndex + 1))}
      </React.Fragment>
    );
  };

  // تسطيح الشجرة للعرض
  const flattenTree = (items: CostCenterWithChildren[], level: number = 0): Array<{ item: CostCenterWithChildren; level: number; index: number }> => {
    let result: Array<{ item: CostCenterWithChildren; level: number; index: number }> = [];
    let globalIndex = 0;

    const traverse = (nodes: CostCenterWithChildren[], currentLevel: number) => {
      nodes.forEach((node) => {
        result.push({ item: node, level: currentLevel, index: globalIndex++ });
        if (node.children && node.children.length > 0) {
          traverse(node.children, currentLevel + 1);
        }
      });
    };

    traverse(items, level);
    return result;
  };

  const flattenedItems = flattenTree(treeStructure);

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
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-[95vw] h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white bg-opacity-20 rounded-lg">
              <GitCompare className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">
                {isRTL ? 'مراكز التكلفة هيكل شجري' : 'Cost Centers - Tree Structure'}
              </h2>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Split View Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Form */}
          <div className="w-1/2 border-r border-gray-200 dark:border-slate-700 flex flex-col bg-gray-50 dark:bg-slate-800">
            <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <div className="text-sm font-semibold text-gray-700 dark:text-slate-300">
                {isRTL ? 'بيانات مركز التكلفة' : 'Cost Center Data'}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {error && (
                <div className="mb-4 rounded-lg border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 px-4 py-3 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* الكود */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'كود المركز' : 'Center Code'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.costCenterCode}
                    onChange={(e) => setFormData({ ...formData, costCenterCode: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* الاسم */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'اسم المركز' : 'Center Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.costCenterName}
                    onChange={(e) => setFormData({ ...formData, costCenterName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* الفرع */}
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
                        {branch.branchName || branch.branchCode}
                      </option>
                    ))}
                  </select>
                </div>

                {/* المركز الرئيسي */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'المركز الرئيسي' : 'Main Center'}
                  </label>
                  <select
                    value={formData.parentId || ''}
                    onChange={(e) => setFormData({ ...formData, parentId: e.target.value ? Number(e.target.value) : null })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">{isRTL ? 'بدون رئيسي (مستوى أول)' : 'No Parent (Level One)'}</option>
                    {costCenters
                      .filter(cc => !selectedCostCenter || cc.costCenterId !== selectedCostCenter.costCenterId)
                      .map((cc) => (
                        <option key={cc.costCenterId} value={cc.costCenterId}>
                          {cc.costCenterCode} - {cc.costCenterName}
                        </option>
                      ))}
                  </select>
                </div>

                {/* المستوى */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                    {isRTL ? 'المستوى' : 'Level'}
                  </label>
                  <input
                    type="text"
                    value={getLevelText(selectedCostCenter?.level || (formData.parentId ? 2 : 1))}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed"
                  />
                </div>

                {/* حالة التفعيل */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-slate-200">
                      {isRTL ? 'مفعل' : 'Active'}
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
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors font-medium"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{isRTL ? 'جديد' : 'New'}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>{isRTL ? 'حفظ' : 'Save'}</span>
                  </button>
                  {onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium"
                    >
                      {isRTL ? 'إغلاق' : 'Close'}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Right Panel - Tree List */}
          <div className="w-1/2 border-l border-gray-200 dark:border-slate-700 flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800">
              <div className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">
                {isRTL ? 'قائمة مراكز التكلفة' : 'List of Cost Centers'}
              </div>
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500 w-4 h-4" />
                <input
                  type="text"
                  placeholder={isRTL ? 'بحث...' : 'Search...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 text-sm border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-16 gap-3 text-gray-500">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm">{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                </div>
              ) : flattenedItems.length === 0 ? (
                <div className="text-center py-16">
                  <GitCompare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    {isRTL ? 'لا توجد بيانات' : 'No data found'}
                  </p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">#</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                        {isRTL ? 'كود المركز' : 'Code'}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                        {isRTL ? 'اسم المركز' : 'Name'}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                        {isRTL ? 'الفرع' : 'Branch'}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                        {isRTL ? 'المستوى' : 'Level'}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                        {isRTL ? 'مفعل' : 'Active'}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                        {isRTL ? 'المركز الرئيسي' : 'Parent'}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                        {isRTL ? 'حذف' : 'Delete'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {flattenedItems.map(({ item, level, index }) => {
                      const isSelected = selectedCostCenter?.costCenterId === item.costCenterId;
                      const indent = level * 20;

                      return (
                        <tr
                          key={item.costCenterId}
                          className={`hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                          onClick={() => handleSelectCostCenter(item)}
                        >
                          <td className="px-4 py-3 text-gray-500 dark:text-slate-400" style={{ paddingRight: `${indent + 16}px` }}>
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                            {item.costCenterCode}
                          </td>
                          <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                            {item.costCenterName}
                          </td>
                          <td className="px-4 py-3 text-gray-700 dark:text-slate-200">
                            {getBranchName(item.branchId)}
                          </td>
                          <td className="px-4 py-3 text-gray-700 dark:text-slate-200">
                            {getLevelText(item.level || level + 1)}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={item.isActive}
                              readOnly
                              className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                            />
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-slate-400 text-xs">
                            {item.parentId ? getParentName(item.parentId) : (isRTL ? 'بدون رئيسي' : 'No Parent')}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteClick(item);
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded transition-colors"
                              title={isRTL ? 'حذف' : 'Delete'}
                              disabled={deleting === item.costCenterId}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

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


