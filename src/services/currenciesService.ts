import { currenciesApi } from '../lib/api';
import type { Currency, CreateCurrencyData } from '../types/currencies';
import { createCrudService } from './createCrudService';

function prepareCurrencyData(data: CreateCurrencyData): CreateCurrencyData {
  return {
    currencyName: data.currencyName.trim(),
    currencyShorcut: data.currencyShorcut.trim().toUpperCase(),
    fakhName: data.fakhName?.trim() || '',
    valuesCurr: data.valuesCurr !== undefined ? Number(data.valuesCurr) : 0,
    isActive: data.isActive !== undefined ? data.isActive : true,
    isBaseCurrency: data.isBaseCurrency !== undefined ? data.isBaseCurrency : false,
    effectiveDate: data.effectiveDate || new Date().toISOString().split('T')[0],
    lastUpdatedBy: data.lastUpdatedBy ?? 0,
  };
}

/**
 * خدمة العملات - تستخدم النمط العام createCrudService مع تحضير وتحقق مخصص.
 */
export function getCurrenciesService(language: 'ar' | 'en') {
  return createCrudService<Currency, CreateCurrencyData>(
    {
      api: currenciesApi,
      entityNameAr: 'العملة',
      entityNameEn: 'Currency',
      requiredField: 'currencyName',
      requiredMessageAr: 'يرجى ملء جميع الحقول المطلوبة',
      requiredMessageEn: 'Please fill all required fields',
      getId: (item) => item.id,
      validateForm(data, isRTL) {
        if (!data.currencyName?.trim() || !data.currencyShorcut?.trim()) {
          return {
            isValid: false,
            error: isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields',
          };
        }
        return { isValid: true };
      },
      prepareCreate: prepareCurrencyData,
      prepareUpdate: (_id, data) => prepareCurrencyData(data),
    },
    language
  );
}
