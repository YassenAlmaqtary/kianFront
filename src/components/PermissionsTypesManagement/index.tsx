import React, { useState, useCallback } from 'react';
import { X, Key, Plus, Save, Trash2 } from 'lucide-react';

interface PermissionType {
  id: string;
  key: string;
  descriptionAr: string;
  descriptionEn: string;
}

// أنواع الصلاحيات من النظام الديسك توب القديم
const INITIAL_PERMISSION_TYPES: PermissionType[] = [
  { id: '1', key: 'VIEW', descriptionAr: 'عرض البيانات', descriptionEn: 'View Data' },
  { id: '2', key: 'ADD', descriptionAr: 'إضافة بيانات جديدة', descriptionEn: 'Add New Data' },
  { id: '3', key: 'EDIT', descriptionAr: 'تعديل البيانات', descriptionEn: 'Edit Data' },
  { id: '4', key: 'DELETE', descriptionAr: 'حذف البيانات', descriptionEn: 'Delete Data' },
  { id: '5', key: 'PRINT', descriptionAr: 'طباعة التقارير', descriptionEn: 'Print Reports' },
  { id: '6', key: 'EXPORT', descriptionAr: 'تصدير البيانات', descriptionEn: 'Export Data' },
  { id: '7', key: 'IMPORT', descriptionAr: 'استيراد البيانات', descriptionEn: 'Import Data' },
  { id: '8', key: 'APPROVE', descriptionAr: 'اعتماد العمليات', descriptionEn: 'Approve Operations' },
];

interface PermissionsTypesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

