/**
 * API قيود اليومية - GET/POST/PUT/DELETE /JournalEntries
 */
import { apiRequest } from '../client';

export interface JournalEntryDetail {
  id?: number;
  entryId?: number;
  accCode: number;
  debit?: number;
  credit?: number;
  description?: string;
  costCenterId?: number;
  branchId?: number;
  isTaxable?: boolean;
  accId?: number;
  currencyId?: number;
  amountInCurrency?: number;
  amountInLocalCurrency?: number;
  exchangeRate?: number;
  taxSetupId?: number;
}

export interface JournalEntryHeader {
  entryId: number;
  id?: number;
  entryDate?: string;
  status?: number;
  userId?: string;
  referenceId?: number;
  dateCreated?: string;
  branchId?: number;
  periodId?: number;
  isClosingEntry: boolean;
  isAdjusted: boolean;
  journalTypeId?: number;
  datePosted?: string;
  postedBy?: string;
  isReversingEntry: boolean;
  originalEntryId?: number;
  details: JournalEntryDetail[];
  totalDebit?: number;
  totalCredit?: number;
  isBalanced?: boolean;
}

export interface CreateJournalEntryData {
  entryId: number;
  entryDate?: string;
  status?: number;
  userId?: string;
  referenceId?: number;
  branchId?: number;
  periodId?: number;
  isClosingEntry?: boolean;
  isAdjusted?: boolean;
  journalTypeId?: number;
  isReversingEntry?: boolean;
  originalEntryId?: number;
  details: JournalEntryDetail[];
}

export const journalEntriesApi = {
  async getAll(): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>('/JournalEntries');
  },
  async getById(id: number): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}`);
  },
  async getByPeriod(periodId: number): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>(`/JournalEntries/period/${periodId}`);
  },
  async getByBranch(branchId: number): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>(`/JournalEntries/branch/${branchId}`);
  },
  async getPosted(): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>('/JournalEntries/posted');
  },
  async getUnposted(): Promise<JournalEntryHeader[]> {
    return apiRequest<JournalEntryHeader[]>('/JournalEntries/unposted');
  },
  async create(data: CreateJournalEntryData): Promise<JournalEntryHeader> {
    const payload = {
      ...data,
      details: data.details.map(d => ({ ...d, debit: d.debit || 0, credit: d.credit || 0 })),
    };
    return apiRequest<JournalEntryHeader>('/JournalEntries', { method: 'POST', body: JSON.stringify(payload) });
  },
  async update(id: number, data: CreateJournalEntryData): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
  async delete(id: number): Promise<void> {
    return apiRequest<void>(`/JournalEntries/${id}`, { method: 'DELETE' });
  },
  async post(id: number, postedBy: string): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}/post`, {
      method: 'POST',
      body: JSON.stringify(postedBy),
      headers: { 'Content-Type': 'application/json' },
    });
  },
  async reverse(id: number, userId: string): Promise<JournalEntryHeader> {
    return apiRequest<JournalEntryHeader>(`/JournalEntries/${id}/reverse`, {
      method: 'POST',
      body: JSON.stringify(userId),
      headers: { 'Content-Type': 'application/json' },
    });
  },
  async getNextNumber(): Promise<number> {
    return apiRequest<number>('/JournalEntries/next-number');
  },
};
