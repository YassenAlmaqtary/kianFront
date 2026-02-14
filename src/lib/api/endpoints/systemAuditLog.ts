/**
 * API سجل تدقيق النظام - GET /SystemAuditLog
 */
import { apiRequest } from '../client';

export interface PagedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface SystemAuditLogDto {
  auditId: number;
  tableName: string;
  tableDisplayName?: string;
  recordId: string;
  actionType: string;
  oldValues?: string;
  newValues?: string;
  performedAt: string;
  performedByUserId: number;
  performedByUserName?: string;
  sourcePlatform: number;
  performedFromIP?: string;
  performedFromDevice?: string;
}

export interface SystemAuditLogResponse {
  success: boolean;
  message: string;
  data: PagedResponse<SystemAuditLogDto>;
  errors?: string[];
}

export interface SystemAuditLogDetailResponse {
  success: boolean;
  message: string;
  data: SystemAuditLogDto;
  errors?: string[];
}

export const systemAuditLogApi = {
  async getPaged(
    pageNumber: number = 1,
    pageSize: number = 10,
    searchTerm?: string,
    tableName?: string,
    actionType?: string
  ): Promise<PagedResponse<SystemAuditLogDto>> {
    const params = new URLSearchParams();
    params.append('pageNumber', pageNumber.toString());
    params.append('pageSize', pageSize.toString());
    if (searchTerm) params.append('searchTerm', searchTerm);
    if (tableName) params.append('tableName', tableName);
    if (actionType) params.append('actionType', actionType);
    const response = await apiRequest<SystemAuditLogResponse>(`/SystemAuditLog?${params.toString()}`);
    if (response.success && response.data) return response.data;
    throw new Error(response.message || 'فشل جلب سجلات التدقيق');
  },

  async getById(id: number): Promise<SystemAuditLogDto> {
    const response = await apiRequest<SystemAuditLogDetailResponse>(`/SystemAuditLog/${id}`);
    if (response.success && response.data) return response.data;
    throw new Error(response.message || 'فشل جلب تفاصيل السجل');
  },
};