export function PermissionsTypesManagement({ language, isDarkMode, onClose }: PermissionsTypesManagementProps) {
  const isRTL = language === 'ar';
  const [permissionTypes, setPermissionTypes] = useState<PermissionType[]>(INITIAL_PERMISSION_TYPES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_PERMISSION_TYPES[0]?.id ?? '');
  const [formData, setFormData] = useState({ key: '', descriptionAr: '', descriptionEn: '' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const selectedItem = permissionTypes.find((p) => p.id === selectedId);

  React.useEffect(() => {
    if (selectedItem) {
      setFormData({
        key: selectedItem.key,
        descriptionAr: selectedItem.descriptionAr,
        descriptionEn: selectedItem.descriptionEn,
      });
    } else {
      setFormData({ key: '', descriptionAr: '', descriptionEn: '' });
    }
  }, [selectedItem]);

  const handleNew = useCallback(() => {
    setSelectedId('');
    setFormData({ key: '', descriptionAr: '', descriptionEn: '' });
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.key.trim() || !formData.descriptionAr.trim()) return;
    setSaving(true);
    try {
      // TODO: استبدال هذا باستدعاء API عند تجهيزه
      await new Promise((r) => setTimeout(r, 500));
      if (selectedId) {
        setPermissionTypes((prev) =>
          prev.map((p) =>
            p.id === selectedId
              ? {
                  ...p,
                  key: formData.key.trim().toUpperCase(),
                  descriptionAr: formData.descriptionAr.trim(),
                  descriptionEn: formData.descriptionEn.trim() || formData.descriptionAr.trim(),
                }
              : p
          )
        );
      } else {
        const newItem: PermissionType = {
          id: `perm-${Date.now()}`,
          key: formData.key.trim().toUpperCase(),
          descriptionAr: formData.descriptionAr.trim(),
          descriptionEn: formData.descriptionEn.trim() || formData.descriptionAr.trim(),
        };
        setPermissionTypes((prev) => [...prev, newItem]);
        setSelectedId(newItem.id);
      }
    } finally {
      setSaving(false);
    }
  }, [selectedId, formData]);

  const handleDelete = useCallback(async () => {
    if (!selectedId) return;
    if (!window.confirm(isRTL ? 'هل أنت متأكد من حذف هذا النوع؟' : 'Are you sure you want to delete this type?'))
      return;
    setDeleting(true);
    try {
      // TODO: استبدال هذا باستدعاء API عند تجهيزه
      await new Promise((r) => setTimeout(r, 400));
      setPermissionTypes((prev) => prev.filter((p) => p.id !== selectedId));
      const remaining = permissionTypes.filter((p) => p.id !== selectedId);
      setSelectedId(remaining[0]?.id ?? '');
      setFormData(remaining[0] ? { key: remaining[0].key, descriptionAr: remaining[0].descriptionAr, descriptionEn: remaining[0].descriptionEn } : { key: '', descriptionAr: '', descriptionEn: '' });
    } finally {
      setDeleting(false);
    }
  }, [selectedId, permissionTypes, isRTL]);

  const bgClass = isDarkMode ? 'bg-slate-900' : 'bg-white';
  const inputClass = `w-full px-4 py-2.5 rounded-xl border-2 outline-none transition-all ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-200 placeholder-slate-500' : 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'} focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20`;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div
        className={`w-full max-w-2xl max-h-[90vh] ${bgClass} rounded-2xl shadow-2xl overflow-hidden flex flex-col border-2 ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - العربية: يمين←يسار | English: left→right */}
        <div className={`flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-amber-500/10 to-orange-500/10 dark:from-amber-900/30 dark:to-orange-900/30 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl shadow-lg">
              <Key className="w-6 h-6 text-white" />
            </div>
            <h2 className={`text-xl font-black text-slate-900 dark:text-white ${isRTL ? 'text-end' : 'text-start'}`}>
              {isRTL ? 'إدارة أنواع الصلاحيات' : 'Manage Permission Types'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Form */}
          <div className={`rounded-xl border-2 p-5 ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
            {/* العربية: يمين←يسار (المفتاح يمين، الوصف يسار) | English: left→right (Key left, Description right) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className={isRTL ? 'md:order-1' : ''}>
                <label className={`block text-sm font-bold mb-2 ${isRTL ? 'text-end' : 'text-start'} ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  {isRTL ? 'المفتاح:' : 'Key:'}
                </label>
                <input
                  type="text"
                  value={formData.key}
                  onChange={(e) => setFormData((p) => ({ ...p, key: e.target.value }))}
                  placeholder={isRTL ? 'مثال: VIEW' : 'e.g. VIEW'}
                  className={inputClass}
                  dir="ltr"
                />
              </div>
              <div className={isRTL ? 'md:order-2' : ''}>
                <label className={`block text-sm font-bold mb-2 ${isRTL ? 'text-end' : 'text-start'} ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  {isRTL ? 'الوصف:' : 'Description:'}
                </label>
                <input
                  type="text"
                  value={formData.descriptionAr}
                  onChange={(e) => setFormData((p) => ({ ...p, descriptionAr: e.target.value }))}
                  placeholder={isRTL ? 'مثال: عرض البيانات' : 'e.g. View Data'}
                  className={inputClass}
                  dir={isRTL ? 'rtl' : 'ltr'}
                />
              </div>
            </div>
            {/* ترتيب الأزرار: جديد ← حفظ ← حذف (من اليمين في العربية، من اليسار في الإنجليزية) */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleNew}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                {isRTL ? 'جديد' : 'New'}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !formData.key.trim() || !formData.descriptionAr.trim()}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 transition-all"
              >
                <Save className="w-5 h-5" />
                {saving ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : (isRTL ? 'حفظ' : 'Save')}
              </button>
              {selectedId && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center gap-2 px-4 py-2.5 border-2 border-red-400 text-red-600 dark:text-red-400 rounded-xl font-bold hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                  {isRTL ? 'حذف' : 'Delete'}
                </button>
              )}
            </div>
          </div>

          {/* Table */}
          <div className={`rounded-xl border-2 overflow-hidden ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
            <table className="w-full">
              <thead>
                <tr className={isDarkMode ? 'bg-slate-700/50' : 'bg-slate-100'}>
                  {/* العربية: المفتاح يمين (أول عمود) | English: Key left (first column) */}
                  <th className={`py-3 px-4 font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'} ${isRTL ? 'text-end' : 'text-start'}`}>
                    {isRTL ? 'المفتاح' : 'Key'}
                  </th>
                  <th className={`py-3 px-4 font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'} ${isRTL ? 'text-end' : 'text-start'}`}>
                    {isRTL ? 'الوصف' : 'Description'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {permissionTypes.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`cursor-pointer border-b border-slate-200 dark:border-slate-700 last:border-0 transition-colors ${
                      selectedId === item.id
                        ? isDarkMode
                          ? 'bg-amber-500/20 ring-2 ring-inset ring-amber-500/50'
                          : 'bg-amber-50 ring-2 ring-inset ring-amber-500/50'
                        : isDarkMode
                          ? 'hover:bg-slate-800/50'
                          : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className={`py-3 px-4 font-mono text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'} ${isRTL ? 'text-end' : 'text-start'}`} dir="ltr">
                      {item.key}
                    </td>
                    <td className={`py-3 px-4 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'} ${isRTL ? 'text-end' : 'text-start'}`} dir={isRTL ? 'rtl' : 'ltr'}>
                      {isRTL ? item.descriptionAr : item.descriptionEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={`text-xs ${isRTL ? 'text-end' : 'text-start'} ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>
            {isRTL ? 'سيتم ربط الحفظ والحذف بـ API لاحقاً' : 'Save and Delete will be connected to API later'}
          </p>
        </div>
      </div>
    </div>
  );
}
