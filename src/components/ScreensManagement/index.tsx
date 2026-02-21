import React, { useState, useCallback, useEffect } from 'react';
import { X, Monitor, Plus, Save, Trash2, ChevronDown, ChevronRight, FolderTree } from 'lucide-react';
import { modulesApi } from '../../lib/api';
import type { ApiModule } from '../../lib/api';
import { ConfirmDialog } from '../ConfirmDialog';
import { toast } from '../Toast';

interface ScreenItem {
  id: string;
  key: string;
  nameAr: string;
  nameEn: string;
  parentId: string | null;
  sortOrder?: number;
  children?: ScreenItem[];
}

function apiToScreenItem(api: ApiModule): ScreenItem {
  return {
    id: String(api.moduleId),
    key: api.moduleKey,
    nameAr: api.moduleName,
    nameEn: api.moduleName,
    parentId: api.parentModuleId != null && api.parentModuleId !== 0 ? String(api.parentModuleId) : null,
    sortOrder: api.sortOrder,
  };
}

function buildTree(items: ScreenItem[]): ScreenItem[] {
  const map = new Map<string, ScreenItem & { children?: ScreenItem[] }>();
  items.forEach((item) => map.set(item.id, { ...item, children: [] }));
  const roots: ScreenItem[] = [];
  items.forEach((item) => {
    const node = map.get(item.id)!;
    if (!item.parentId) {
      roots.push(node);
    } else {
      const parent = map.get(item.parentId);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }
  });
  return roots;
}

interface ScreensManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

