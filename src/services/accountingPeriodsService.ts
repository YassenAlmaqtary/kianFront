import { accountingPeriodsApi } from '../lib/api';
import type { AccountingPeriod, CreateAccountingPeriodData } from '../types/accountingPeriods';
import { toast } from '../components/Toast';

interface AccountingPeriodsServiceOptions {
  language: 'ar' | 'en';
}

export class AccountingPeriodsService {
  private isRTL: boolean;

  constructor(options: AccountingPeriodsServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(): Promise<AccountingPeriod[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
    }
    return accountingPeriodsApi.getAll();
  }

  async create(data: CreateAccountingPeriodData): Promise<AccountingPeriod> {
    const startDateObj = new Date(data.startDate);
    const cleanData: CreateAccountingPeriodData = {
      periodName: data.periodName.trim(),
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      isClosed: data.isClosed !== undefined ? data.isClosed : false,
      fiscalYear: startDateObj.getFullYear(),
    };
    const created = await accountingPeriodsApi.create(cleanData);
    toast.addSuccess(this.isRTL ? 'الفترة المحاسبية' : 'Accounting Period');
    return created;
  }

  async update(id: number, data: CreateAccountingPeriodData): Promise<AccountingPeriod> {
    if (id === undefined || id === null) {
      throw new Error(this.isRTL ? 'معرف الفترة المالية غير موجود' : 'Accounting period ID not found');
    }
    const startDateObj = new Date(data.startDate);
    const cleanData: CreateAccountingPeriodData = {
      periodName: data.periodName.trim(),
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      isClosed: data.isClosed !== undefined ? data.isClosed : false,
      fiscalYear: startDateObj.getFullYear(),
    };
    const updated = await accountingPeriodsApi.update(id, cleanData);
    toast.updateSuccess(this.isRTL ? 'الفترة المحاسبية' : 'Accounting Period');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await accountingPeriodsApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'الفترة المحاسبية' : 'Accounting Period');
  }

  validateForm(data: CreateAccountingPeriodData): { isValid: boolean; error?: string } {
    if (!data.periodName?.trim() || !data.startDate || !data.endDate) {
      return { isValid: false, error: this.isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields' };
    }
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    if (endDate <= startDate) {
      return {
        isValid: false,
        error: this.isRTL
          ? 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية (لا يمكن أن يكونا متساويين)'
          : 'End date must be after start date (cannot be equal)',
      };
    }
    return { isValid: true };
  }
}
