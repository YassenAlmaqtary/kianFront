import { journalEntriesApi } from '../lib/api';
import type { JournalEntryHeader } from '../types/journalEntries';
import { toast } from '../components/Toast';

interface JournalEntriesServiceOptions {
  language: 'ar' | 'en';
}

export type JournalEntriesFilter = 'all' | 'posted' | 'unposted';

export class JournalEntriesService {
  private isRTL: boolean;

  constructor(options: JournalEntriesServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  async loadAll(filter: JournalEntriesFilter): Promise<JournalEntryHeader[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) throw new Error(this.isRTL ? 'يجب تسجيل الدخول أولاً.' : 'Please login first.');
    if (filter === 'posted') return journalEntriesApi.getPosted();
    if (filter === 'unposted') return journalEntriesApi.getUnposted();
    return journalEntriesApi.getAll();
  }

  async delete(id: number): Promise<void> {
    await journalEntriesApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'القيد' : 'Entry');
  }

  async post(id: number, postedBy: string): Promise<void> {
    await journalEntriesApi.post(id, postedBy);
  }

  async reverse(id: number, userId: string): Promise<void> {
    await journalEntriesApi.reverse(id, userId);
  }
}
