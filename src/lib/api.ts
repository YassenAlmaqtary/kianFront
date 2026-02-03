/**
 * نقطة الدخول الرئيسية لـ API
 * يعيد تصدير جميع الـ endpoints والأنواع من ملفات endpoints/
 */

// تصدير العميل والأنواع الأساسية
export { apiRequest, getApiBaseUrl, type ApiResponse } from './api/client';

// تصدير جميع الـ endpoints
export * from './api/endpoints/accountGroups';
export * from './api/endpoints/accountingPeriods';
export * from './api/endpoints/accounts';
export * from './api/endpoints/auth';
export * from './api/endpoints/bankAccounts';
export * from './api/endpoints/banks';
export * from './api/endpoints/branches';
export * from './api/endpoints/brands';
export * from './api/endpoints/checkBooks';
export * from './api/endpoints/companies';
export * from './api/endpoints/costCenters';
export * from './api/endpoints/currencies';
export * from './api/endpoints/customers';
export * from './api/endpoints/fiscalYears';
export * from './api/endpoints/generalLedger';
export * from './api/endpoints/inventoryProducts';
export * from './api/endpoints/invoices';
export * from './api/endpoints/issuedChecks';
export * from './api/endpoints/journalEntries';
export * from './api/endpoints/journalTypes';
export * from './api/endpoints/lookups';
export * from './api/endpoints/openingBalances';
export * from './api/endpoints/paymentTypes';
export * from './api/endpoints/paymentVouchers';
export * from './api/endpoints/productGroups';
export * from './api/endpoints/receiptVouchers';
export * from './api/endpoints/referenceTypes';
export * from './api/endpoints/stores';
export * from './api/endpoints/systemAuditLog';
export * from './api/endpoints/taxSetups';
export * from './api/endpoints/units';
export * from './api/endpoints/users';
