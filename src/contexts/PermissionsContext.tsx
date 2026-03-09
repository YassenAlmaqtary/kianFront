import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { permissionsApi } from '../lib/api';
import { toast } from '../components/Toast';

/** مصفوفة صلاحيات: moduleKey -> permissionKey -> boolean */
export type PermissionsMatrix = Record<string, Record<string, boolean>>;

const CACHE_KEY_PREFIX = 'perm_matrix_';

interface PermissionsContextType {
  /** مصفوفة صلاحيات الدور الحالي */
  permissionsMatrix: PermissionsMatrix;
  /** هل يتم تحميل الصلاحيات حالياً */
  loading: boolean;
  /** خطأ تحميل الصلاحيات */
  error: string | null;
  /** هل لدى المستخدم صلاحية معينة على وحدة */
  hasPermission: (moduleKey: string, permissionKey: string) => boolean;
  /** هل لدى المستخدم أي صلاحية من القائمة على الوحدة */
  hasAny: (moduleKey: string, permissionKeys: string[]) => boolean;
  /** إعادة تحميل الصلاحيات */
  refetch: () => Promise<void>;
}

const PermissionsContext = createContext<PermissionsContextType | undefined>(undefined);

function flattenMatrix(items: Array<{ moduleKey: string; permissions?: Record<string, boolean> }>): PermissionsMatrix {
  const result: PermissionsMatrix = {};
  for (const item of items) {
    const key = (item.moduleKey || '').toUpperCase();
    if (!key) continue;
    result[key] = {};
    const perms = item.permissions ?? {};
    for (const [pKey, value] of Object.entries(perms)) {
      result[key][(pKey || '').toUpperCase()] = Boolean(value);
    }
  }
  return result;
}

function setCachedMatrix(roleId: number, data: PermissionsMatrix): void {
  try {
    sessionStorage.setItem(
      `${CACHE_KEY_PREFIX}${roleId}`,
      JSON.stringify({ data, ts: Date.now() })
    );
  } catch {
    /* ignore */
  }
}

export function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const { selectedBranch } = useAuth();
  const [permissionsMatrix, setPermissionsMatrix] = useState<PermissionsMatrix>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPermissions = useCallback(async () => {
    const roleId = selectedBranch?.roleId;
    if (!roleId || !Number.isInteger(roleId)) {
      setPermissionsMatrix({});
      setError(null);
      return;
    }

    try {
      sessionStorage.removeItem(`${CACHE_KEY_PREFIX}${roleId}`);
    } catch { /* ignore */ }

    setLoading(true);
    setError(null);
    try {
      const matrix = await permissionsApi.getRolePermissionsMatrix(roleId);
      const flat = flattenMatrix(matrix);
      setPermissionsMatrix(flat);
      setCachedMatrix(roleId, flat);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'فشل تحميل الصلاحيات';
      setError(msg);
      setPermissionsMatrix({});
      toast.loadError(msg);
    } finally {
      setLoading(false);
    }
  }, [selectedBranch?.roleId]);

  useEffect(() => {
    loadPermissions();
  }, [loadPermissions]);

  const hasPermission = useCallback(
    (moduleKey: string, permissionKey: string): boolean => {
      if (!moduleKey || !permissionKey) return false;
      const mod = permissionsMatrix[(moduleKey || '').toUpperCase()];
      if (!mod) return false;
      return Boolean(mod[(permissionKey || '').toUpperCase()]);
    },
    [permissionsMatrix]
  );

  const hasAny = useCallback(
    (moduleKey: string, permissionKeys: string[]): boolean => {
      return permissionKeys.some((pk) => hasPermission(moduleKey, pk));
    },
    [hasPermission]
  );

  const value = useMemo(
    () => ({
      permissionsMatrix,
      loading,
      error,
      hasPermission,
      hasAny,
      refetch: loadPermissions,
    }),
    [permissionsMatrix, loading, error, hasPermission, hasAny, loadPermissions]
  );

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  const context = useContext(PermissionsContext);
  if (context === undefined) {
    throw new Error('usePermissions must be used within a PermissionsProvider');
  }
  return context;
}
