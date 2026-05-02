/**
 * API Client للاتصال بالخادم الخلفي
 *
 * هذا الملف يعيد تصدير جميع الـ APIs من endpoints/ و client.ts
 * لضمان التوافق مع الكود الموجود
 */

// ============================================
// Core API Client Functions & Types
// ============================================
export { apiRequest, getApiBaseUrl, type ApiResponse } from './api/client';

// ============================================
// Authentication API
// ============================================
export {
  authApi,
  type LoginCredentials,
  type RegisterData,
  type ApiLoginResponse,
  type User,
  type AuthResponse,
  type LoginUserBranchRole,
  type LoginRequiresRoleSelection,
  type LoginResult,
} from './api/endpoints/auth';

// ============================================
// Invoices API
// ============================================
export {
  invoicesApi,
  type Invoice,
  type CreateInvoiceData,
} from './api/endpoints/invoices';

// ============================================
// Products API (Inventory)
// ============================================
export {
  inventoryProductsApi,
  productAlternativesApi,
  productsApi,
  parseApiBoolean,
  buildProductPayload,
  uploadProductImage,
  pickPrimaryProductImagePath,
  resolveProductImageDisplayUrl,
  PRODUCT_ALTERNATIVE_TYPE_OPTIONS,
  type InventoryProduct,
  type CreateInventoryProductData,
  type CreateProductAlternativePayload,
  type Product,
  type ProductUnitInput,
  type ProductAlternativeInput,
  type ProductComponentInput,
  type ProductUploadImageResponse,
} from './api/endpoints/inventoryProducts';

// ============================================
// Customers API
// ============================================
export {
  customersApi,
  type Customer,
} from './api/endpoints/customers';

// ============================================
// ERP Customers API (إدارة العملاء — قائمة من الخادم)
// ============================================
export {
  erpCustomersApi,
  type ErpCustomer,
  type CreateErpCustomerData,
} from './api/endpoints/erpCustomers';

// ============================================
// Branches API
// ============================================
export {
  branchesApi,
  type Branch,
  type CreateBranchData,
  type UpdateBranchData,
} from './api/endpoints/branches';

// ============================================
// Currencies API
// ============================================
export {
  currenciesApi,
  type Currency,
  type CreateCurrencyData,
} from './api/endpoints/currencies';

// ============================================
// Brands API
// ============================================
export {
  brandsApi,
  type Brand,
  type CreateBrandData,
} from './api/endpoints/brands';

// ============================================
// Companies API
// ============================================
export {
  companiesApi,
  type Company,
  type CreateCompanyData,
} from './api/endpoints/companies';

// ============================================
// Units API
// ============================================
export {
  unitsApi,
  type Unit,
  type CreateUnitData,
} from './api/endpoints/units';

// ============================================
// Users API
// ============================================
export {
  usersApi,
  type ApiUser,
  type CreateUserData,
} from './api/endpoints/users';

// ============================================
// Employees API (lookup للموظفين - ربط مع المستخدمين)
// ============================================
export {
  employeesApi,
  type EmployeeLookupItem,
} from './api/endpoints/employees';

// ============================================
// UserBranches API (ربط المستخدم بالفرع والدور)
// ============================================
export {
  userBranchesApi,
  type UserBranchDto,
  type CreateUserBranchData,
} from './api/endpoints/userBranches';

// ============================================
// Stores API
// ============================================
export {
  storesApi,
  type Store,
  type CreateStoreData,
} from './api/endpoints/stores';

// ============================================
// Cost Centers API
// ============================================
export {
  costCentersApi,
  type CostCenter,
  type CreateCostCenterData,
} from './api/endpoints/costCenters';

// ============================================
// Fiscal Years API
// ============================================
export {
  fiscalYearsApi,
  type FiscalYear,
  type CreateFiscalYearData,
} from './api/endpoints/fiscalYears';

// ============================================
// Accounting Periods API
// ============================================
export {
  accountingPeriodsApi,
  type AccountingPeriod,
  type CreateAccountingPeriodData,
} from './api/endpoints/accountingPeriods';

// ============================================
// System Audit Log API
// ============================================
export {
  systemAuditLogApi,
  type SystemAuditLogDto,
  type PagedResponse,
  type SystemAuditLogResponse,
  type SystemAuditLogDetailResponse,
} from './api/endpoints/systemAuditLog';

// ============================================
// Accounts API (Chart of Accounts)
// ============================================
export {
  accountsApi,
  type Account,
  type ApiAccount,
  type CreateAccountData,
} from './api/endpoints/accounts';

// ============================================
// Account Groups API
// ============================================
export {
  accountGroupsApi,
  type AccountGroup,
  type CreateAccountGroupData,
  type UpdateAccountGroupData,
} from './api/endpoints/accountGroups';

// ============================================
// Tax Setups API
// ============================================
export {
  taxSetupsApi,
  type TaxSetup,
  type CreateTaxSetupData,
  type UpdateTaxSetupData,
} from './api/endpoints/taxSetups';

// ============================================
// Item Accounting Policies API
// ============================================
export {
  itemAccountingPoliciesApi,
  apiPolicyToItemPolicy,
  type ApiItemAccountingPolicy,
  type ApiPolicyRule,
  type CreateItemAccountingPolicyRequest,
  type UpdateItemAccountingPolicyRequest,
} from './api/endpoints/itemAccountingPolicies';

// ============================================
// Journal Entries API
// ============================================
export {
  journalEntriesApi,
  type JournalEntryHeader,
  type JournalEntryDetail,
  type CreateJournalEntryData,
} from './api/endpoints/journalEntries';

