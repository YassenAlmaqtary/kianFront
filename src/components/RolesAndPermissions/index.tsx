import React, { useState, useCallback, useEffect } from 'react';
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
import { rolesApi, permissionsApi, modulesApi } from '../../lib/api';
import type { ApiRole, ApiModule, ApiPermission } from '../../lib/api';
import { ConfirmDialog } from '../ConfirmDialog';
import { toast } from '../Toast';

/** وحدة/شاشة للشجرة - من API أو ثابت */
interface ModuleItem {
  id: string;
  moduleId: number;
  nameAr: string;
  nameEn: string;
  children?: ModuleItem[];
}

/** بناء شجرة وحدات من قائمة مسطحة من API */
function buildModulesTree(modules: ApiModule[]): ModuleItem[] {
  const byId = new Map<number, ModuleItem & { children?: ModuleItem[] }>();
  modules.forEach((m) => {
    byId.set(m.moduleId, {
      id: String(m.moduleId),
      moduleId: m.moduleId,
      nameAr: m.moduleName,
      nameEn: m.moduleName,
      children: [],
    });
  });
  const roots: ModuleItem[] = [];
  modules.forEach((m) => {
    const node = byId.get(m.moduleId)!;
    const parentId = m.parentModuleId != null && m.parentModuleId !== 0 ? m.parentModuleId : null;
    if (!parentId || !byId.has(parentId)) {
      roots.push(node);
    } else {
      const parent = byId.get(parentId)!;
      parent.children = parent.children || [];
      parent.children.push(node);
    }
  });
  return roots;
}

/** تسطيح شجرة الوحدات للحصول على قائمة بكل الوحدات */
function flattenModules(items: ModuleItem[]): ModuleItem[] {
  const out: ModuleItem[] = [];
  function walk(list: ModuleItem[]) {
    list.forEach((m) => {
      out.push(m);
      if (m.children?.length) walk(m.children);
    });
  }
  walk(items);
  return out;
}

interface Role {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  isSystem: boolean;
}

/** تحويل استجابة API إلى نموذج الواجهة */
function apiToRole(api: ApiRole): Role {
  return {
    id: String(api.roleId),
    nameAr: api.roleName,
    nameEn: api.roleName,
    descriptionAr: api.description,
    descriptionEn: api.description,
    isSystem: api.isSystem,
  };
}

/** صلاحيات الشبكة: roleId -> moduleId (string) -> permissionId (string) -> boolean */
type PermissionsMatrix = Record<string, Record<string, Record<string, boolean>>>;

interface RolesAndPermissionsProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

