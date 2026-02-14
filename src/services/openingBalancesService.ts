import { openingBalancesApi } from '../lib/api';
import type { OpeningBalanceDto } from '../types/openingBalances';
import { toast } from '../components/Toast';

interface OpeningBalancesServiceOptions {
  language: 'ar' | 'en';
}

export class OpeningBalancesService {
  private isRTL: boolean;

  constructor(options: OpeningBalancesServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(): Promise<OpeningBalanceDto[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(
        this.isRTL ? 'يجب تسجيل الدخول أولاً.' : 'Please login first.'
      );
    }
    const data = await openingBalancesApi.getAll();
    return data ?? [];
  }

  async delete(id: number): Promise<void> {
    await openingBalancesApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'الرصيد الافتتاحي' : 'Opening Balance');
  }

  async post(id: number): Promise<void> {
    await openingBalancesApi.post(id);
  }
}
