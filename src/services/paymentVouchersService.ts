import { paymentVouchersApi } from '../lib/api';
import type { PaymentVoucher } from '../types/paymentVouchers';
import { toast } from '../components/Toast';

interface PaymentVouchersServiceOptions {
  language: 'ar' | 'en';
}

export class PaymentVouchersService {
  private isRTL: boolean;

  constructor(options: PaymentVouchersServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(): Promise<PaymentVoucher[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً.' : 'Please login first.');
    const data = await paymentVouchersApi.getAll();
    return Array.isArray(data) ? data : [];
  }

  async delete(id: number): Promise<void> {
    await paymentVouchersApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'سند الصرف' : 'Payment Voucher');
  }

  async approve(id: number): Promise<void> {
    await paymentVouchersApi.approve(id);
  }
}
