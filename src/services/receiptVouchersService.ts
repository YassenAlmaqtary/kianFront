import { receiptVouchersApi } from '../lib/api';
import type { ReceiptVoucher } from '../types/receiptVouchers';
import { toast } from '../components/Toast';

interface ReceiptVouchersServiceOptions {
  language: 'ar' | 'en';
}

export class ReceiptVouchersService {
  private isRTL: boolean;

  constructor(options: ReceiptVouchersServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(): Promise<ReceiptVoucher[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً.' : 'Please login first.');
    const data = await receiptVouchersApi.getAll();
    return Array.isArray(data) ? data : [];
  }

  async delete(id: number): Promise<void> {
    await receiptVouchersApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'سند القبض' : 'Receipt Voucher');
  }

  async approve(id: number): Promise<void> {
    await receiptVouchersApi.approve(id);
  }
}
