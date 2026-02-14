import { companiesApi } from '../lib/api';
import type { Company, CreateCompanyData } from '../types/companies';
import { createCrudService } from './createCrudService';

/**
 * خدمة الشركات - تستخدم النمط العام createCrudService مع تحقق مخصص (الاسم العربي والإنجليزي).
 */
export function getCompaniesService(language: 'ar' | 'en') {
  return createCrudService<Company, CreateCompanyData>(
    {
      api: companiesApi,
      entityNameAr: 'الشركة',
      entityNameEn: 'Company',
      requiredField: 'companyArName',
      requiredMessageAr: 'يرجى ملء جميع الحقول المطلوبة',
      requiredMessageEn: 'Please fill all required fields',
      getId: (item) => item.companyId,
      validateForm(data, isRTL) {
        if (!data.companyArName?.trim() || !data.companyEnName?.trim()) {
          return {
            isValid: false,
            error: isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields',
          };
        }
        return { isValid: true };
      },
    },
    language
  );
}
