import React, { useState, useCallback } from 'react';
import { X, Monitor, Plus, Save, Trash2, ChevronDown, ChevronRight, FolderTree } from 'lucide-react';

interface ScreenItem {
  id: string;
  key: string;
  nameAr: string;
  nameEn: string;
  parentId: string | null;
  children?: ScreenItem[];
}

// الشاشات والوحدات من النظام الديسك توب القديم (هيكلية الشجرة)
const INITIAL_SCREENS: ScreenItem[] = [
  { id: 'settings', key: 'SETTINGS', nameAr: 'الإعدادات', nameEn: 'Settings', parentId: null },
  { id: 'accounting', key: 'ACCOUNTING', nameAr: 'المحاسبة', nameEn: 'Accounting', parentId: null },
  { id: 'chart-of-accounts', key: 'CHART_OF_ACCOUNTS', nameAr: 'دليل الحسابات', nameEn: 'Chart of Accounts', parentId: 'accounting' },
  { id: 'daily-entries', key: 'DAILY_ENTRIES', nameAr: 'القيود اليومية', nameEn: 'Daily Entries', parentId: 'accounting' },
  { id: 'general-ledger', key: 'GENERAL_LEDGER', nameAr: 'دفتر الأستاذ', nameEn: 'General Ledger', parentId: 'accounting' },
  { id: 'warehouses', key: 'WAREHOUSES', nameAr: 'المخازن', nameEn: 'Warehouses', parentId: null },
  { id: 'items', key: 'ITEMS', nameAr: 'الأصناف', nameEn: 'Items', parentId: 'warehouses' },
  { id: 'warehouses-sub', key: 'WAREHOUSES_SUB', nameAr: 'المخازن', nameEn: 'Warehouses', parentId: 'warehouses' },
  { id: 'inventory-movements', key: 'INVENTORY_MOVEMENTS', nameAr: 'حركات المخزون', nameEn: 'Inventory Movements', parentId: 'warehouses' },
  { id: 'sales', key: 'SALES', nameAr: 'المبيعات', nameEn: 'Sales', parentId: null },
  { id: 'purchases', key: 'PURCHASES', nameAr: 'المشتريات', nameEn: 'Purchases', parentId: null },
  { id: 'reports', key: 'REPORTS', nameAr: 'التقارير', nameEn: 'Reports', parentId: null },
  { id: 'permissions', key: 'PERMISSIONS', nameAr: 'الصلاحيات', nameEn: 'Permissions', parentId: null },
  { id: 'roles', key: 'ROLES', nameAr: 'الأدوار', nameEn: 'Roles', parentId: 'permissions' },
  { id: 'users', key: 'USERS', nameAr: 'المستخدمين', nameEn: 'Users', parentId: 'permissions' },
  { id: 'units', key: 'UNITS', nameAr: 'الوحدات', nameEn: 'Units', parentId: null },
];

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
  const [screens, setScreens] = useState<ScreenItem[]>(INITIAL_SCREENS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_SCREENS[0]?.id ?? '');
  const [formData, setFormData] = useState({ parentId: '', nameAr: '', nameEn: '', key: '' });
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['accounting', 'warehouses', 'permissions']));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const tree = buildTree(screens);
  const selectedItem = screens.find((s) => s.id === selectedId);
  const parentOptions = screens.filter((s) => !s.parentId || s.id === selectedItem?.parentId);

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
    try {
      await new Promise((r) => setTimeout(r, 500));
      if (selectedId) {
        setScreens((prev) =>
          prev.map((s) =>
            s.id === selectedId
              ? {
                  ...s,
                  parentId: formData.parentId || null,
                  nameAr: formData.nameAr.trim(),
                  nameEn: formData.nameEn.trim() || formData.nameAr.trim(),
                  key: formData.key.trim().toUpperCase(),
                }
              : s
          )
        );
      } else {
        const newItem: ScreenItem = {
          id: `screen-${Date.now()}`,
          key: formData.key.trim().toUpperCase(),
          nameAr: formData.nameAr.trim(),
          nameEn: formData.nameEn.trim() || formData.nameAr.trim(),
          parentId: formData.parentId || null,
        };
        setScreens((prev) => [...prev, newItem]);
        setSelectedId(newItem.id);
      }
    } finally {
      setSaving(false);
    }
  }, [selectedId, formData]);

  const handleDelete = useCallback(async () => {
    if (!selectedId) return;
    if (!window.confirm(isRTL ? 'هل أنت متأكد من حذف هذه الشاشة؟' : 'Are you sure you want to delete this screen?'))
      return;
    setDeleting(true);
    try {
      await new Promise((r) => setTimeout(r, 400));
      const hasChildren = screens.some((s) => s.parentId === selectedId);
      if (hasChildren) {
        alert(isRTL ? 'لا يمكن حذف وحدة لها وحدات فرعية' : 'Cannot delete a unit that has sub-units');
        setDeleting(false);
        return;
      }
      setScreens((prev) => prev.filter((s) => s.id !== selectedId));
      const remaining = screens.filter((s) => s.id !== selectedId);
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
    } finally {
      setDeleting(false);
    }
  }, [selectedId, screens, isRTL]);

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
              {tree.map((item) => renderTreeItem(item, 0))}
            </div>
          </div>

          {/* Form */}
          <div className="flex-1 overflow-auto p-6">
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
                    {screens.filter((s) => !s.parentId).map((s) => (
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
                  disabled={saving || !formData.key.trim() || !formData.nameAr.trim()}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white rounded-xl font-bold hover:from-fuchsia-600 hover:to-pink-600 disabled:opacity-50 transition-all"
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
            <p className={`text-xs ${isRTL ? 'text-end' : 'text-start'} ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>
              {isRTL ? 'سيتم ربط الحفظ والحذف بـ API لاحقاً' : 'Save and Delete will be connected to API later'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
