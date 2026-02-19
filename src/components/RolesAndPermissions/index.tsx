import React, { useState, useCallback } from 'react';
import {
  X,
  Shield,
  Plus,
  Save,
  Trash2,
  CheckSquare,
  Square,
  ChevronRight,
  ChevronDown,
  Users,
  Info,
} from 'lucide-react';

// أنواع الصلاحيات من النظام القديم
const PERMISSION_TYPES = [
  { id: 'view', nameAr: 'عرض', nameEn: 'View' },
  { id: 'add', nameAr: 'إضافة', nameEn: 'Add' },
  { id: 'edit', nameAr: 'تعديل', nameEn: 'Edit' },
  { id: 'delete', nameAr: 'حذف', nameEn: 'Delete' },
  { id: 'print', nameAr: 'طباعة', nameEn: 'Print' },
  { id: 'export', nameAr: 'تصدير', nameEn: 'Export' },
  { id: 'import', nameAr: 'استيراد', nameEn: 'Import' },
  { id: 'approve', nameAr: 'اعتماد', nameEn: 'Approve' },
] as const;

// الشاشات والوحدات من النظام القديم (هيكلية)
interface ModuleItem {
  id: string;
  nameAr: string;
  nameEn: string;
  children?: ModuleItem[];
}

const MODULES: ModuleItem[] = [
  { id: 'settings', nameAr: 'الإعدادات', nameEn: 'Settings' },
  { id: 'reports', nameAr: 'التقارير', nameEn: 'Reports' },
  {
    id: 'permissions',
    nameAr: 'الصلاحيات',
    nameEn: 'Permissions',
    children: [
      { id: 'roles', nameAr: 'الأدوار', nameEn: 'Roles' },
      { id: 'users', nameAr: 'المستخدمين', nameEn: 'Users' },
      { id: 'units', nameAr: 'الوحدات', nameEn: 'Units' },
    ],
  },
  { id: 'sales', nameAr: 'المبيعات', nameEn: 'Sales' },
  {
    id: 'accounting',
    nameAr: 'المحاسبة',
    nameEn: 'Accounting',
    children: [
      { id: 'journals', nameAr: 'القيود اليومية', nameEn: 'Daily Entries' },
      { id: 'ledger', nameAr: 'دفتر الأستاذ', nameEn: 'General Ledger' },
      { id: 'chart-of-accounts', nameAr: 'دليل الحسابات', nameEn: 'Chart of Accounts' },
    ],
  },
  {
    id: 'warehouses',
    nameAr: 'المخازن',
    nameEn: 'Warehouses',
    children: [
      { id: 'items', nameAr: 'الأصناف', nameEn: 'Items' },
      { id: 'warehouses-sub', nameAr: 'المخازن', nameEn: 'Warehouses' },
      { id: 'inventory-movements', nameAr: 'حركات المخزون', nameEn: 'Inventory Movements' },
    ],
  },
  { id: 'purchases', nameAr: 'المشتريات', nameEn: 'Purchases' },
];

type PermissionTypeId = (typeof PERMISSION_TYPES)[number]['id'];

interface Role {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  isSystem: boolean;
}

// الأدوار من النظام القديم
const INITIAL_ROLES: Role[] = [
  {
    id: 'system-manager',
    nameAr: 'مدير النظام',
    nameEn: 'System Manager',
    descriptionAr: 'صلاحيات كاملة لجميع أقسام النظام',
    descriptionEn: 'Full permissions for all system sections',
    isSystem: true,
  },
  {
    id: 'accountant',
    nameAr: 'محاسب',
    nameEn: 'Accountant',
    descriptionAr: 'صلاحيات المحاسبة والمالية',
    descriptionEn: 'Accounting and finance permissions',
    isSystem: false,
  },
  {
    id: 'storekeeper',
    nameAr: 'أمين مخزن',
    nameEn: 'Storekeeper',
    descriptionAr: 'صلاحيات إدارة المخزون والأصناف',
    descriptionEn: 'Inventory and items management permissions',
    isSystem: false,
  },
  {
    id: 'sales-employee',
    nameAr: 'موظف مبيعات',
    nameEn: 'Sales Employee',
    descriptionAr: 'صلاحيات المبيعات والفواتير',
    descriptionEn: 'Sales and invoices permissions',
    isSystem: false,
  },
  {
    id: 'purchasing-employee',
    nameAr: 'موظف مشتريات',
    nameEn: 'Purchasing Employee',
    descriptionAr: 'صلاحيات المشتريات والموردين',
    descriptionEn: 'Purchasing and suppliers permissions',
    isSystem: false,
  },
  {
    id: 'monitor',
    nameAr: 'مراقب',
    nameEn: 'Monitor',
    descriptionAr: 'صلاحيات العرض والمراجعة فقط',
    descriptionEn: 'View and review permissions only',
    isSystem: false,
  },
  {
    id: 'test',
    nameAr: 'تجريبي',
    nameEn: 'Test',
    descriptionAr: 'وصف تجريبي',
    descriptionEn: 'Test description',
    isSystem: false,
  },
];

