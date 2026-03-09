/**
 * API الموظفين - lookup للمربوط بالمستخدمين
 * GET /api/Employees/lookup
 */
import { apiRequest } from '../client';

export interface EmployeeLookupItem {
  employeeId: number;
  fullName: string;
}

interface EmployeesLookupResponse {
  success: boolean;
  message: string;
  data: EmployeeLookupItem[];
  errors?: string[];
}

export const employeesApi = {
  /**
   * جلب قائمة الموظفين للعرض في القوائم (ربط مع المستخدمين)
   */
  async lookup(): Promise<EmployeeLookupItem[]> {
    const response = await apiRequest<EmployeesLookupResponse>('/Employees/lookup');
    if (!response.success || !response.data) throw new Error(response.message || 'فشل جلب قائمة الموظفين');
    return response.data;
  },
};
