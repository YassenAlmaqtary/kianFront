import { productGroupsApi } from '../lib/api';
import type { ProductGroup, CreateProductGroupData } from '../types/productGroups';
import { createCrudService } from './createCrudService';

/**
 * خدمة مجموعات المنتجات - تستخدم النمط العام createCrudService.
 */
export function getProductGroupsService(language: 'ar' | 'en') {
  return createCrudService<ProductGroup, CreateProductGroupData>(
    {
      api: productGroupsApi,
      entityNameAr: 'مجموعة المنتجات',
      entityNameEn: 'Product Group',
      requiredField: 'groupName',
      requiredMessageAr: 'يرجى ملء جميع الحقول المطلوبة',
      requiredMessageEn: 'Please fill all required fields',
      getId: (item) => item.groupId,
    },
    language
  );
}