export function RolesAndPermissions({ language, isDarkMode, onClose }: RolesAndPermissionsProps) {
  const isRTL = language === 'ar';
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'role-data' | 'permissions'>('role-data');
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [roleFormMode, setRoleFormMode] = useState<'add' | 'edit'>('add');
  const [roleFormData, setRoleFormData] = useState({ nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '', isSystem: false });
  const [savingRoleData, setSavingRoleData] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [deletingRole, setDeletingRole] = useState(false);
  const [permissions, setPermissions] = useState<PermissionsMatrix>({});
  const [apiModulesTree, setApiModulesTree] = useState<ModuleItem[]>([]);
  const [apiPermissionTypes, setApiPermissionTypes] = useState<ApiPermission[]>([]);
  const [gridDataLoading, setGridDataLoading] = useState(true);
  const [gridDataError, setGridDataError] = useState<string | null>(null);
  const [roleMatrixLoading, setRoleMatrixLoading] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const selectedRole = roles.find((r) => r.id === selectedRoleId);
  const rolePermissions = permissions[selectedRoleId] ?? {};

  const loadRoles = useCallback(async () => {
    setRolesLoading(true);
    setRolesError(null);
    try {
      const data = await rolesApi.getAll();
      const list = data.map(apiToRole);
      setRoles(list);
      setPermissions((prev) => {
        const next = { ...prev };
        list.forEach((r) => {
          next[r.id] = next[r.id] ?? {};
        });
        return next;
      });
      setSelectedRoleId((prev) => {
        if (list.length === 0) return '';
        if (!prev || !list.some((r) => r.id === prev)) return list[0].id;
        return prev;
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل تحميل الأدوار' : 'Failed to load roles');
      setRolesError(msg);
      toast.loadError(msg);
    } finally {
      setRolesLoading(false);
    }
  }, [isRTL]);

  /** تحميل الوحدات وأنواع الصلاحيات لشبكة صلاحيات الدور */
  const loadGridData = useCallback(async () => {
    setGridDataLoading(true);
    setGridDataError(null);
    try {
      const [modulesData, permsData] = await Promise.all([modulesApi.getAll(), permissionsApi.getAll()]);
      setApiModulesTree(buildModulesTree(modulesData));
      setApiPermissionTypes(permsData);
      setExpandedModules((prev) => {
        const next = new Set(prev);
        modulesData.filter((m) => m.parentModuleId != null && m.parentModuleId !== 0).forEach((m) => next.add(String(m.moduleId)));
        return next;
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل تحميل الوحدات أو أنواع الصلاحيات' : 'Failed to load modules or permission types');
      setGridDataError(msg);
      toast.loadError(msg);
    } finally {
      setGridDataLoading(false);
    }
  }, [isRTL]);

  useEffect(() => {
    loadGridData();
  }, [loadGridData]);

  useEffect(() => {
    loadRoles();
  }, []);

  /** عند تغيير الدور المحدد: جلب مصفوفة صلاحيات هذا الدور من API (مثل نظام الديسك توب) */
  useEffect(() => {
    const roleIdNum = Number(selectedRoleId);
    if (!selectedRoleId || !Number.isInteger(roleIdNum) || apiPermissionTypes.length === 0) return;
    let cancelled = false;
    setRoleMatrixLoading(true);
    permissionsApi
      .getRolePermissionsMatrix(roleIdNum)
      .then((matrix) => {
        if (cancelled) return;
        const keyToPermId: Record<string, number> = {};
        apiPermissionTypes.forEach((p) => { keyToPermId[p.permissionKey.toUpperCase()] = p.permissionId; });
        const rolePerms: Record<string, Record<string, boolean>> = {};
        matrix.forEach((item) => {
          const modKey = String(item.moduleId);
          rolePerms[modKey] = {};
          Object.entries(item.permissions || {}).forEach(([permKey, value]) => {
            const permId = keyToPermId[permKey.toUpperCase()];
            if (permId != null) rolePerms[modKey][String(permId)] = value;
          });
        });
        setPermissions((prev) => ({ ...prev, [selectedRoleId]: rolePerms }));
      })
      .catch((err) => {
        if (cancelled) return;
        toast.loadError(err instanceof Error ? err.message : (isRTL ? 'فشل جلب صلاحيات الدور' : 'Failed to load role permissions'));
      })
      .finally(() => {
        if (!cancelled) setRoleMatrixLoading(false);
      });
    return () => { cancelled = true; };
  }, [selectedRoleId, apiPermissionTypes, isRTL]);

  const toggleModule = useCallback((id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const togglePermission = useCallback((moduleId: string, permissionId: number) => {
    const permKey = String(permissionId);
    setPermissions((prev) => {
      const rolePerms = prev[selectedRoleId] ?? {};
      const modPerms = rolePerms[moduleId] ?? {};
      const current = modPerms[permKey] ?? false;
      return {
        ...prev,
        [selectedRoleId]: {
          ...rolePerms,
          [moduleId]: { ...modPerms, [permKey]: !current },
        },
      };
    });
  }, [selectedRoleId]);

  const selectAll = useCallback(() => {
    const flat = flattenModules(apiModulesTree);
    const allTrue: Record<string, boolean> = {};
    apiPermissionTypes.forEach((p) => { allTrue[String(p.permissionId)] = true; });
    setPermissions((prev) => ({
      ...prev,
      [selectedRoleId]: Object.fromEntries(flat.map((m) => [m.id, { ...allTrue }])),
    }));
  }, [selectedRoleId, apiModulesTree, apiPermissionTypes]);

  const deselectAll = useCallback(() => {
    const flat = flattenModules(apiModulesTree);
    const allFalse: Record<string, boolean> = {};
    apiPermissionTypes.forEach((p) => { allFalse[String(p.permissionId)] = false; });
    setPermissions((prev) => ({
      ...prev,
      [selectedRoleId]: Object.fromEntries(flat.map((m) => [m.id, { ...allFalse }])),
    }));
  }, [selectedRoleId, apiModulesTree, apiPermissionTypes]);

  const handleSave = useCallback(async () => {
    const roleIdNum = Number(selectedRoleId);
    if (!Number.isInteger(roleIdNum)) {
      toast.saveError(isRTL ? 'معرّف دور غير صالح' : 'Invalid role id');
      return;
    }
    setSaving(true);
    setSaved(false);
    try {
      const flat = flattenModules(apiModulesTree);
      const items: Array<{ roleId: number; moduleId: number; permissionId: number; isAllowed: boolean }> = [];
      flat.forEach((mod) => {
        const modPerms = permissions[selectedRoleId]?.[mod.id] ?? {};
        apiPermissionTypes.forEach((perm) => {
          const isAllowed = modPerms[String(perm.permissionId)] ?? false;
          items.push({ roleId: roleIdNum, moduleId: mod.moduleId, permissionId: perm.permissionId, isAllowed });
        });
      });
      await permissionsApi.setRolePermissionsBulk(items);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      toast.saveSuccess(isRTL ? 'صلاحيات الدور' : 'Role permissions');
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل حفظ صلاحيات الدور' : 'Failed to save role permissions');
      toast.saveError(msg);
    } finally {
      setSaving(false);
    }
  }, [selectedRoleId, apiModulesTree, apiPermissionTypes, permissions, isRTL]);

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
      const roleName = roleFormData.nameAr.trim();
      const description = roleFormData.descriptionAr.trim() || roleName;
      if (roleFormMode === 'add') {
        const created = await rolesApi.create({ roleName, description });
        await loadRoles();
        setSelectedRoleId(String(created.roleId));
        toast.addSuccess(isRTL ? 'الدور' : 'Role');
      } else {
        const id = Number(selectedRoleId);
        if (!Number.isInteger(id)) throw new Error(isRTL ? 'معرّف دور غير صالح' : 'Invalid role id');
        await rolesApi.update(id, { roleName, description });
        await loadRoles();
        setSelectedRoleId(selectedRoleId);
        toast.updateSuccess(isRTL ? 'الدور' : 'Role');
      }
      setShowRoleForm(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل الحفظ' : 'Save failed');
      toast.saveError(msg);
    } finally {
      setSavingRoleData(false);
    }
  }, [roleFormMode, roleFormData, selectedRoleId, isRTL, loadRoles]);

  const handleDeleteRoleClick = useCallback(() => {
    const role = roles.find((r) => r.id === selectedRoleId);
    if (role && !role.isSystem) setRoleToDelete(role);
  }, [selectedRoleId, roles]);

  const handleDeleteRoleConfirm = useCallback(async () => {
    if (!roleToDelete) return;
    const id = Number(roleToDelete.id);
    if (!Number.isInteger(id)) return;
    setDeletingRole(true);
    try {
      await rolesApi.delete(id);
      await loadRoles();
      toast.deleteSuccess(isRTL ? 'الدور' : 'Role');
      setRoleToDelete(null);
      setShowRoleForm(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل الحذف' : 'Delete failed');
      toast.deleteError(msg);
    } finally {
      setDeletingRole(false);
    }
  }, [roleToDelete, isRTL, loadRoles]);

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
          {apiPermissionTypes.map((perm) => {
            const checked = modPerms[String(perm.permissionId)] ?? false;
            return (
              <td key={perm.permissionId} className="py-2 px-2 text-center">
                <button
                  type="button"
                  onClick={() => togglePermission(module.id, perm.permissionId)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border-2 transition-all hover:ring-2 hover:ring-fuchsia-400/50"
                  style={{
                    borderColor: checked ? 'var(--tw-gradient-from, rgb(192 132 252))' : undefined,
                    backgroundColor: checked ? 'rgba(192, 132, 252, 0.2)' : undefined,
                  }}
                  title={perm.description || perm.permissionKey}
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
    <>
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
              {rolesLoading && (
                <p className={`text-sm py-4 text-center ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {isRTL ? 'جاري تحميل الأدوار...' : 'Loading roles...'}
                </p>
              )}
              {rolesError && (
                <p className="text-sm py-2 px-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300">
                  {rolesError}
                </p>
              )}
              {!rolesLoading && roles.map((role) => (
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
              {activeTab === 'role-data' && !selectedRole && !rolesLoading && (
                <div className={`rounded-2xl border-2 ${cardClass} p-8 max-w-xl text-center`}>
                  <p className={`text-lg ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                    {isRTL ? 'لا توجد أدوار. اضغط "إضافة دور" لإنشاء دور جديد.' : 'No roles. Click "Add Role" to create one.'}
                  </p>
                </div>
              )}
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
                  {gridDataLoading && (
                    <p className={`text-center py-8 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {isRTL ? 'جاري تحميل الوحدات وأنواع الصلاحيات...' : 'Loading modules and permission types...'}
                    </p>
                  )}
                  {roleMatrixLoading && !gridDataLoading && (
                    <p className={`text-center py-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {isRTL ? 'جاري تحميل صلاحيات الدور المحدد...' : 'Loading permissions for selected role...'}
                    </p>
                  )}
                  {gridDataError && (
                    <p className="rounded-xl bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 px-4 py-3 text-red-700 dark:text-red-300 text-sm">
                      {gridDataError}
                    </p>
                  )}
                  {!gridDataLoading && !gridDataError && (
                    <>
                      <div className={`rounded-2xl border-2 overflow-hidden ${cardClass}`}>
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[800px]">
                            <thead>
                              <tr className={`${isDarkMode ? 'bg-slate-700/50' : 'bg-slate-100'}`}>
                                <th className={`py-3 px-3 text-right font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                                  {isRTL ? 'اسم الشاشة' : 'Screen Name'}
                                </th>
                                {apiPermissionTypes.map((p) => (
                                  <th key={p.permissionId} className="py-3 px-2 text-center font-bold text-sm">
                                    {p.description || p.permissionKey}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {apiModulesTree.map((m) => renderModuleRow(m))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={handleSave}
                          disabled={saving || !selectedRoleId}
                          className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white rounded-xl font-bold hover:from-fuchsia-600 hover:to-pink-600 disabled:opacity-60 transition-all shadow-lg"
                        >
                          <Save className="w-5 h-5" />
                          {saving ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : saved ? (isRTL ? 'تم الحفظ ✓' : 'Saved ✓') : (isRTL ? 'حفظ الصلاحيات' : 'Save Permissions')}
                        </button>
                        <button
                          type="button"
                          onClick={selectAll}
                          disabled={apiModulesTree.length === 0 || apiPermissionTypes.length === 0}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-medium disabled:opacity-50"
                        >
                          <CheckSquare className="w-5 h-5" />
                          {isRTL ? 'تحديد الكل' : 'Select All'}
                        </button>
                        <button
                          type="button"
                          onClick={deselectAll}
                          disabled={apiModulesTree.length === 0 || apiPermissionTypes.length === 0}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-medium disabled:opacity-50"
                        >
                          <Square className="w-5 h-5" />
                          {isRTL ? 'إلغاء تحديد الكل' : 'Deselect All'}
                        </button>
                        <span className={`text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>
                          {isRTL ? 'متصل بـ API صلاحيات الأدوار (set)' : 'Connected to Role Permissions API (set)'}
                        </span>
                      </div>
                    </>
                  )}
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
                <label className={`flex items-center gap-3 select-none ${roleFormMode === 'edit' ? 'cursor-default opacity-80' : 'cursor-pointer'}`}>
                  <input
                    type="checkbox"
                    checked={roleFormData.isSystem}
                    onChange={(e) => setRoleFormData((p) => ({ ...p, isSystem: e.target.checked }))}
                    disabled={roleFormMode === 'edit'}
                    className="w-5 h-5 rounded border-2 border-slate-400 text-fuchsia-500 focus:ring-fuchsia-500 disabled:opacity-60"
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
                    onClick={handleDeleteRoleClick}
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

    <ConfirmDialog
      isOpen={!!roleToDelete}
      onClose={() => setRoleToDelete(null)}
      onConfirm={handleDeleteRoleConfirm}
      title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
      message={
        roleToDelete
          ? isRTL
            ? `هل أنت متأكد من حذف الدور "${roleToDelete.nameAr}"؟`
            : `Are you sure you want to delete the role "${roleToDelete.nameEn}"?`
          : ''
      }
      confirmText={isRTL ? 'حذف' : 'Delete'}
      cancelText={isRTL ? 'إلغاء' : 'Cancel'}
      confirmButtonColor="red"
      isLoading={deletingRole}
      isRTL={isRTL}
      icon={<Trash2 className="w-6 h-6" />}
    />
    </>
  );
}
