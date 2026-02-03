import { fiscalYearsApi } from '../lib/api';
import type { FiscalYear, CreateFiscalYearData } from '../types/fiscalYears';
import { toast } from '../components/Toast';

interface FiscalYearsServiceOptions {
  language: 'ar' | 'en';
}

export class FiscalYearsService {
  private isRTL: boolean;

  constructor(options: FiscalYearsServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(): Promise<FiscalYear[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
    }
    return fiscalYearsApi.getAll();
  }

  async create(data: CreateFiscalYearData): Promise<FiscalYear> {
    const cleanData: CreateFiscalYearData = {
      year: Number(data.year),
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      isClosed: data.isClosed ?? false,
      description: data.description?.trim() || null,
    };
    const created = await fiscalYearsApi.create(cleanData);
    toast.addSuccess(this.isRTL ? 'السنة المالية' : 'Fiscal Year');
    return created;
  }

  async update(id: number, data: CreateFiscalYearData): Promise<FiscalYear> {
    const cleanData: CreateFiscalYearData = {
      year: Number(data.year),
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      isClosed: data.isClosed ?? false,
      description: data.description?.trim() || null,
    };
    const updated = await fiscalYearsApi.update(id, cleanData);
    toast.updateSuccess(this.isRTL ? 'السنة المالية' : 'Fiscal Year');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await fiscalYearsApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'السنة المالية' : 'Fiscal Year');
  }

  async close(id: number): Promise<FiscalYear> {
    return fiscalYearsApi.close(id);
  }

  async reopen(id: number): Promise<FiscalYear> {
    return fiscalYearsApi.reopen(id);
  }

  validateForm(data: CreateFiscalYearData): { isValid: boolean; error?: string } {
    if (!data.year || !data.startDate || !data.endDate) {
      return { isValid: false, error: this.isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields' };
    }
    return { isValid: true };
  }
}
