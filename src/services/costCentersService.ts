import { costCentersApi, branchesApi } from '../lib/api';
import type { CostCenter, CreateCostCenterData } from '../types/costCenters';
import type { Branch } from '../types/branches';
import { toast } from '../components/Toast';

interface CostCentersServiceOptions {
  language: 'ar' | 'en';
}

export class CostCentersService {
  private isRTL: boolean;

  constructor(options: CostCentersServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(): Promise<CostCenter[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(
        this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.'
      );
    }
    return costCentersApi.getAll();
  }

  async loadBranches(): Promise<Branch[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) return [];
    return branchesApi.getAll();
  }

  async create(data: CreateCostCenterData): Promise<CostCenter> {
    const created = await costCentersApi.create(data);
    toast.addSuccess(this.isRTL ? 'مركز التكلفة' : 'Cost Center');
    return created;
  }

  async update(id: number, data: CreateCostCenterData): Promise<CostCenter> {
    const updated = await costCentersApi.update(id, data);
    toast.updateSuccess(this.isRTL ? 'مركز التكلفة' : 'Cost Center');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await costCentersApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'مركز التكلفة' : 'Cost Center');
  }

  validateForm(data: CreateCostCenterData): { isValid: boolean; error?: string } {
    if (!data.costCenterCode?.trim()) {
      return { isValid: false, error: this.isRTL ? 'كود المركز مطلوب' : 'Center code is required' };
    }
    if (!data.costCenterName?.trim()) {
      return { isValid: false, error: this.isRTL ? 'اسم المركز مطلوب' : 'Center name is required' };
    }
    if (!data.branchId || data.branchId === 0) {
      return { isValid: false, error: this.isRTL ? 'الفرع مطلوب' : 'Branch is required' };
    }
    return { isValid: true };
  }
}
