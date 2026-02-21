/**
 * API أنواع الصلاحيات - Permissions (Permission Types)
 * GET /api/Permissions
 * GET /api/Permissions/{id}
 * GET /api/Permissions/key/{key}
 */
import { apiRequest } from '../client';
import type { ApiResponse } from '../client';

/** عنصر صلاحية من الـ API */
export interface ApiPermission {
  permissionId: number;
  permissionKey: string;
  description: string;
}

interface PermissionsListResponse {
  success: boolean;
  message: string;
  data: ApiPermission[];
}

interface PermissionSingleResponse {
  success: boolean;
  message: string;
  data: ApiPermission;
  errors?: string[];
}

/** بيانات إنشاء صلاحية */
export interface CreatePermissionData {
  permissionKey: string;
  description: string;
}

/** بيانات تحديث صلاحية */
export interface UpdatePermissionData extends CreatePermissionData {
  permissionId: number;
}

/** عنصر مصفوفة صلاحيات دور (وحدة + صلاحياتها بالمفتاح) */
export interface RolePermissionMatrixItem {
  moduleId: number;
  moduleName: string;
  moduleKey: string;
  permissions: Record<string, boolean>;
}

export const permissionsApi = {
  /**
   * جلب جميع أنواع الصلاحيات
   * GET https://localhost:7209/api/Permissions
   */
  async getAll(): Promise<ApiPermission[]> {
    const response = await apiRequest<PermissionsListResponse>('/Permissions');
    if (!response.success || !response.data) {
      throw new Error((response as { message?: string }).message || 'فشل جلب الصلاحيات');
    }
    return response.data;
  },

  /**
   * جلب صلاحية بالمعرّف
   * GET https://localhost:7209/api/Permissions/{id}
   */
  async getById(id: number): Promise<ApiPermission> {
    const response = await apiRequest<PermissionSingleResponse>(`/Permissions/${id}`);
    if (!response.success || !response.data) {
      throw new Error((response as { message?: string }).message || 'فشل جلب الصلاحية');
    }
    return response.data;
  },

  /**
   * جلب صلاحية بالمفتاح
   * GET https://localhost:7209/api/Permissions/key/{key}
   */
  async getByKey(key: string): Promise<ApiPermission> {
    const response = await apiRequest<PermissionSingleResponse>(`/Permissions/key/${encodeURIComponent(key)}`);
    if (!response.success || !response.data) {
      throw new Error((response as { message?: string }).message || 'فشل جلب الصلاحية');
    }
    return response.data;
  },

  /**
   * إنشاء صلاحية جديدة (عند دعم الـ API)
   * POST /api/Permissions
   */
  async create(data: CreatePermissionData): Promise<ApiPermission> {
    const response = await apiRequest<PermissionSingleResponse>('/Permissions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!response.success || !response.data) {
      throw new Error((response as { message?: string }).message || 'فشل إنشاء الصلاحية');
    }
    return response.data;
  },

  /**
   * تحديث صلاحية (عند دعم الـ API)
   * PUT /api/Permissions/{id}
   */
  async update(data: UpdatePermissionData): Promise<ApiPermission> {
    const response = await apiRequest<PermissionSingleResponse>(`/Permissions/${data.permissionId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!response.success || !response.data) {
      throw new Error((response as { message?: string }).message || 'فشل تحديث الصلاحية');
    }
    return response.data;
  },

  /**
   * حذف صلاحية (عند دعم الـ API)
   * DELETE /api/Permissions/{id}
   */
  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<null>>(`/Permissions/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error((response as { message?: string }).message || 'فشل حذف الصلاحية');
    }
  },

  // ========== صلاحيات الأدوار (Role Permissions) ==========

  /**
   * مصفوفة صلاحيات دور - GET /api/Permissions/roles/{roleId}/matrix
   * تُرجع مصفوفة وحدات مع صلاحيات كل وحدة (مفاتيح الصلاحية: ADD, EDIT, DELETE, ...)
   */
  async getRolePermissionsMatrix(roleId: number): Promise<RolePermissionMatrixItem[]> {
    const response = await apiRequest<unknown>(`/Permissions/roles/${roleId}/matrix`);
    let data: RolePermissionMatrixItem[] | null = null;

    if (Array.isArray(response)) {
      data = response as RolePermissionMatrixItem[];
    } else if (response && typeof response === 'object') {
      const obj = response as Record<string, unknown>;
      // استجابة مغلّفة: data / matrix / result / items (أو PascalCase من C#: Data, Matrix)
      const candidate =
        obj.data ?? obj.matrix ?? obj.result ?? obj.items ?? obj['Data'] ?? obj['Matrix'];
      if (Array.isArray(candidate)) {
        data = candidate as RolePermissionMatrixItem[];
      } else if (candidate && typeof candidate === 'object') {
        const inner = candidate as Record<string, unknown>;
        // الـ API يرجع أحياناً { data: { roleId, roleName, modules: [...] } } — المصفوفة داخل data.modules
        const innerArr =
          inner.modules ?? inner['Modules'] ??
          inner.data ?? inner.matrix ?? inner.value ?? inner.items ?? inner['Data'] ?? inner['Matrix'];
        if (Array.isArray(innerArr)) data = innerArr as RolePermissionMatrixItem[];
      }
      // إن كان الرد كائناً واحداً (عنصر واحد) يحتوي moduleId و permissions
      if (!data && typeof obj.moduleId === 'number' && obj.permissions && typeof obj.permissions === 'object') {
        data = [response as RolePermissionMatrixItem];
      }
      // البحث عن أي مصفوفة ضمن مفاتيح الاستجابة (لأي شكل يرجع به الـ API)
      if (!data && typeof obj === 'object') {
        for (const key of Object.keys(obj)) {
          const val = (obj as Record<string, unknown>)[key];
          if (!Array.isArray(val)) continue;
          if (val.length === 0) {
            data = val as RolePermissionMatrixItem[];
            break;
          }
          const first = val[0];
          if (first != null && typeof first === 'object' && 'moduleId' in (first as object) && 'permissions' in (first as object)) {
            data = val as RolePermissionMatrixItem[];
            break;
          }
        }
      }
    }

    if (!data || !Array.isArray(data)) {
      throw new Error('فشل جلب صلاحيات الدور: الاستجابة لا تحتوي على مصفوفة الصلاحيات');
    }
    return data;
  },

  /** تعيين صلاحية واحدة لدور على وحدة - POST /api/Permissions/roles/set */
  async setRolePermission(data: { roleId: number; moduleId: number; permissionId: number; isAllowed: boolean }): Promise<void> {
    const response = await apiRequest<{ success?: boolean; message?: string }>('/Permissions/roles/set', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!(response as { success?: boolean }).success) {
      throw new Error((response as { message?: string }).message || 'فشل تعيين الصلاحية');
    }
  },

  /**
   * تعيين صلاحيات دور (عدة عناصر) عبر استدعاء POST /api/Permissions/roles/set لكل عنصر.
   * شكل كل طلب: { roleId, moduleId, permissionId, isAllowed } كما في Swagger.
   */
  async setRolePermissionsBulk(
    items: Array<{ roleId: number; moduleId: number; permissionId: number; isAllowed: boolean }>
  ): Promise<void> {
    const valid = items.filter(
      (x) =>
        Number.isInteger(x.roleId) &&
        Number.isInteger(x.moduleId) &&
        Number.isInteger(x.permissionId) &&
        x.roleId > 0 &&
        x.moduleId > 0 &&
        x.permissionId > 0
    );
    for (const item of valid) {
      await this.setRolePermission(item);
    }
  },
};