export function ScreensManagement({ language, isDarkMode, onClose }: ScreensManagementProps) {
  const isRTL = language === 'ar';
  const [screens, setScreens] = useState<ScreenItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [formData, setFormData] = useState({ parentId: '', nameAr: '', nameEn: '', key: '' });
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [moduleToDelete, setModuleToDelete] = useState<ScreenItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const tree = buildTree(screens);
  const selectedItem = screens.find((s) => s.id === selectedId);
  const rootScreens = screens.filter((s) => !s.parentId);

  const loadList = useCallback(async (): Promise<ScreenItem[]> => {
    const data = await modulesApi.getAll();
    const list = data.map(apiToScreenItem);
    setScreens(list);
    setApiError(null);
    return list;
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setApiError(null);
    modulesApi
      .getAll()
      .then((data) => {
        if (cancelled) return;
        const list = data.map(apiToScreenItem);
        setScreens(list);
        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
          setExpandedIds((prev) => {
            const next = new Set(prev);
            list.filter((s) => s.parentId).forEach((s) => next.add(s.parentId!));
            return next;
          });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : (isRTL ? 'فشل تحميل الوحدات' : 'Failed to load modules');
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

  React.useEffect(() => {
    if (selectedItem) {
      setFormData({
        parentId: selectedItem.parentId ?? '',
        nameAr: selectedItem.nameAr,
        nameEn: selectedItem.nameEn,
        key: selectedItem.key,
      });
    } else {
      setFormData({ parentId: '', nameAr: '', nameEn: '', key: '' });
    }
  }, [selectedItem]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleNew = useCallback(() => {
    setSelectedId('');
    setFormData({ parentId: '', nameAr: '', nameEn: '', key: '' });
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.key.trim() || !formData.nameAr.trim()) return;
    setSaving(true);
    setApiError(null);
    try {
      const parentModuleId = formData.parentId ? Number(formData.parentId) : 0;
      const sortOrder = selectedItem?.sortOrder ?? 0;
      if (selectedId && /^\d+$/.test(selectedId)) {
        await modulesApi.update(Number(selectedId), {
          moduleName: formData.nameAr.trim(),
          parentModuleId,
          sortOrder,
        });
        const list = await loadList();
        setSelectedId(selectedId);
        const updated = list.find((s) => s.id === selectedId);
        if (updated) setFormData({ parentId: updated.parentId ?? '', nameAr: updated.nameAr, nameEn: updated.nameEn, key: updated.key });
      } else {
        const created = await modulesApi.create({
          moduleName: formData.nameAr.trim(),
          moduleKey: formData.key.trim().toUpperCase(),
          parentModuleId,
          sortOrder,
        });
        await loadList();
        setSelectedId(String(created.moduleId));
      }
      const entityName = isRTL ? 'الوحدة' : 'Unit';
      if (selectedId && /^\d+$/.test(selectedId)) toast.updateSuccess(entityName);
      else toast.addSuccess(entityName);
      setApiError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل الحفظ' : 'Save failed');
      setApiError(msg);
      toast.saveError(msg);
    } finally {
      setSaving(false);
    }
  }, [selectedId, selectedItem?.sortOrder, formData, isRTL, loadList]);

  const handleDeleteClick = useCallback(() => {
    if (!selectedItem || !/^\d+$/.test(selectedItem.id)) return;
    const hasChildren = screens.some((s) => s.parentId === selectedItem.id);
    if (hasChildren) {
      toast.warning(
        isRTL ? 'لا يمكن حذف وحدة لها وحدات فرعية' : 'Cannot delete a unit that has sub-units',
        isRTL ? 'أزل أو انقل الوحدات الفرعية أولاً.' : 'Remove or move sub-units first.'
      );
      return;
    }
    setModuleToDelete(selectedItem);
  }, [selectedItem, screens, isRTL]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!moduleToDelete) return;
    setDeleting(true);
    setApiError(null);
    try {
      await modulesApi.delete(Number(moduleToDelete.id));
      const list = await loadList();
      const remaining = list.filter((s) => s.id !== moduleToDelete.id);
      setSelectedId(remaining[0]?.id ?? '');
      if (remaining[0]) {
        setFormData({
          parentId: remaining[0].parentId ?? '',
          nameAr: remaining[0].nameAr,
          nameEn: remaining[0].nameEn,
          key: remaining[0].key,
        });
      } else {
        setFormData({ parentId: '', nameAr: '', nameEn: '', key: '' });
      }
      toast.deleteSuccess(isRTL ? 'الوحدة' : 'Unit');
      setModuleToDelete(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل الحذف' : 'Delete failed');
      setApiError(msg);
      toast.deleteError(msg);
    } finally {
      setDeleting(false);
    }
  }, [moduleToDelete, isRTL, loadList]);

  const renderTreeItem = (item: ScreenItem, level: number) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedIds.has(item.id);
    const isSelected = selectedId === item.id;

    return (
      <div key={item.id}>
        <div
          onClick={() => setSelectedId(item.id)}
          style={{ paddingRight: isRTL ? undefined : `${level * 16 + 8}px`, paddingLeft: isRTL ? `${level * 16 + 8}px` : undefined }}
          className={`flex items-center gap-2 py-2 px-2 rounded-lg cursor-pointer transition-colors ${
            isSelected
              ? 'bg-fuchsia-500/20 ring-2 ring-inset ring-fuchsia-500/50'
              : isDarkMode
                ? 'hover:bg-slate-700/50'
                : 'hover:bg-slate-100'
          }`}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(item.id);
              }}
              className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-600"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              )}
            </button>
          ) : (
            <span className="w-5" />
          )}
          <span className={`font-medium ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
            {isRTL ? item.nameAr : item.nameEn}
          </span>
        </div>
        {hasChildren && isExpanded &&
          item.children!.map((child) => renderTreeItem(child, level + 1))}
      </div>
    );
  };

  const bgClass = isDarkMode ? 'bg-slate-900' : 'bg-white';
  const inputClass = `w-full px-4 py-2.5 rounded-xl border-2 outline-none transition-all ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-200 placeholder-slate-500' : 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'} focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20`;

  return (
    <>
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div
        className={`w-full max-w-4xl max-h-[90vh] ${bgClass} rounded-2xl shadow-2xl overflow-hidden flex flex-col border-2 ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-fuchsia-500/10 to-pink-500/10 dark:from-fuchsia-900/30 dark:to-pink-900/30 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className="p-2.5 bg-gradient-to-br from-fuchsia-500 to-pink-500 rounded-xl shadow-lg">
              <Monitor className="w-6 h-6 text-white" />
            </div>
            <h2 className={`text-xl font-black text-slate-900 dark:text-white ${isRTL ? 'text-end' : 'text-start'}`}>
              {isRTL ? 'إدارة الشاشات' : 'Screens Management'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Tree - right in RTL */}
          <div className={`w-64 shrink-0 border-l ${isRTL ? 'border-r border-l-0' : 'border-l'} border-slate-200 dark:border-slate-700 flex flex-col ${isDarkMode ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
            <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
              <FolderTree className="w-5 h-5" />
              <span className="font-bold">{isRTL ? 'الشجرة' : 'Tree'}</span>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {loading && (
                <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {isRTL ? 'جاري التحميل...' : 'Loading...'}
                </p>
              )}
              {!loading && tree.map((item) => renderTreeItem(item, 0))}
            </div>
          </div>

          {/* Form */}
          <div className="flex-1 overflow-auto p-6">
            {apiError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 px-4 py-3 text-red-700 dark:text-red-300 text-sm mb-4">
                {apiError}
              </div>
            )}
            <div className={`rounded-xl border-2 p-5 mb-6 ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <div className="space-y-4 mb-4">
                <div>
                  <label className={`block text-sm font-bold mb-2 ${isRTL ? 'text-end' : 'text-start'} ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {isRTL ? 'الوحدة الأب:' : 'Parent Unit:'}
                  </label>
                  <select
                    value={formData.parentId}
                    onChange={(e) => setFormData((p) => ({ ...p, parentId: e.target.value }))}
                    className={inputClass}
                    dir={isRTL ? 'rtl' : 'ltr'}
                  >
                    <option value="">{isRTL ? 'الوحدة الرئيسية' : 'Main Unit'}</option>
                    {rootScreens.map((s) => (
                      <option key={s.id} value={s.id}>
                        {isRTL ? s.nameAr : s.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-bold mb-2 ${isRTL ? 'text-end' : 'text-start'} ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {isRTL ? 'اسم الوحدة:' : 'Unit Name:'}
                  </label>
                  <input
                    type="text"
                    value={formData.nameAr}
                    onChange={(e) => setFormData((p) => ({ ...p, nameAr: e.target.value }))}
                    placeholder={isRTL ? 'مثال: الإعدادات' : 'e.g. Settings'}
                    className={inputClass}
                    dir={isRTL ? 'rtl' : 'ltr'}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-bold mb-2 ${isRTL ? 'text-end' : 'text-start'} ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {isRTL ? 'مفتاح الوحدة:' : 'Unit Key:'}
                  </label>
                  <input
                    type="text"
                    value={formData.key}
                    onChange={(e) => setFormData((p) => ({ ...p, key: e.target.value }))}
                    placeholder={isRTL ? 'مثال: SETTINGS' : 'e.g. SETTINGS'}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </div>
              {/* ترتيب الأزرار: جديد ← حفظ ← حذف */}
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
                  disabled={saving || loading || !formData.key.trim() || !formData.nameAr.trim()}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white rounded-xl font-bold hover:from-fuchsia-600 hover:to-pink-600 disabled:opacity-50 transition-all"
                >
                  <Save className="w-5 h-5" />
                  {saving ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : (isRTL ? 'حفظ' : 'Save')}
                </button>
                {selectedId && /^\d+$/.test(selectedId) && (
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
            <p className={`text-xs ${isRTL ? 'text-end' : 'text-start'} ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>
              {isRTL ? 'متصل بـ API الوحدات (GET/POST/PUT/DELETE)' : 'Connected to Modules API (GET/POST/PUT/DELETE)'}
            </p>
          </div>
        </div>
      </div>
    </div>

    <ConfirmDialog
      isOpen={!!moduleToDelete}
      onClose={() => setModuleToDelete(null)}
      onConfirm={handleDeleteConfirm}
      title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
      message={
        moduleToDelete
          ? isRTL
            ? `هل أنت متأكد من حذف الوحدة "${moduleToDelete.nameAr}" (${moduleToDelete.key})؟`
            : `Are you sure you want to delete the unit "${moduleToDelete.nameAr}" (${moduleToDelete.key})?`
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