// ============================================
// Journal Types API
// ============================================
export {
  journalTypesApi,
  type JournalType,
} from './api/endpoints/journalTypes';

// ============================================
// Reference Types API
// ============================================
export {
  referenceTypesApi,
  type ReferenceType,
} from './api/endpoints/referenceTypes';

// ============================================
// Payment Types API
// ============================================
export {
  paymentTypesApi,
  type PaymentType,
  type CreatePaymentTypeData,
  type UpdatePaymentTypeData,
} from './api/endpoints/paymentTypes';

// ============================================
// Payment Vouchers API
// ============================================
export {
  paymentVouchersApi,
  type PaymentVoucher,
  type PaymentVoucherLine,
  type CreatePaymentVoucherData,
} from './api/endpoints/paymentVouchers';

// ============================================
// Receipt Vouchers API
// ============================================
export {
  receiptVouchersApi,
  type ReceiptVoucher,
  type ReceiptVoucherLine,
} from './api/endpoints/receiptVouchers';

// ============================================
// Opening Balances API
// ============================================
export {
  openingBalancesApi,
  type OpeningBalanceDto,
  type OpeningBalanceAccountDto,
  type OpeningBalancePartnerDto,
  type OpeningBalanceInventoryDto,
  type CreateOpeningBalanceData,
} from './api/endpoints/openingBalances';

// ============================================
// Lookups API
// ============================================
export {
  lookupsApi,
  type LookupDto,
  type ProductLookupDto,
  type AccountLookupDto,
} from './api/endpoints/lookups';

// ============================================
// General Ledger API
// ============================================
export {
  generalLedgerApi,
  type GeneralLedger,
  type AccountLedgerReportDto,
  type TrialBalanceDto,
} from './api/endpoints/generalLedger';

// ============================================
// Banks API
// ============================================
export {
  banksApi,
  type Bank,
} from './api/endpoints/banks';

// ============================================
// Bank Accounts API
// ============================================
export {
  bankAccountsApi,
  type BankAccount,
  type CreateBankAccountData,
  type UpdateBankAccountData,
} from './api/endpoints/bankAccounts';

// ============================================
// Check Books API
// ============================================
export {
  checkBooksApi,
  type CheckBook,
} from './api/endpoints/checkBooks';

// ============================================
// Issued Checks API
// ============================================
export {
  issuedChecksApi,
  type IssuedCheck,
  type CheckTransaction,
} from './api/endpoints/issuedChecks';

// ============================================
// Product Groups API
// ============================================
export {
  productGroupsApi,
  type ProductGroup,
  type CreateProductGroupData,
} from './api/endpoints/productGroups';

// ============================================
// Customer Groups API (تصنيفات العملاء)
// ============================================
export {
  customerGroupsApi,
  type CustomerGroup,
  type CreateCustomerGroupData,
} from './api/endpoints/customerGroups';

// ============================================
// Salesmen API (المناديب)
// ============================================
export {
  salesmenApi,
  type Salesman,
  type CreateSalesmanData,
} from './api/endpoints/salesmen';

// ============================================
// Sales Invoice API (قائمة فواتير المبيعات)
// ============================================
export {
  salesInvoiceApi,
  type SalesInvoiceListItem,
  type ListSalesInvoicesParams,
  type CreateSalesInvoicePayload,
  type SalesInvoiceDetailPayload,
  type SalesInvoiceChargePayload,
  type SalesInvoicePaymentPayload,
  type SalesInvoiceDetailsData,
  type SalesInvoiceDetailItem,
  type SalesInvoiceChargeItem,
  type SalesInvoicePaymentItem,
  type PostSalesInvoicePayload,
} from './api/endpoints/salesInvoice';

// ============================================
// Pricing API
// ============================================
export {
  pricingApi,
  branchAssignmentsApi,
  pricingCentralApi,
  type ApiPriceList,
  type CreatePriceListApiData,
  type UpdatePriceListApiData,
  type ApiBranchAssignment,
  type CreateBranchAssignmentApiData,
  type UpdateBranchAssignmentApiData,
  type ApiDashboardItem,
  type UpdatePriceApiData,
  type GetDashboardParams,
} from './api/endpoints/pricing';

// ============================================
// Permissions API (أنواع الصلاحيات)
// ============================================
export {
  permissionsApi,
  type ApiPermission,
  type CreatePermissionData,
  type UpdatePermissionData,
  type RolePermissionMatrixItem,
} from './api/endpoints/permissions';

// ============================================
// Modules API (إدارة الشاشات / الوحدات)
// ============================================
export {
  modulesApi,
  type ApiModule,
  type CreateModuleData,
  type UpdateModuleData,
} from './api/endpoints/modules';

// ============================================
// Roles API (إدارة الأدوار - بيانات الدور)
// ============================================
export {
  rolesApi,
  type ApiRole,
  type CreateRoleData,
  type UpdateRoleData,
} from './api/endpoints/roles';

// ============================================
// SQL Agent API
// ============================================
export {
  sqlAgentApi,
  type SqlAgentAskRequest,
  type SqlAgentAskResponse,
} from './api/endpoints/aiAgent';

// ============================================
// System Log API (Legacy - قد لا يكون موجوداً في endpoints/)
// ============================================
// Note: systemLogApi قد لا يكون موجوداً في endpoints/ بعد
// إذا كان مستخدماً في الكود، يجب إضافته إلى endpoints/systemLog.ts
