import { checkBooksApi, banksApi } from '../lib/api';
import type { CheckBook } from '../types/checkBooks';
import type { Bank } from '../types/banks';
import { toast } from '../components/Toast';

interface CheckBooksServiceOptions {
  language: 'ar' | 'en';
}

export class CheckBooksService {
  private isRTL: boolean;

  constructor(options: CheckBooksServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadData(): Promise<{ checkBooks: CheckBook[]; banks: Bank[] }> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
    }
    const [checkBooksData, banksData] = await Promise.all([
      checkBooksApi.getAll(),
      banksApi.getAll().catch(() => []),
    ]);
    const checkBooks = checkBooksData.map((cb) => ({
      ...cb,
      remainingChecks: cb.endCheckNumber - cb.currentCheckNumber + 1,
    }));
    return { checkBooks, banks: banksData };
  }

  async create(data: Partial<CheckBook>): Promise<CheckBook> {
    const created = await checkBooksApi.create(data);
    toast.addSuccess(this.isRTL ? 'دفتر الشيكات' : 'Check Book');
    return created;
  }

  async update(id: number, data: Partial<CheckBook>): Promise<CheckBook> {
    const updated = await checkBooksApi.update(id, data);
    toast.updateSuccess(this.isRTL ? 'دفتر الشيكات' : 'Check Book');
    return updated;
  }

  async delete(id: number): Promise<void> {
    await checkBooksApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'دفتر الشيكات' : 'Check Book');
  }

  async toggleStatus(id: number): Promise<void> {
    await checkBooksApi.toggleStatus(id);
  }

  validateForm(data: Partial<CheckBook>): { isValid: boolean; error?: string } {
    if (!data.bankAccountID || data.bankAccountID === 0) {
      return { isValid: false, error: this.isRTL ? 'يجب اختيار الحساب البنكي' : 'Please select bank account' };
    }
    const start = data.startCheckNumber ?? 0;
    const end = data.endCheckNumber ?? 0;
    if (start >= end) {
      return {
        isValid: false,
        error: this.isRTL ? 'رقم الشيك الأخير يجب أن يكون أكبر من رقم الشيك الأول' : 'End check number must be greater than start check number',
      };
    }
    return { isValid: true };
  }
}
