/**
 * API أنواع الدفع - GET/POST/PUT/DELETE /PaymentTypes
 */
import { apiRequest, type ApiResponse } from '../client';

export interface PaymentType {
  paymentTypeId: number;
  paymentTypeName: string;
  defaultAccountId?: number;
}

export interface CreatePaymentTypeData {
  paymentTypeName: string;
  defaultAccountId?: number;
}

export interface UpdatePaymentTypeData extends CreatePaymentTypeData {
  paymentTypeId: number;
}

interface PaymentTypeListResponse {
  success: boolean;
  message: string;
  data: PaymentType[];
  errors: string[];
}

interface PaymentTypeCreateResponse {
  success: boolean;
  message: string;
  data: PaymentType;
  errors: string[];
}

interface PaymentTypeUpdateResponse {
  success: boolean;
  message: string;
  data: PaymentType;
  errors: string[];
}

export const paymentTypesApi = {
  async getAll(): Promise<PaymentType[]> {
    const response = await apiRequest<ApiResponse<PaymentType[]> | PaymentTypeListResponse>('/PaymentTypes');
    if (response && 'data' in response && Array.isArray(response.data)) return response.data;
    if (Array.isArray(response)) return response;
    return [];
  },
  async getById(id: number): Promise<PaymentType> {
    const response = await apiRequest<ApiResponse<PaymentType>>(`/PaymentTypes/${id}`);
    if (response && response.data) return response.data;
    throw new Error('Payment type not found');
  },
  async create(data: CreatePaymentTypeData): Promise<PaymentType> {
    const response = await apiRequest<ApiResponse<PaymentType> | PaymentTypeCreateResponse>('/PaymentTypes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (response && 'data' in response) return response.data;
    throw new Error('Failed to create payment type');
  },
  async update(id: number, data: CreatePaymentTypeData): Promise<PaymentType> {
    const response = await apiRequest<ApiResponse<PaymentType> | PaymentTypeUpdateResponse>(`/PaymentTypes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (response && 'data' in response) return response.data;
    throw new Error('Failed to update payment type');
  },
  async delete(id: number): Promise<void> {
    await apiRequest<ApiResponse<object>>(`/PaymentTypes/${id}`, { method: 'DELETE' });
  },
};
