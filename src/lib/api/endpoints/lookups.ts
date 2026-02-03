/**
 * API القوائم المرجعية - GET /Lookups
 */
import { apiRequest } from '../client';

export interface LookupDto {
  id: number;
  name: string;
}

export interface ProductLookupDto extends LookupDto {
  barcode?: string;
}

export interface AccountLookupDto {
  accId: number;
  accCode: string;
  name: string;
  nameAr: string;
  nameEn: string;
}

export const lookupsApi = {
  async getCustomers(): Promise<LookupDto[]> {
    return apiRequest<LookupDto[]>('/Lookups/customers');
  },
  async getSuppliers(): Promise<LookupDto[]> {
    return apiRequest<LookupDto[]>('/Lookups/suppliers');
  },
  async getProducts(): Promise<ProductLookupDto[]> {
    return apiRequest<ProductLookupDto[]>('/Lookups/products');
  },
  async getAccounts(): Promise<AccountLookupDto[]> {
    return apiRequest<AccountLookupDto[]>('/accounts/lookup');
  },
};
