/**
 * API الوحدات/الشاشات - Modules (Screens Management)
 * GET /api/Modules
 * GET /api/Modules/tree
 * GET /api/Modules/root
 * GET /api/Modules/{id}
 * GET /api/Modules/key/{key}
 * POST /api/Modules
 * PUT /api/Modules/{id}
 * DELETE /api/Modules/{id}
 */
import { apiRequest } from '../client';
import type { ApiResponse } from '../client';

/** عنصر وحدة/شاشة من الـ API */
export interface ApiModule {
  moduleId: number;
  moduleName: string;
  moduleKey: string;
  parentModuleId: number | null;
  parentModuleName?: string;
  sortOrder: number;
  subModules?: ApiModule[] | string[];
}

interface ModulesListResponse {
  success?: boolean;
  message?: string;
  data: ApiModule[];
}

interface ModuleSingleResponse {
  success?: boolean;
  message?: string;
  data: ApiModule;
  errors?: string[];
}

/** بيانات إنشاء وحدة */
export interface CreateModuleData {
  moduleName: string;
  moduleKey: string;
  parentModuleId: number;
  sortOrder?: number;
}

/** بيانات تحديث وحدة (PUT لا يتضمن moduleKey في بعض الـ backends) */
export interface UpdateModuleData {
  moduleName: string;
  parentModuleId: number;
  sortOrder?: number;
}

export const modulesApi = {
  /**
   * جلب جميع الوحدات (قائمة مسطحة)
   * GET /api/Modules
   */
  async getAll(): Promise<ApiModule[]> {
    const response = await apiRequest<ModulesListResponse | ApiModule[]>('/Modules');
    const data = Array.isArray(response) ? response : (response as ModulesListResponse).data;
    if (!data || !Array.isArray(data)) {
      throw new Error((response as { message?: string }).message || 'فشل جلب الوحدات');
    }
    return data;
  },

  /**
   * جلب الشجرة (وحدات هرمية)
   * GET /api/Modules/tree
   */
  async getTree(): Promise<ApiModule[]> {
    const response = await apiRequest<ModulesListResponse | ApiModule[]>('/Modules/tree');
    const data = Array.isArray(response) ? response : (response as ModulesListResponse).data;
    if (!data || !Array.isArray(data)) {
      throw new Error((response as { message?: string }).message || 'فشل جلب شجرة الوحدات');
    }
    return data;
  },

  /**
   * جلب الوحدات الجذرية فقط
   * GET /api/Modules/root
   */
  async getRoot(): Promise<ApiModule[]> {
    const response = await apiRequest<ModulesListResponse | ApiModule[]>('/Modules/root');
    const data = Array.isArray(response) ? response : (response as ModulesListResponse).data;
    if (!data || !Array.isArray(data)) {
      throw new Error((response as { message?: string }).message || 'فشل جلب الوحدات الجذرية');
    }
    return data;
  },

  /**
   * جلب وحدة بالمعرّف
   * GET /api/Modules/{id}
   */
  async getById(id: number): Promise<ApiModule> {
    const response = await apiRequest<ModuleSingleResponse>(`/Modules/${id}`);
    if (!(response as ModuleSingleResponse).data) {
      throw new Error((response as { message?: string }).message || 'فشل جلب الوحدة');
    }
    return (response as ModuleSingleResponse).data;
  },

  /**
   * جلب وحدة بالمفتاح
   * GET /api/Modules/key/{key}
   */
  async getByKey(key: string): Promise<ApiModule> {
    const response = await apiRequest<ModuleSingleResponse>(`/Modules/key/${encodeURIComponent(key)}`);
    if (!(response as ModuleSingleResponse).data) {
      throw new Error((response as { message?: string }).message || 'فشل جلب الوحدة');
    }
    return (response as ModuleSingleResponse).data;
  },

  /**
   * إنشاء وحدة جديدة
   * POST /api/Modules
   */
  async create(data: CreateModuleData): Promise<ApiModule> {
    const payload = {
      moduleName: data.moduleName,
      moduleKey: data.moduleKey,
      parentModuleId: data.parentModuleId ?? 0,
      sortOrder: data.sortOrder ?? 0,
    };
    const response = await apiRequest<ModuleSingleResponse>('/Modules', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!(response as ModuleSingleResponse).data) {
      throw new Error((response as { message?: string }).message || 'فشل إنشاء الوحدة');
    }
    return (response as ModuleSingleResponse).data;
  },

  /**
   * تحديث وحدة
   * PUT /api/Modules/{id}
   */
  async update(id: number, data: UpdateModuleData): Promise<ApiModule> {
    const payload = {
      moduleName: data.moduleName,
      parentModuleId: data.parentModuleId ?? 0,
      sortOrder: data.sortOrder ?? 0,
    };
    const response = await apiRequest<ModuleSingleResponse>(`/Modules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!(response as ModuleSingleResponse).data) {
      throw new Error((response as { message?: string }).message || 'فشل تحديث الوحدة');
    }
    return (response as ModuleSingleResponse).data;
  },

  /**
   * حذف وحدة
   * DELETE /api/Modules/{id}
   */
  async delete(id: number): Promise<void> {
    const response = await apiRequest<ApiResponse<boolean>>(`/Modules/${id}`, {
      method: 'DELETE',
    });
    if (!(response as { success?: boolean }).success) {
      throw new Error((response as { message?: string }).message || 'فشل حذف الوحدة');
    }
  },
};
