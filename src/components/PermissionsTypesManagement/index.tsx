import React, { useState, useCallback, useEffect } from 'react';
import { X, Key, Plus, Save, Trash2 } from 'lucide-react';
import { permissionsApi } from '../../lib/api';
import { ConfirmDialog } from '../ConfirmDialog';
import { toast } from '../Toast';

interface PermissionType {
  id: string;
  key: string;
  descriptionAr: string;
  descriptionEn: string;
}

/** تحويل استجابة API إلى نموذج الواجهة */
function apiToPermission(api: { permissionId: number; permissionKey: string; description: string }): PermissionType {
  return {
    id: String(api.permissionId),
    key: api.permissionKey,
    descriptionAr: api.description,
    descriptionEn: api.description,
  };
}

interface PermissionsTypesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

export function PermissionsTypesManagement({ language, isDarkMode, onClose }: PermissionsTypesManagementProps) {
  const isRTL = language === 'ar';
  const [permissionTypes, setPermissionTypes] = useState<PermissionType[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [formData, setFormData] = useState({ key: '', descriptionAr: '', descriptionEn: '' });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState<PermissionType | null>(null);
  const [deleting, setDeleting] = useState(false);

  const selectedItem = permissionTypes.find((p) => p.id === selectedId);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setApiError(null);
    permissionsApi
      .getAll()
      .then((data) => {
        if (cancelled) return;
        const list = data.map(apiToPermission);
        setPermissionTypes(list);
        if (list.length > 0 && !selectedId) setSelectedId(list[0].id);
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'فشل تحميل الصلاحيات';
        setApiError(msg);
        toast.loadError(msg);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (permissionTypes.length > 0 && !selectedId) setSelectedId(permissionTypes[0].id);
  }, [permissionTypes.length]);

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

  const loadList = useCallback(async (): Promise<PermissionType[]> => {
    const data = await permissionsApi.getAll();
    const list = data.map(apiToPermission);
    setPermissionTypes(list);
    setApiError(null);
    return list;
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.key.trim() || !formData.descriptionAr.trim()) return;
    setSaving(true);
    setApiError(null);
    try {
      const key = formData.key.trim().toUpperCase();
      const description = formData.descriptionAr.trim();
      if (selectedId && /^\d+$/.test(selectedId)) {
        await permissionsApi.update({ permissionId: Number(selectedId), permissionKey: key, description });
        await loadList();
        setSelectedId(selectedId);
        toast.updateSuccess(isRTL ? 'نوع الصلاحية' : 'Permission type');
      } else {
        const created = await permissionsApi.create({ permissionKey: key, description });
        await loadList();
        setSelectedId(String(created.permissionId));
        toast.addSuccess(isRTL ? 'نوع الصلاحية' : 'Permission type');
      }
      setApiError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل الحفظ' : 'Save failed');
      setApiError(msg);
      toast.saveError(msg);
    } finally {
      setSaving(false);
    }
  }, [selectedId, formData, isRTL, loadList]);

  const handleDeleteClick = useCallback(() => {
    if (selectedItem) setPermissionToDelete(selectedItem);
  }, [selectedItem]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!permissionToDelete) return;
    const idNum = Number(permissionToDelete.id);
    if (!Number.isInteger(idNum)) return;
    setDeleting(true);
    setApiError(null);
    try {
      await permissionsApi.delete(idNum);
      const list = await loadList();
      const remaining = list.filter((p) => p.id !== permissionToDelete.id);
      const next = remaining[0];
      setSelectedId(next?.id ?? '');
      setFormData(next ? { key: next.key, descriptionAr: next.descriptionAr, descriptionEn: next.descriptionEn } : { key: '', descriptionAr: '', descriptionEn: '' });
      toast.deleteSuccess(isRTL ? 'نوع الصلاحية' : 'Permission type');
      setPermissionToDelete(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل الحذف' : 'Delete failed');
      setApiError(msg);
      toast.deleteError(msg);
    } finally {
      setDeleting(false);
    }
  }, [permissionToDelete, isRTL, loadList]);

  const bgClass = isDarkMode ? 'bg-slate-900' : 'bg-white';
  const inputClass = `w-full px-4 py-2.5 rounded-xl border-2 outline-none transition-all ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-200 placeholder-slate-500' : 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'} focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20`;

  return (
    <>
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
          {loading && (
            <div className={`text-center py-8 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              {isRTL ? 'جاري تحميل الصلاحيات...' : 'Loading permissions...'}
            </div>
          )}
          {apiError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 px-4 py-3 text-red-700 dark:text-red-300 text-sm">
              {apiError}
            </div>
          )}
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
                  onClick={handleDeleteClick}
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
            {isRTL ? 'متصل بـ API الصلاحيات (GET/POST/PUT/DELETE)' : 'Connected to Permissions API (GET/POST/PUT/DELETE)'}
          </p>
        </div>
      </div>
    </div>

    <ConfirmDialog
      isOpen={!!permissionToDelete}
      onClose={() => setPermissionToDelete(null)}
      onConfirm={handleDeleteConfirm}
      title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
      message={
        permissionToDelete
          ? isRTL
            ? `هل أنت متأكد من حذف نوع الصلاحية "${permissionToDelete.descriptionAr}" (${permissionToDelete.key})؟`
            : `Are you sure you want to delete the permission type "${permissionToDelete.descriptionEn}" (${permissionToDelete.key})?`
          : ''
      }
      confirmText={isRTL ? 'حذف' : 'Delete'}
      cancelText={isRTL ? 'إلغاء' : 'Cancel'}
      confirmButtonColor="red"
      isLoading={deleting}
      isRTL={isRTL}
      icon={<Trash2 className="w-6 h-6" />}
    />
    </>
  );
}
