/**
 * API أنواع القيود - GET /JournalTypes
 */
import { apiRequest } from '../client';

export interface JournalType {
  journalTypeId: number;
  code: string;
  name: string;
  isSystem: boolean;
  isActive: boolean;
}

export const journalTypesApi = {
  async getAll(): Promise<JournalType[]> {
    return apiRequest<JournalType[]>('/JournalTypes');
  },
  async getActive(): Promise<JournalType[]> {
    return apiRequest<JournalType[]>('/JournalTypes/active');
  },
};
