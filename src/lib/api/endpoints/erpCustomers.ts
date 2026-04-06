/**
 * API عملاء ERP — قائمة العملاء GET /Customers
 */
import { apiRequest } from '../client';

export interface ErpCustomer {
  customerId: number;
  customerName: string;
  customerNameEn: string;
  address: string;
  phone: string;
  taxNumber: string;
  crNumber: string;
  creditLimit: number;
  notes: string;
  isActive: boolean;
  dateCreated: string;
  groupId: number | null;
  groupName: string;
  salesmanId: number | null;
  salesmanName: string;
  accountId: number | null;
  accountCode: number | null;
  /** قد يُضاف لاحقاً من الـ API */
  fileNumber?: string | null;
}

/** جسم الإنشاء/التعديل — يطابق Swagger POST/PUT */
export interface CreateErpCustomerData {
  customerName: string;
  customerNameEn: string;
  address: string;
  phone: string;
  taxNumber: string;
  crNumber: string;
  creditLimit: number;
  notes: string;
  isActive: boolean;
  groupId: number;
  salesmanId: number;
  accountId: number;
  accountCode: number;
}

interface CustomerListResponse {
  success: boolean;
  message: string;
  data: ErpCustomer[];
  errors?: string[];
}

interface CustomerSingleResponse {
  success: boolean;
  message: string;
  data: ErpCustomer;
  errors?: string[];
}

function unwrapList(response: unknown): ErpCustomer[] {
  if (Array.isArray(response)) return response;
  if (response && typeof response === 'object' && 'data' in response) {
    const list = response as CustomerListResponse;
    if (!list.success) {
      throw new Error(list.message || 'فشل جلب قائمة العملاء');
    }
    return list.data ?? [];
  }
  return [];
}

function unwrapSingle(response: unknown): ErpCustomer {
  if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
    const single = response as CustomerSingleResponse;
    if (!single.success) {
      throw new Error(single.message || 'فشلت العملية');
    }
    const d = single.data as unknown;
    if (d && typeof d === 'object' && 'customerId' in (d as object)) {
      return d as ErpCustomer;
    }
    throw new Error(single.message || 'استجابة غير صالحة من الخادم');
  }
  return response as ErpCustomer;
}

function assertOkEnvelope(response: unknown, failAr: string): void {
  if (response && typeof response === 'object' && 'success' in response) {
    const r = response as { success: boolean; message?: string };
    if (r.success === false) {
      throw new Error(r.message || failAr);
    }
  }
}

function buildJsonBody(data: CreateErpCustomerData): Record<string, unknown> {
  return {
    customerName: data.customerName,
    customerNameEn: data.customerNameEn,
    address: data.address,
    phone: data.phone,
    taxNumber: data.taxNumber,
    crNumber: data.crNumber,
    creditLimit: Number(data.creditLimit) || 0,
    notes: data.notes,
    isActive: data.isActive,
    groupId: data.groupId ?? 0,
    salesmanId: data.salesmanId ?? 0,
    accountId: data.accountId ?? 0,
    accountCode: data.accountCode ?? 0,
  };
}

export const erpCustomersApi = {
  async getAll(): Promise<ErpCustomer[]> {
    const response = await apiRequest<ErpCustomer[] | CustomerListResponse>('/Customers');
    return unwrapList(response);
  },

  async getById(id: number): Promise<ErpCustomer> {
    const response = await apiRequest<ErpCustomer | CustomerSingleResponse>(`/Customers/${id}`);
    return unwrapSingle(response);
  },

  async create(data: CreateErpCustomerData): Promise<void> {
    const response = await apiRequest<CustomerSingleResponse | Record<string, unknown>>('/Customers', {
      method: 'POST',
      body: JSON.stringify(buildJsonBody(data)),
    });
    assertOkEnvelope(response, 'فشل إنشاء العميل');
  },

  async update(id: number, data: CreateErpCustomerData): Promise<void> {
    const response = await apiRequest<CustomerSingleResponse | Record<string, unknown>>(`/Customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...buildJsonBody(data), customerId: id }),
    });
    assertOkEnvelope(response, 'فشل تحديث العميل');
  },

  async delete(id: number): Promise<void> {
    await apiRequest<void>(`/Customers/${id}`, {
      method: 'DELETE',
    });
  },
};
