import { branchesApi } from '../lib/api';
import type { Branch, CreateBranchData } from '../lib/api';
import { createCrudService } from './createCrudService';

/**
 * خدمة الفروع - تستخدم النمط العام createCrudService لتقليل التكرار.
 */
export function getBranchesService(language: 'ar' | 'en') {
  return createCrudService<Branch, CreateBranchData>(
    {
      api: branchesApi,
      entityNameAr: 'الفرع',
      entityNameEn: 'Branch',
      requiredField: 'branchName',
      requiredMessageAr: 'يرجى إدخال اسم الفرع',
      requiredMessageEn: 'Please enter branch name',
      getId: (item) => item.id ?? item.branchId,
    },
    language
  );
}
