import { banksApi } from '../lib/api';
import type { Bank } from '../types/banks';
import { createCrudService } from './createCrudService';

export type CreateBankData = Partial<Bank>;

/**
 * خدمة البنوك - تستخدم النمط العام createCrudService مع إضافة toggleStatus.
 */
export function getBanksService(language: 'ar' | 'en') {
  const base = createCrudService<Bank, CreateBankData>(
    {
      api: banksApi,
      entityNameAr: 'البنك',
      entityNameEn: 'Bank',
      requiredField: 'bankName',
      requiredMessageAr: 'يرجى إدخال اسم البنك',
      requiredMessageEn: 'Please enter bank name',
      getId: (item) => item.bankID,
    },
    language
  );
  return {
    ...base,
    async toggleStatus(id: number): Promise<void> {
      await banksApi.toggleStatus(id);
    },
  };
}
