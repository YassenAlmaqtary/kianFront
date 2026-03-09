import { useCallback } from 'react';
import { usePermissions } from '../contexts/PermissionsContext';
import { getModuleKey } from '../config/permissionKeys';

/**
 * Hook للتحقق من صلاحية على وحدة
 * @param screenId معرف الشاشة (مثل 'users', 'branches') أو moduleKey مباشرة
 * @param permissionKey مفتاح الصلاحية (VIEW, ADD, EDIT, DELETE)
 * @returns { allowed, loading }
 */
export function usePermission(screenIdOrModuleKey: string, permissionKey: string) {
  const { hasPermission, loading } = usePermissions();
  const moduleKey = getModuleKey(screenIdOrModuleKey);
  const allowed = hasPermission(moduleKey, permissionKey);
  return { allowed: Boolean(allowed), loading };
}

/**
 * Hook للتحقق من وجود أي صلاحية من القائمة
 */
export function useHasAnyPermission(screenIdOrModuleKey: string, permissionKeys: string[]) {
  const { hasAny, loading } = usePermissions();
  const moduleKey = getModuleKey(screenIdOrModuleKey);
  const allowed = hasAny(moduleKey, permissionKeys);
  return { allowed: Boolean(allowed), loading };
}
