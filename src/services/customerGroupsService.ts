import { customerGroupsApi } from '../lib/api';
import type { CustomerGroup, CreateCustomerGroupData } from '../types/customerGroups';
import { createCrudService } from './createCrudService';

function normalizePayload(data: CreateCustomerGroupData): CreateCustomerGroupData {
  return {
    groupNameAr: (data.groupNameAr ?? '').trim(),
    groupNameEn: (data.groupNameEn ?? '').trim(),
    isActive: data.isActive !== false,
    accountId: Number(data.accountId) || 0,
    accountCode: Number(data.accountCode) || 0,
  };
}

export function getCustomerGroupsService(language: 'ar' | 'en') {
  return createCrudService<CustomerGroup, CreateCustomerGroupData>(
    {
      api: customerGroupsApi,
      entityNameAr: 'تصنيف العملاء',
      entityNameEn: 'Customer category',
      getId: (item) => item.groupId,
      validateForm: (data, isRTL) => {
        const ar = (data.groupNameAr ?? '').trim();
        const en = (data.groupNameEn ?? '').trim();
        if (!ar && !en) {
          return {
            isValid: false,
            error: isRTL
              ? 'أدخل اسم المجموعة بالعربية أو الإنجليزية'
              : 'Enter the group name in Arabic or English',
          };
        }
        return { isValid: true };
      },
      prepareCreate: (data) => normalizePayload(data),
      prepareUpdate: (id, data) => ({ ...normalizePayload(data), groupId: id }),
    },
    language
  );
}
