/**
 * مفاتيح الوحدات والصلاحيات المستخدمة في واجهة الصلاحيات
 * مرتبطة بـ moduleKey و permissionKey من API الصلاحيات
 */

/** مفاتيح الصلاحيات القياسية (تطابق permissionKey في API) */
export const PERMISSIONS = {
  VIEW: 'VIEW',
  ADD: 'ADD',
  EDIT: 'EDIT',
  DELETE: 'DELETE',
  /** صلاحيات إضافية قد تأتي من API */
  POST: 'POST',
  UNPOST: 'UNPOST',
  CLOSE_PERIOD: 'CLOSE_PERIOD',
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * خريطة ربط معرفات القوائم/الشاشات في الواجهة بمفاتيح الوحدات من API
 * عند عدم وجود moduleKey في API، نستخدم الـ id بالأحرف الكبيرة كقيمة افتراضية
 */
export const MODULE_KEYS: Record<string, string> = {
  // إعدادات
  settings: 'SETTINGS',
  users: 'USERS',
  branches: 'BRANCHES',
  companies: 'COMPANIES',
  roles: 'ROLES',
  'roles-permissions': 'ROLES',
  'permissions-types': 'PERMISSIONS',
  screens: 'MODULES',
  currencies: 'CURRENCIES',
  'currencies-management': 'CURRENCIES',
  'payment-methods': 'PAYMENT_METHODS',
  brands: 'BRANDS',
  units: 'UNITS',
  stores: 'Inventory_WarehouseSetup',
  loyalty: 'LOYALTY',
  ai: 'AI',
  notifications: 'NOTIFICATIONS',
  integrations: 'INTEGRATIONS',
  'audit-logs': 'AUDIT_LOGS',
  backup: 'BACKUP',
  security: 'SECURITY',
  general: 'GENERAL_SETTINGS',
  'cost-centers': 'COST_CENTERS',
  'accounting-periods': 'ACCOUNTING_PERIODS',
  'fiscal-years': 'FISCAL_YEARS',
  'tax-setups': 'TAX_SETUPS',

  // مخزون
  'product-groups': 'PRODUCT_GROUPS',
  /** إدارة الأصناف — يطابق moduleKey في API (INVENTORY_ITEMS) */
  products: 'INVENTORY_ITEMS',
  'inventory-items': 'INVENTORY_ITEMS',
  'storage-shelves': 'STORAGE_SHELVES',
  'item-movement': 'ITEM_MOVEMENT',
  'near-expiry': 'NEAR_EXPIRY',
  'inventory-match': 'INVENTORY_MATCH',
  'inventory-count': 'INVENTORY_COUNT',
  'inventory-transfer': 'INVENTORY_TRANSFER',
  'inventory-issue': 'INVENTORY_ISSUE',
  'inventory-transfer-receiving': 'INVENTORY_TRANSFER_RECEIVING',
  'inventory-supply': 'INVENTORY_SUPPLY',
  pricing: 'PRICING',
  'item-policies': 'ITEM_POLICIES',

  // محاسبة
  'financial-accounts': 'ACCOUNTS',
  accounts: 'ACCOUNTS',
  'opening-balances': 'OPENING_BALANCES',
  'journal-entries': 'JOURNAL_ENTRIES',
  'payment-vouchers': 'PAYMENT_VOUCHERS',
  'receipt-vouchers': 'RECEIPT_VOUCHERS',
  banks: 'BANKS',
  'bank-accounts': 'BANK_ACCOUNTS',
  'check-books': 'CHECK_BOOKS',
  'issued-checks': 'ISSUED_CHECKS',
  'post-journals': 'POST_JOURNALS',
  'unpost-journals': 'UNPOST_JOURNALS',
  'reverse-entry': 'REVERSE_ENTRY',

  // HR
  employees: 'EMPLOYEES',

  // أخرى
  company: 'COMPANIES',
  'permissions-hr': 'ROLES',
  'perm-users': 'USERS',
  'perm-roles': 'ROLES',
  'perm-types': 'PERMISSIONS',
  'perm-screens': 'MODULES',
  categories: 'PRODUCT_GROUPS',
  warehouses: 'STORES',
  'stock-transfer': 'INVENTORY_TRANSFER',
  'stock-count': 'INVENTORY_COUNT',
  'stock-alerts': 'INVENTORY',
  'expiry-tracking': 'NEAR_EXPIRY',
  'item-pricing': 'PRICING',
  'financial-chart': 'ACCOUNTS',
  'general-ledger': 'ACCOUNTS',
  'trial-balance': 'ACCOUNTS',
  journals: 'JOURNAL_ENTRIES',
  checkbooks: 'CHECK_BOOKS',
  dashboard: 'DASHBOARD',
  pos: 'POS',
  invoices: 'INVOICES',
  /**
   * مبيعات — مفاتيح الوحدات في API الصلاحيات (يجب أن تطابق الخادم):
   * - القسم: إدارة المبيعات والعملاء → sales_coustoer_input (يُحوَّل للمقارنة إلى SALES_COUSTOER_INPUT)
   * - تصنيفات العملاء → Sales_CustomerGroups
   * - المناديب → Sales_Salesmen
   * - إدارة العملاء → Sales_Customers
   */
  'customer-groups': 'Sales_CustomerGroups',
  'sales-reps': 'Sales_Salesmen',
  customers: 'Sales_Customers',
  reports: 'REPORTS',

  // أقسام رئيسية (للتحقق من الصلاحية على مستوى القسم)
  accounting: 'ACCOUNTING',
  inventory: 'INVENTORY',
  sales: 'sales_coustoer_input',
  purchases: 'PURCHASES',
  inquiries: 'INQUIRIES',
  hr: 'HR',
  assets: 'ASSETS',
  crm: 'CRM',
};

/** الحصول على moduleKey من معرف الشاشة */
export function getModuleKey(screenId: string): string {
  return MODULE_KEYS[screenId] ?? screenId.toUpperCase().replace(/-/g, '_');
}
