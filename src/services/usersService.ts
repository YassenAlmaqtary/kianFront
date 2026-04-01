import { usersApi, branchesApi, employeesApi, rolesApi, userBranchesApi } from '../lib/api';
import type { ApiRole } from '../lib/api/endpoints/roles';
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

  async loadData(): Promise<{
    users: ApiUser[];
    branches: Branch[];
    employees: EmployeeLookupItem[];
    roles: ApiRole[];
  }> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
    }
    const [usersData, branchesData, employeesData, rolesData] = await Promise.all([
      usersApi.getAll(),
      branchesApi.getAll().catch(() => []),
      employeesApi.lookup().catch(() => []),
      rolesApi.getAll().catch(() => []),
    ]);
    return { users: usersData, branches: branchesData, employees: employeesData, roles: rolesData };
  }

  async create(data: CreateUserData): Promise<ApiUser> {
    const branchId = Number(data.branchId) || 0;
    const cleanData: CreateUserData = {
      userName: data.userName.trim(),
      userPassword: data.userPassword,
      fullName: data.fullName?.trim(),
      email: data.email?.trim(),
      phone: data.phone?.trim(),
      employeeId: data.employeeId !== undefined ? (data.employeeId === null ? null : Number(data.employeeId)) : null,
      isActive: data.isActive !== false,
      branchId,
      roleId: data.roleId !== undefined ? (data.roleId === null ? null : Number(data.roleId)) : null,
    };
    const created = await usersApi.create(cleanData);
    if (
      branchId > 0 &&
      cleanData.roleId != null &&
      cleanData.roleId > 0 &&
      created.userId
    ) {
      await userBranchesApi.assign({
        userId: created.userId,
        branchId,
        roleId: cleanData.roleId,
        isDefault: true,
      });
    }
    toast.addSuccess(this.isRTL ? 'المستخدم' : 'User');
    return created;
  }

  async update(id: number, data: CreateUserData): Promise<ApiUser> {
    const cleanData: CreateUserData = {
      userName: data.userName.trim(),
      userPassword: data.userPassword,
      fullName: data.fullName?.trim(),
      email: data.email?.trim(),
      phone: data.phone?.trim(),
      employeeId: data.employeeId !== undefined ? (data.employeeId === null ? null : Number(data.employeeId)) : null,
      isActive: data.isActive !== false,
      branchId: Number(data.branchId) || 0,
      roleId: data.roleId !== undefined ? (data.roleId === null ? null : Number(data.roleId)) : null,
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
    // if (!options?.isEdit) {
    //   if (data.roleId == null || data.roleId === 0) {
    //     return {
    //       isValid: false,
    //       error: this.isRTL ? 'يرجى اختيار دور المستخدم للفرع' : 'Please select a role for the branch',
    //     };
    //   }
    // }
    return { isValid: true };
  }
}
