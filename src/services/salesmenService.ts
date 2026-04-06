import { salesmenApi } from '../lib/api';
import type { Salesman, CreateSalesmanData } from '../types/salesmen';
import { createCrudService } from './createCrudService';

function normalizePayload(data: CreateSalesmanData): CreateSalesmanData {
  return {
    salesmanNameAr: (data.salesmanNameAr ?? '').trim(),
    salesmanNameEn: (data.salesmanNameEn ?? '').trim(),
    phone: (data.phone ?? '').trim(),
    commissionRate: Number(data.commissionRate) || 0,
    isActive: data.isActive !== false,
  };
}

export function getSalesmenService(language: 'ar' | 'en') {
  return createCrudService<Salesman, CreateSalesmanData>(
    {
      api: salesmenApi,
      entityNameAr: 'المندوب',
      entityNameEn: 'Sales rep',
      getId: (item) => item.salesmanId,
      validateForm: (data, isRTL) => {
        const ar = (data.salesmanNameAr ?? '').trim();
        const en = (data.salesmanNameEn ?? '').trim();
        if (!ar && !en) {
          return {
            isValid: false,
            error: isRTL
              ? 'أدخل اسم المندوب بالعربية أو الإنجليزية'
              : 'Enter the name in Arabic or English',
          };
        }
        return { isValid: true };
      },
      prepareCreate: (data) => normalizePayload(data),
      prepareUpdate: (id, data) => ({ ...normalizePayload(data), salesmanId: id }),
    },
    language
  );
}
