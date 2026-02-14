/**
 * API أنواع المراجع - GET /ReferenceTypes
 */
import { apiRequest } from '../client';

export interface ReferenceType {
  referenceId: number;
  referenceName: string;
}

export const referenceTypesApi = {
  async getAll(): Promise<ReferenceType[]> {
    return apiRequest<ReferenceType[]>('/ReferenceTypes');
  },
};
