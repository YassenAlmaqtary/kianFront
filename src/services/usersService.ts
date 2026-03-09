import { usersApi, branchesApi, employeesApi } from '../lib/api';
import type { ApiUser, CreateUserData } from '../types/users';
import type { Branch } from '../types/branches';
import type { EmployeeLookupItem } from '../lib/api/endpoints/employees';
import { toast } from '../components/Toast';

interface UsersServiceOptions {
  language: 'ar' | 'en';
}

export class UsersService {
  private isRTL: boolean;

  constructor(options: UsersServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadData(): Promise<{ users: ApiUser[]; branches: Branch[]; employees: EmployeeLookupItem[] }> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
    }
    const [usersData, branchesData, employeesData] = await Promise.all([
      usersApi.getAll(),
      branchesApi.getAll().catch(() => []),
      employeesApi.lookup().catch(() => []),
    ]);
    return { users: usersData, branches: branchesData, employees: employeesData };
  }

  async create(data: CreateUserData): Promise<ApiUser> {
    const cleanData: CreateUserData = {
      userName: data.userName.trim(),
      userPassword: data.userPassword,
      typeId: Number(data.typeId) || 0,
      stockId: Number(data.stockId) || 0,
      rb7h: Number(data.rb7h) || 0,
      branchId: Number(data.branchId) || 0,
      roleId: data.roleId !== undefined ? (data.roleId === null ? null : Number(data.roleId)) : null,
      employeeId: data.employeeId !== undefined ? (data.employeeId === null ? null : Number(data.employeeId)) : null,
    };
    const created = await usersApi.create(cleanData);
    toast.addSuccess(this.isRTL ? 'المستخدم' : 'User');
    return created;
  }

  async update(id: number, data: CreateUserData): Promise<ApiUser> {
    const cleanData: CreateUserData = {
      userName: data.userName.trim(),
      userPassword: data.userPassword,
      typeId: Number(data.typeId) || 0,
      stockId: Number(data.stockId) || 0,
      rb7h: Number(data.rb7h) || 0,
      branchId: Number(data.branchId) || 0,
      roleId: data.roleId !== undefined ? (data.roleId === null ? null : Number(data.roleId)) : null,
      employeeId: data.employeeId !== undefined ? (data.employeeId === null ? null : Number(data.employeeId)) : null,
    };
    const updated = await usersApi.update(id, cleanData);
    toast.updateSuccess(this.isRTL ? 'المستخدم' : 'User');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await usersApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'المستخدم' : 'User');
  }

  getBranchName(branchId: number, branches: Branch[]): string {
    const branch = branches.find((b) => b.branchId === branchId || (b as { id?: number }).id === branchId);
    return branch ? branch.branchName : (this.isRTL ? 'غير محدد' : 'Not specified');
  }

  getEmployeeName(employeeId: number | null | undefined, employees: EmployeeLookupItem[]): string {
    if (employeeId == null || employeeId === 0) return this.isRTL ? 'غير محدد' : 'Not specified';
    const emp = employees.find((e) => e.employeeId === employeeId);
    return emp ? emp.fullName : (this.isRTL ? 'غير محدد' : 'Not specified');
  }

  validateForm(data: CreateUserData, options?: { isEdit?: boolean }): { isValid: boolean; error?: string } {
    if (!data.userName?.trim()) {
      return { isValid: false, error: this.isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields' };
    }
    // كلمة المرور مطلوبة عند الإضافة فقط؛ عند التعديل يمكن تركها فارغة لعدم التغيير
    if (!options?.isEdit && !data.userPassword) {
      return { isValid: false, error: this.isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields' };
    }
    if (!data.branchId || data.branchId === 0) {
      return { isValid: false, error: this.isRTL ? 'يرجى اختيار الفرع' : 'Please select a branch' };
    }
    return { isValid: true };
  }
}
