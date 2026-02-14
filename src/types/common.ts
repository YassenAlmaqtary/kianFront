/**
 * أنواع مشتركة تستخدم في جميع أنحاء التطبيق
 */

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}

export type Language = 'ar' | 'en';

export interface BaseEntity {
  id?: number | string;
  createdAt?: string;
  updatedAt?: string;
}
