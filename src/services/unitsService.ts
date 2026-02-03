import { unitsApi } from '../lib/api';
import type { Unit, CreateUnitData } from '../types/units';
import { createCrudService } from './createCrudService';

/**;
 * خدمة الوحدات - تستخدم النمط العام createCrudService مع تحضير البيانات.
 */
      export function getUnitsService(language: 'ar' | 'en') {
        return createCrudService<Unit, CreateUnitData>(
          {
            api: unitsApi,
            entityNameAr: 'الوحدة',
            entityNameEn: 'Unit',
            requiredField: 'unitName',
            requiredMessageAr: 'يرجى ملء جميع الحقول المطلوبة',
            requiredMessageEn: 'Please fill all required fields',
            getId: (item) => item.unitId,
            prepareCreate(data) {
              return {
                unitName: data.unitName.trim(),
                statusUnit: data.statusUnit !== undefined ? data.statusUnit : true,
                arrayShow: data.arrayShow !== undefined ? Number(data.arrayShow) : 0,
              };
            },
            prepareUpdate(_id, data) {
              return {
                unitName: data.unitName.trim(),
                statusUnit: data.statusUnit !== undefined ? data.statusUnit : true,
                arrayShow: data.arrayShow !== undefined ? Number(data.arrayShow) : 0,
              };
            },
          },
          language
        );
      }
