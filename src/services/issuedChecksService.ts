import { issuedChecksApi } from '../lib/api';
import type { IssuedCheck } from '../types/issuedChecks';
import { toast } from '../components/Toast';

interface IssuedChecksServiceOptions {
  language: 'ar' | 'en';
}

function getUserId(): number {
  const userStr = localStorage.getItem('user_id');
  if (userStr) {
    const n = parseInt(userStr, 10);
    if (!isNaN(n)) return n;
  }
  return 1;
}

export class IssuedChecksService {
  private isRTL: boolean;

  constructor(options: IssuedChecksServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(): Promise<IssuedCheck[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(
        this.isRTL ? 'يجب تسجيل الدخول أولاً.' : 'Please login first.'
      );
    }
    const response = await issuedChecksApi.getAll();
    return response ?? [];
  }

  async delete(id: number): Promise<void> {
    await issuedChecksApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'الشيك' : 'Check');
  }

  async post(id: number): Promise<void> {
    await issuedChecksApi.post(id, getUserId());
    // toast or message - original used alert
  }

  async pay(id: number, paymentDate: string, clearingDate: string | null): Promise<void> {
    await issuedChecksApi.pay(id, paymentDate, clearingDate, getUserId());
  }

  async cancel(id: number, reason: string): Promise<void> {
    await issuedChecksApi.cancel(id, reason, getUserId());
  }

  async approve(id: number): Promise<void> {
    await issuedChecksApi.approve(id, getUserId());
  }

  getStatusLabel(status: number): string {
    const labels: Record<number, string> = {
      1: this.isRTL ? 'صادر' : 'Issued',
      2: this.isRTL ? 'مسدد' : 'Paid',
      3: this.isRTL ? 'ملغي' : 'Cancelled',
      4: this.isRTL ? 'مرتجع' : 'Bounced',
      5: this.isRTL ? 'محجوز' : 'Reserved',
    };
    return labels[status] ?? (this.isRTL ? 'غير معروف' : 'Unknown');
  }

  getStatusColor(status: number): string {
    switch (status) {
      case 1: return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 2: return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 3: return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      case 4: return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
      case 5: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  }

  getApprovalLabel(status?: number): string {
    if (!status) return '-';
    const labels: Record<number, string> = {
      1: this.isRTL ? 'معلق' : 'Pending',
      2: this.isRTL ? 'معتمد' : 'Approved',
      3: this.isRTL ? 'مرفوض' : 'Rejected',
    };
    return labels[status] ?? '-';
  }
}
