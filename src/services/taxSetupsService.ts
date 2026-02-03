import { taxSetupsApi, accountsApi } from '../lib/api';
import type { TaxSetup, CreateTaxSetupData } from '../types/taxSetups';
import type { ApiAccount } from '../lib/api';
import { toast } from '../components/Toast';

interface TaxSetupsServiceOptions {
  language: 'ar' | 'en';
}

export class TaxSetupsService {
  private isRTL: boolean;

  constructor(options: TaxSetupsServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadData(): Promise<{ taxSetups: TaxSetup[]; accounts: ApiAccount[] }> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
    }
    const [taxSetupsData, accountsData] = await Promise.all([
      taxSetupsApi.getAll(),
      accountsApi.getAll().catch(() => []),
    ]);
    return { taxSetups: taxSetupsData, accounts: accountsData };
  }

  async create(data: CreateTaxSetupData): Promise<TaxSetup> {
    const cleanData: CreateTaxSetupData = {
      taxCode: data.taxCode.trim(),
      taxType: data.taxType,
      accountId: Number(data.accountId),
      taxRate: Number(data.taxRate),
      isActive: data.isActive !== undefined ? data.isActive : true,
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      createdBy: data.createdBy?.trim() || '',
      notes: data.notes?.trim() || '',
    };
    const created = await taxSetupsApi.create(cleanData);
    toast.addSuccess(this.isRTL ? 'إعداد الضريبة' : 'Tax Setup');
    return created;
  }

  async update(id: number, data: CreateTaxSetupData): Promise<TaxSetup> {
    const cleanData = {
      taxCode: data.taxCode.trim(),
      taxType: data.taxType,
      accountId: Number(data.accountId),
      taxRate: Number(data.taxRate),
      isActive: data.isActive !== undefined ? data.isActive : true,
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      createdBy: data.createdBy?.trim() || '',
      notes: data.notes?.trim() || '',
    };
    const updated = await taxSetupsApi.update(id, cleanData as any);
    toast.updateSuccess(this.isRTL ? 'إعداد الضريبة' : 'Tax Setup');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await taxSetupsApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'إعداد الضريبة' : 'Tax Setup');
  }

  getAccountName(accountId: number, accounts: ApiAccount[]): string {
    const account = accounts.find((a) => a.accId === accountId);
    if (account) {
      return this.isRTL ? (account.accName || account.accName2 || '') : (account.accName2 || account.accName || '');
    }
    return `${this.isRTL ? 'الحساب' : 'Account'} ${accountId}`;
  }

  validateForm(data: CreateTaxSetupData): { isValid: boolean; error?: string } {
    if (!data.taxCode?.trim()) {
      return { isValid: false, error: this.isRTL ? 'رمز الضريبة مطلوب' : 'Tax code is required' };
    }
    if (!data.accountId || data.accountId === 0) {
      return { isValid: false, error: this.isRTL ? 'الحساب مطلوب' : 'Account is required' };
    }
    if (data.taxRate === undefined || data.taxRate === null || data.taxRate < 0) {
      return { isValid: false, error: this.isRTL ? 'معدل الضريبة مطلوب ويجب أن يكون أكبر من أو يساوي صفر' : 'Tax rate is required and must be >= 0' };
    }
    if (!data.startDate?.trim() || !data.endDate?.trim()) {
      return { isValid: false, error: this.isRTL ? 'تاريخ البداية والنهاية مطلوبان' : 'Start and end date are required' };
    }
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    if (endDate <= startDate) {
      return { isValid: false, error: this.isRTL ? 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية' : 'End date must be after start date' };
    }
    return { isValid: true };
  }
}
