import { storesApi, branchesApi, usersApi } from '../lib/api';
import type { Store, CreateStoreData } from '../types/stores';
import type { Branch } from '../types/branches';
import type { ApiUser } from '../lib/api';
import { toast } from '../components/Toast';

interface StoresServiceOptions {
  language: 'ar' | 'en';
}

export class StoresService {
  private isRTL: boolean;

  constructor(options: StoresServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadData(): Promise<{ stores: Store[]; branches: Branch[]; users: ApiUser[] }> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
    }
    const [storesData, branchesData, usersData] = await Promise.all([
      storesApi.getAll(),
      branchesApi.getAll().catch(() => []),
      usersApi.getAll().catch(() => []),
    ]);
    return { stores: storesData, branches: branchesData, users: usersData };
  }

  async create(data: CreateStoreData): Promise<Store> {
    const created = await storesApi.create(data);
    toast.addSuccess(this.isRTL ? 'المخزن' : 'Store');
    return created;
  }

  async update(id: number, data: CreateStoreData): Promise<Store> {
    const updated = await storesApi.update(id, data);
    toast.updateSuccess(this.isRTL ? 'المخزن' : 'Store');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await storesApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'المخزن' : 'Store');
  }

  getBranchName(branchId: number, branches: Branch[]): string {
    const branch = branches.find((b) => b.branchId === branchId || (b as { id?: number }).id === branchId);
    return branch ? branch.branchName : (this.isRTL ? 'غير محدد' : 'Not specified');
  }

  getUserName(userId: number, users: ApiUser[]): string {
    const user = users.find((u) => u.userId === userId);
    return user ? user.userName : (this.isRTL ? 'غير محدد' : 'Not specified');
  }

  validateForm(data: CreateStoreData): { isValid: boolean; error?: string } {
    if (!data.storeName?.trim() || !data.locationStore?.trim()) {
      return { isValid: false, error: this.isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields' };
    }
    if (!data.branchId || data.branchId === 0) {
      return { isValid: false, error: this.isRTL ? 'يرجى اختيار الفرع' : 'Please select a branch' };
    }
    if (!data.userId || data.userId === 0) {
      return { isValid: false, error: this.isRTL ? 'يرجى اختيار المستخدم' : 'Please select a user' };
    }
    return { isValid: true };
  }
}