// صلاحيات افتراضية لكل دور (من النظام القديم)
function getDefaultPermissions(roleId: string): Record<string, Record<PermissionTypeId, boolean>> {
  const allTrue = Object.fromEntries(
    PERMISSION_TYPES.map((p) => [p.id, true])
  ) as Record<PermissionTypeId, boolean>;
  const allFalse = Object.fromEntries(
    PERMISSION_TYPES.map((p) => [p.id, false])
  ) as Record<PermissionTypeId, boolean>;
  const viewOnly = { ...allFalse, view: true };
  const viewPrintExport = { ...allFalse, view: true, print: true, export: true };
  const viewPrintExportImportApprove = {
    ...allFalse,
    view: true,
    print: true,
    export: true,
    import: true,
    approve: true,
  };

  const empty: Record<string, Record<PermissionTypeId, boolean>> = {};

  const flattenModules = (items: ModuleItem[], prefix = ''): string[] => {
    const ids: string[] = [];
    for (const m of items) {
      ids.push(m.id);
      if (m.children) {
        ids.push(...flattenModules(m.children, m.id));
      }
    }
    return ids;
  };

  const allModuleIds = flattenModules(MODULES);

  switch (roleId) {
    case 'system-manager':
      return Object.fromEntries(allModuleIds.map((id) => [id, { ...allTrue }]));
    case 'accountant':
      return Object.fromEntries(
        allModuleIds.map((id) => {
          if (['accounting', 'journals', 'ledger', 'chart-of-accounts', 'reports'].includes(id))
            return [id, { ...allTrue }];
          if (['sales', 'purchases', 'warehouses', 'items', 'warehouses-sub', 'inventory-movements'].includes(id))
            return [id, { ...viewOnly }];
          return [id, { ...allFalse }];
        })
      );
    case 'storekeeper':
      return Object.fromEntries(
        allModuleIds.map((id) => {
          if (['sales', 'items'].includes(id)) return [id, { ...allTrue }];
          return [id, { ...allFalse }];
        })
      );
    case 'sales-employee':
      return Object.fromEntries(
        allModuleIds.map((id) => {
          if (id === 'sales') return [id, { ...allTrue }];
          if (id === 'reports') return [id, { ...viewPrintExportImportApprove }];
          if (['accounting', 'journals', 'ledger', 'chart-of-accounts', 'warehouses', 'items', 'warehouses-sub', 'inventory-movements', 'purchases'].includes(id))
            return [id, { ...viewOnly }];
          return [id, { ...allFalse }];
        })
      );
    case 'purchasing-employee':
      return Object.fromEntries(
        allModuleIds.map((id) => {
          if (id === 'purchases') return [id, { ...allTrue }];
          if (['reports', 'accounting', 'journals', 'ledger', 'chart-of-accounts', 'warehouses', 'items', 'warehouses-sub', 'inventory-movements', 'sales'].includes(id))
            return [id, { ...viewOnly }];
          return [id, { ...allFalse }];
        })
      );
    case 'monitor':
      return Object.fromEntries(allModuleIds.map((id) => [id, { ...viewOnly }]));
    case 'test':
      return Object.fromEntries(allModuleIds.map((id) => [id, { ...allFalse }]));
    default:
      return Object.fromEntries(allModuleIds.map((id) => [id, { ...allFalse }]));
  }
}

interface RolesAndPermissionsProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

