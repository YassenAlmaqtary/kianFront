import React from 'react';
import { usePermissions } from '../contexts/PermissionsContext';
import { getModuleKey } from '../config/permissionKeys';

interface PermissionGateProps {
  /** معرف الشاشة أو moduleKey */
  moduleKey: string;
  /** صلاحية واحدة مطلوبة */
  permissionKey?: string;
  /** أو عدة صلاحيات (يكفي وجود إحداها) */
  permissionKeys?: string[];
  /** المحتوى الذي يُعرض عند توفر الصلاحية */
  children: React.ReactNode;
  /** محتوى بديل عند عدم توفر الصلاحية (إن لم يُحدد يُخفى المحتوى) */
  fallback?: React.ReactNode;
}

/**
 * يحيط المحتوى ويُظهره فقط عند توفر الصلاحية المطلوبة
 * يُستخدم لإخفاء أزرار أو أقسام حسب صلاحيات الدور
 */
export function PermissionGate({
  moduleKey,
  permissionKey,
  permissionKeys,
  children,
  fallback = null,
}: PermissionGateProps) {
  const { hasPermission, hasAny, loading } = usePermissions();
  const modKey = getModuleKey(moduleKey);

  if (loading) {
    return fallback;
  }

  let allowed = false;
  if (permissionKey) {
    allowed = hasPermission(modKey, permissionKey);
  } else if (permissionKeys?.length) {
    allowed = hasAny(modKey, permissionKeys);
  }

  if (allowed) return <>{children}</>;
  return <>{fallback}</>;
}
