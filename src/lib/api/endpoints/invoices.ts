/**
 * API الفواتير - /invoices
 */
import { apiRequest } from '../client';

export interface Invoice {
  id: string;
  invoice_number: string;
  type: 'sale' | 'purchase';
  customer_id?: string;
  supplier_id?: string;
  total: number;
  status: string;
  created_at: string;
  items?: any[];
}

export interface CreateInvoiceData {
  organization_id: string;
  customer_id?: string;
  supplier_id?: string;
  type: 'sale' | 'purchase';
  total: number;
  items: any[];
}

export const invoicesApi = {
  async getAll(type?: string, organization_id?: string): Promise<Invoice[]> {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (organization_id) params.append('organization_id', organization_id);
    const query = params.toString();
    return apiRequest<Invoice[]>(`/invoices${query ? `?${query}` : ''}`);
  },

  async getById(id: string): Promise<Invoice> {
    return apiRequest<Invoice>(`/invoices/${id}`);
  },

  async create(data: CreateInvoiceData): Promise<{ message: string; invoice: Invoice }> {
    return apiRequest<{ message: string; invoice: Invoice }>('/invoices', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