export function RolesAndPermissions({ language, isDarkMode, onClose }: RolesAndPermissionsProps) {
  const isRTL = language === 'ar';
  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES);
  const [selectedRoleId, setSelectedRoleId] = useState<string>(roles[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<'role-data' | 'permissions'>('permissions');
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [roleFormMode, setRoleFormMode] = useState<'add' | 'edit'>('add');
  const [roleFormData, setRoleFormData] = useState({ nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '', isSystem: false });
  const [savingRoleData, setSavingRoleData] = useState(false);
  const [deletingRole, setDeletingRole] = useState(false);
  const [permissions, setPermissions] = useState<Record<string, Record<string, Record<PermissionTypeId, boolean>>>>(
    () => {
      const initial: Record<string, Record<string, Record<PermissionTypeId, boolean>>> = {};
      roles.forEach((r) => {
        initial[r.id] = getDefaultPermissions(r.id);
      });
      return initial;
    }
  );
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set(['permissions', 'accounting', 'warehouses']));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const selectedRole = roles.find((r) => r.id === selectedRoleId);
  const rolePermissions = permissions[selectedRoleId] ?? {};

  const toggleModule = useCallback((id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const togglePermission = useCallback((moduleId: string, permId: PermissionTypeId) => {
    setPermissions((prev) => {
      const rolePerms = prev[selectedRoleId] ?? {};
      const modPerms = rolePerms[moduleId] ?? ({} as Record<PermissionTypeId, boolean>);
      const current = modPerms[permId] ?? false;
      return {
        ...prev,
        [selectedRoleId]: {
          ...rolePerms,
          [moduleId]: { ...modPerms, [permId]: !current },
        },
      };
    });
  }, [selectedRoleId]);

  const selectAll = useCallback(() => {
    const modIds: string[] = [];
    const collect = (items: ModuleItem[]) => {
      items.forEach((m) => {
        modIds.push(m.id);
        if (m.children) collect(m.children);
      });
    };
    collect(MODULES);
    const allTrue = Object.fromEntries(
      PERMISSION_TYPES.map((p) => [p.id, true])
    ) as Record<PermissionTypeId, boolean>;
    setPermissions((prev) => ({
      ...prev,
      [selectedRoleId]: Object.fromEntries(modIds.map((id) => [id, { ...allTrue }])),
    }));
  }, [selectedRoleId]);

  const deselectAll = useCallback(() => {
    const modIds: string[] = [];
    const collect = (items: ModuleItem[]) => {
      items.forEach((m) => {
        modIds.push(m.id);
        if (m.children) collect(m.children);
      });
    };
    collect(MODULES);
    const allFalse = Object.fromEntries(
      PERMISSION_TYPES.map((p) => [p.id, false])
    ) as Record<PermissionTypeId, boolean>;
    setPermissions((prev) => ({
      ...prev,
      [selectedRoleId]: Object.fromEntries(modIds.map((id) => [id, { ...allFalse }])),
    }));
  }, [selectedRoleId]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaved(false);
    try {
      // TODO: استبدال هذا باستدعاء API عند تجهيزه
      await new Promise((r) => setTimeout(r, 600));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }, []);

  const openAddRoleForm = useCallback(() => {
    setRoleFormMode('add');
    setRoleFormData({ nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '', isSystem: false });
    setShowRoleForm(true);
  }, []);

  const openEditRoleForm = useCallback((role: Role) => {
    setRoleFormMode('edit');
    setRoleFormData({
      nameAr: role.nameAr,
      nameEn: role.nameEn,
      descriptionAr: role.descriptionAr,
      descriptionEn: role.descriptionEn,
      isSystem: role.isSystem,
    });
    setShowRoleForm(true);
  }, []);

  const handleSaveRoleData = useCallback(async () => {
    if (!roleFormData.nameAr.trim()) return;
    setSavingRoleData(true);
    try {
      // TODO: استبدال هذا باستدعاء API عند تجهيزه
      await new Promise((r) => setTimeout(r, 500));
      if (roleFormMode === 'add') {
        const newId = `role-${Date.now()}`;
        const newRole: Role = {
          id: newId,
          nameAr: roleFormData.nameAr.trim(),
          nameEn: roleFormData.nameEn.trim() || roleFormData.nameAr.trim(),
          descriptionAr: roleFormData.descriptionAr.trim(),
          descriptionEn: roleFormData.descriptionEn.trim() || roleFormData.descriptionAr.trim(),
          isSystem: roleFormData.isSystem,
        };
        setRoles((prev) => [...prev, newRole]);
        setPermissions((prev) => ({
          ...prev,
          [newId]: getDefaultPermissions(newId),
        }));
        setSelectedRoleId(newId);
      } else {
        const role = roles.find((r) => r.id === selectedRoleId);
        if (role) {
          setRoles((prev) =>
            prev.map((r) =>
              r.id === selectedRoleId
                ? {
                    ...r,
                    nameAr: roleFormData.nameAr.trim(),
                    nameEn: roleFormData.nameEn.trim() || roleFormData.nameAr.trim(),
                    descriptionAr: roleFormData.descriptionAr.trim(),
                    descriptionEn: roleFormData.descriptionEn.trim() || roleFormData.descriptionAr.trim(),
                    isSystem: roleFormData.isSystem,
                  }
                : r
            )
          );
        }
      }
      setShowRoleForm(false);
    } finally {
      setSavingRoleData(false);
    }
  }, [roleFormMode, roleFormData, selectedRoleId, roles]);

  const handleDeleteRole = useCallback(async () => {
    const role = roles.find((r) => r.id === selectedRoleId);
    if (!role || role.isSystem) return;
    if (!window.confirm(isRTL ? `هل أنت متأكد من حذف الدور "${role.nameAr}"؟` : `Are you sure you want to delete the role "${role.nameEn}"?`))
      return;
    setDeletingRole(true);
    try {
      // TODO: استبدال هذا باستدعاء API عند تجهيزه
      await new Promise((r) => setTimeout(r, 400));
      setRoles((prev) => prev.filter((r) => r.id !== selectedRoleId));
      setPermissions((prev) => {
        const next = { ...prev };
        delete next[selectedRoleId];
        return next;
      });
      const nextRole = roles.find((r) => r.id !== selectedRoleId);
      setSelectedRoleId(nextRole?.id ?? roles[0]?.id ?? '');
      setShowRoleForm(false);
    } finally {
      setDeletingRole(false);
    }
  }, [selectedRoleId, roles, isRTL]);

  const renderModuleRow = (module: ModuleItem, level = 0) => {
    const modPerms = rolePermissions[module.id] ?? {};
    const hasChildren = module.children && module.children.length > 0;
    const isExpanded = expandedModules.has(module.id);

    return (
      <React.Fragment key={module.id}>
        <tr
          className={`border-b border-gray-200 dark:border-slate-700 last:border-0 ${
            isDarkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'
          }`}
        >
          <td className={`py-2 px-3 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`} style={{ paddingRight: isRTL ? undefined : `${level * 20 + 12}px`, paddingLeft: isRTL ? `${level * 20 + 12}px` : undefined }}>
            <div className="flex items-center gap-2">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleModule(module.id)}
                  className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-600"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" style={isRTL ? { transform: 'scaleX(-1)' } : undefined} />
                  )}
                </button>
              ) : (
                <span className="w-5" />
              )}
              <span className="font-medium">{isRTL ? module.nameAr : module.nameEn}</span>
            </div>
          </td>
          {PERMISSION_TYPES.map((perm) => {
            const checked = modPerms[perm.id] ?? false;
            return (
              <td key={perm.id} className="py-2 px-2 text-center">
                <button
                  type="button"
                  onClick={() => togglePermission(module.id, perm.id)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border-2 transition-all hover:ring-2 hover:ring-fuchsia-400/50"
                  style={{
                    borderColor: checked ? 'var(--tw-gradient-from, rgb(192 132 252))' : undefined,
                    backgroundColor: checked ? 'rgba(192, 132, 252, 0.2)' : undefined,
                  }}
                  title={isRTL ? perm.nameAr : perm.nameEn}
                >
                  {checked ? (
                    <CheckSquare className="w-5 h-5 text-fuchsia-500" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                  )}
                </button>
              </td>
            );
          })}
        </tr>
        {hasChildren && isExpanded &&
          module.children!.map((child) => renderModuleRow(child, level + 1))}
      </React.Fragment>
    );
  };

  const bgClass = isDarkMode ? 'bg-slate-900' : 'bg-white';
  const cardClass = isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200';

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div
        className={`w-full max-w-7xl h-[90vh] ${bgClass} rounded-3xl shadow-2xl overflow-hidden flex flex-col border-2 ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b-2 border-slate-200 dark:border-slate-700 bg-gradient-to-r from-fuchsia-500/10 to-pink-500/10 dark:from-fuchsia-900/30 dark:to-pink-900/30">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-fuchsia-500 to-pink-500 rounded-2xl shadow-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                {isRTL ? 'إدارة الأدوار والصلاحيات' : 'Roles & Permissions Management'}
              </h2>
              <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                {isRTL ? 'إدارة الأدوار وصلاحيات الوصول من النظام القديم' : 'Manage roles and access permissions from legacy system'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Roles list - right side in RTL */}
          <div className={`w-72 shrink-0 border-l ${isRTL ? 'border-r border-l-0' : 'border-l'} border-slate-200 dark:border-slate-700 flex flex-col ${isDarkMode ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
            <div className="p-3 border-b border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Users className="w-5 h-5" />
                {isRTL ? 'قائمة الأدوار' : 'Roles List'}
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`w-full text-right rounded-xl px-4 py-3 transition-all ${
                    selectedRoleId === role.id
                      ? 'bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white shadow-lg'
                      : isDarkMode
                        ? 'hover:bg-slate-700 text-slate-200'
                        : 'hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  <div className="font-semibold">{isRTL ? role.nameAr : role.nameEn}</div>
                  <div className={`text-xs mt-0.5 truncate ${selectedRoleId === role.id ? 'text-white/90' : isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {isRTL ? role.descriptionAr : role.descriptionEn}
                  </div>
                  {role.isSystem && (
                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded ${selectedRoleId === role.id ? 'bg-white/20' : 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300'}`}>
                      {isRTL ? 'نظامي' : 'System'}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="p-3 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={openAddRoleForm}
                className="flex items-center gap-2 w-full justify-center py-2 rounded-lg border border-dashed border-slate-400 dark:border-slate-500 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:border-fuchsia-400 hover:text-fuchsia-600 dark:hover:text-fuchsia-400 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                {isRTL ? 'إضافة دور' : 'Add Role'}
              </button>
            </div>
          </div>

          {/* Content area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setActiveTab('role-data')}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === 'role-data'
                    ? 'border-b-2 border-fuchsia-500 text-fuchsia-600 dark:text-fuchsia-400'
                    : isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isRTL ? 'بيانات الدور' : 'Role Data'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('permissions')}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === 'permissions'
                    ? 'border-b-2 border-fuchsia-500 text-fuchsia-600 dark:text-fuchsia-400'
                    : isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isRTL ? 'صلاحيات الدور' : 'Role Permissions'}
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              {activeTab === 'role-data' && selectedRole && (
                <div className={`rounded-2xl border-2 ${cardClass} p-6 max-w-xl`}>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-lg flex items-center gap-2">
                      <Info className="w-5 h-5" />
                      {isRTL ? selectedRole.nameAr : selectedRole.nameEn}
                    </h4>
                    <button
                      type="button"
                      onClick={() => openEditRoleForm(selectedRole)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-fuchsia-500 text-fuchsia-600 dark:text-fuchsia-400 hover:bg-fuchsia-500/10 transition-colors text-sm font-medium"
                    >
                      {isRTL ? 'تعديل' : 'Edit'}
                    </button>
                  </div>
                  <dl className="space-y-4">
                    <div>
                      <dt className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {isRTL ? 'الوصف' : 'Description'}
                      </dt>
                      <dd className={`mt-1 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                        {isRTL ? selectedRole.descriptionAr : selectedRole.descriptionEn}
                      </dd>
                    </div>
                    <div>
                      <dt className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {isRTL ? 'النوع' : 'Type'}
                      </dt>
                      <dd>
                        {selectedRole.isSystem ? (isRTL ? 'دور نظامي' : 'System role') : (isRTL ? 'دور مخصص' : 'Custom role')}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {activeTab === 'permissions' && (
                <div className="space-y-4">
                  <div className={`rounded-2xl border-2 overflow-hidden ${cardClass}`}>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[800px]">
                        <thead>
                          <tr className={`${isDarkMode ? 'bg-slate-700/50' : 'bg-slate-100'}`}>
                            <th className={`py-3 px-3 text-right font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                              {isRTL ? 'اسم الشاشة' : 'Screen Name'}
                            </th>
                            {PERMISSION_TYPES.map((p) => (
                              <th key={p.id} className="py-3 px-2 text-center font-bold text-sm">
                                {isRTL ? p.nameAr : p.nameEn}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {MODULES.map((m) => renderModuleRow(m))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white rounded-xl font-bold hover:from-fuchsia-600 hover:to-pink-600 disabled:opacity-60 transition-all shadow-lg"
                    >
                      <Save className="w-5 h-5" />
                      {saving ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : saved ? (isRTL ? 'تم الحفظ ✓' : 'Saved ✓') : (isRTL ? 'حفظ الصلاحيات' : 'Save Permissions')}
                    </button>
                    <button
                      type="button"
                      onClick={selectAll}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-medium"
                    >
                      <CheckSquare className="w-5 h-5" />
                      {isRTL ? 'تحديد الكل' : 'Select All'}
                    </button>
                    <button
                      type="button"
                      onClick={deselectAll}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-medium"
                    >
                      <Square className="w-5 h-5" />
                      {isRTL ? 'إلغاء تحديد الكل' : 'Deselect All'}
                    </button>
                    <span className={`text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>
                      {isRTL ? 'سيتم ربط الحفظ بـ API لاحقاً' : 'Save will be connected to API later'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* نموذج بيانات الدور - مثل نظام الديسك توب القديم */}
        {showRoleForm && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowRoleForm(false)}
            dir={isRTL ? 'rtl' : 'ltr'}
          >
            <div
              className={`w-full max-w-lg ${bgClass} rounded-2xl shadow-2xl border-2 ${isDarkMode ? 'border-slate-700' : 'border-slate-200'} overflow-hidden`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`px-6 py-4 border-b ${isDarkMode ? 'border-slate-700 bg-slate-800/50' : 'border-slate-200 bg-slate-50'} flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-4 py-2 rounded-t-lg font-bold ${isDarkMode ? 'bg-slate-700 text-fuchsia-400' : 'bg-white text-fuchsia-600 border-b-2 border-fuchsia-500 shadow-sm'}`}
                  >
                    {isRTL ? 'بيانات الدور' : 'Role Data'}
                  </span>
                  <span
                    className={`px-4 py-2 rounded-t-lg font-medium cursor-default ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}
                  >
                    {isRTL ? 'صلاحيات الدور' : 'Role Permissions'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRoleForm(false)}
                  className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {isRTL ? 'اسم الدور:' : 'Role Name:'}
                  </label>
                  <input
                    type="text"
                    value={roleFormData.nameAr}
                    onChange={(e) => setRoleFormData((p) => ({ ...p, nameAr: e.target.value }))}
                    placeholder={isRTL ? 'أدخل اسم الدور' : 'Enter role name'}
                    className={`w-full px-4 py-3 rounded-xl border-2 ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-200 placeholder-slate-500' : 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'} focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20 outline-none transition-all`}
                    dir={isRTL ? 'rtl' : 'ltr'}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {isRTL ? 'الوصف:' : 'Description:'}
                  </label>
                  <textarea
                    value={roleFormData.descriptionAr}
                    onChange={(e) => setRoleFormData((p) => ({ ...p, descriptionAr: e.target.value }))}
                    placeholder={isRTL ? 'أدخل وصف الدور' : 'Enter role description'}
                    rows={4}
                    className={`w-full px-4 py-3 rounded-xl border-2 resize-y min-h-[100px] ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-200 placeholder-slate-500' : 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'} focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20 outline-none transition-all`}
                    dir={isRTL ? 'rtl' : 'ltr'}
                  />
                </div>
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={roleFormData.isSystem}
                    onChange={(e) => setRoleFormData((p) => ({ ...p, isSystem: e.target.checked }))}
                    className="w-5 h-5 rounded border-2 border-slate-400 text-fuchsia-500 focus:ring-fuchsia-500"
                  />
                  <span className={`font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {isRTL ? 'دور نظامي (لا يمكن حذفه)' : 'System role (Cannot be deleted)'}
                  </span>
                </label>
              </div>
              <div className={`px-6 py-4 flex gap-3 ${isRTL ? 'flex-row-reverse' : ''} border-t ${isDarkMode ? 'border-slate-700 bg-slate-800/30' : 'border-slate-200 bg-slate-50'}`}>
                <button
                  type="button"
                  onClick={handleSaveRoleData}
                  disabled={savingRoleData || !roleFormData.nameAr.trim()}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white rounded-xl font-bold hover:from-fuchsia-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                >
                  <Save className="w-5 h-5" />
                  {savingRoleData ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : (isRTL ? 'حفظ البيانات' : 'Save Data')}
                </button>
                {roleFormMode === 'edit' && selectedRole && !selectedRole.isSystem && (
                  <button
                    type="button"
                    onClick={handleDeleteRole}
                    disabled={deletingRole}
                    className="flex items-center justify-center gap-2 py-3 px-5 border-2 border-red-400 text-red-600 dark:text-red-400 dark:border-red-500 rounded-xl font-bold hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                    {isRTL ? 'حذف الدور' : 'Delete Role'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowRoleForm(false)}
                  className="py-3 px-5 border-2 border-slate-300 dark:border-slate-600 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                >
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
