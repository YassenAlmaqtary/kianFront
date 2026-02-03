/**
 * API العملاء - /customers
 */
import { apiRequest } from '../client';

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  organization_id: string;
}

export const customersApi = {
  async getAll(organization_id?: string): Promise<Customer[]> {
    const params = new URLSearchParams();
    if (organization_id) params.append('organization_id', organization_id);
    const query = params.toString();
    return apiRequest<Customer[]>(`/customers${query ? `?${query}` : ''}`);
  },
};
