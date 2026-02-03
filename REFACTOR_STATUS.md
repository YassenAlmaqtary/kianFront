# حالة إعادة هيكلة النظام (Refactor Status)

## النمط المطبق (Best Practices)

كل وحدة إدارة تم إعادة هيكلتها كالتالي:

- **`src/types/`** – أنواع منفصلة (أو إعادة تصدير من `lib/api`)
- **`src/services/`** – طبقة خدمات (منطق العمل، استدعاء API، التحقق، Toast)
- **`src/hooks/`** – Custom Hooks (استخدام useApiQuery, useFormModal, useSearch)
- **`src/components/<Module>/`** – مكونات مقسمة:
  - `index.tsx` – Container (يستخدم الـ Hook فقط)
  - `<Module>Header.tsx` – الهيدر وزر الإضافة
  - `<Module>Table.tsx` – الجدول والعرض
  - `<Module>Form.tsx` – نموذج الإضافة/التعديل

---

## تم إعادة هيكلته (Done)

| الوحدة | Types | Service | Hook | Components |
|--------|-------|---------|------|------------|
| **PaymentMethodsManagement** | `types/paymentMethods.ts` | `services/paymentMethodsService.ts` | `hooks/usePaymentMethods.ts` | `PaymentMethodsManagement/` |
| **UnitsManagement** | `types/units.ts` | `services/unitsService.ts` | `hooks/useUnits.ts` | `UnitsManagement/` |
| **BrandsManagement** | `types/brands.ts` | `services/brandsService.ts` | `hooks/useBrands.ts` | `BrandsManagement/` |
| **CompaniesManagement** | `types/companies.ts` | `services/companiesService.ts` | `hooks/useCompanies.ts` | `CompaniesManagement/` |
| **BranchesManagement** | `types/branches.ts` | `services/branchesService.ts` | `hooks/useBranches.ts` | `BranchesManagement/` |
| **StoresManagement** | `types/stores.ts` | `services/storesService.ts` | `hooks/useStores.ts` | `StoresManagement/` |
| **ProductGroupsManagement** | `types/productGroups.ts` | `services/productGroupsService.ts` | `hooks/useProductGroups.ts` | `ProductGroupsManagement/` |
| **AccountingPeriodsManagement** | `types/accountingPeriods.ts` | `services/accountingPeriodsService.ts` | `hooks/useAccountingPeriods.ts` | `AccountingPeriodsManagement/` |
| **FiscalYearsManagement** | `types/fiscalYears.ts` | `services/fiscalYearsService.ts` | `hooks/useFiscalYears.ts` | `FiscalYearsManagement/` |
| **CurrenciesManagement** | `types/currencies.ts` | `services/currenciesService.ts` | `hooks/useCurrencies.ts` | `CurrenciesManagement/` |
| **TaxSetupsManagement** | `types/taxSetups.ts` | `services/taxSetupsService.ts` | `hooks/useTaxSetups.ts` | `TaxSetupsManagement/` |
| **CostCentersManagement** | `types/costCenters.ts` | `services/costCentersService.ts` | `hooks/useCostCenters.ts` | `CostCentersManagement/` |
| **BanksManagement** | `types/banks.ts` | `services/banksService.ts` | `hooks/useBanks.ts` | `BanksManagement/` |
| **CheckBooksManagement** | `types/checkBooks.ts` | `services/checkBooksService.ts` | `hooks/useCheckBooks.ts` | `CheckBooksManagement/` |
| **UsersManagement** | `types/users.ts` | `services/usersService.ts` | `hooks/useUsers.ts` | `UsersManagement/` |
| **IssuedChecksManagement** | `types/issuedChecks.ts` | `services/issuedChecksService.ts` | `hooks/useIssuedChecks.ts` | `IssuedChecksManagement/` |
| **OpeningBalancesManagement** | `types/openingBalances.ts` | `services/openingBalancesService.ts` | `hooks/useOpeningBalances.ts` | `OpeningBalancesManagement/` |
| **PaymentVouchersManagement** | `types/paymentVouchers.ts` | `services/paymentVouchersService.ts` | `hooks/usePaymentVouchers.ts` | `PaymentVouchersManagement/` |
| **ReceiptVouchersManagement** | `types/receiptVouchers.ts` | `services/receiptVouchersService.ts` | `hooks/useReceiptVouchers.ts` | `ReceiptVouchersManagement/` |
| **JournalEntriesManagement** | `types/journalEntries.ts` | `services/journalEntriesService.ts` | `hooks/useJournalEntries.ts` | `JournalEntriesManagement/` |
| **GeneralLedgerReport** | `types/generalLedgerReport.ts` | `services/generalLedgerReportService.ts` | `hooks/useGeneralLedgerReport.ts` | `GeneralLedgerReport/` |
| **TrialBalanceReport** | `types/trialBalanceReport.ts` | `services/trialBalanceReportService.ts` | `hooks/useTrialBalanceReport.ts` | `TrialBalanceReport/` |
| **ProductsManagement** | `types/products.ts` | `services/productsService.ts` | `hooks/useProducts.ts` | `ProductsManagement/` |
| **FinancialChartOfAccounts** | `types/chartOfAccounts.ts` | `services/chartOfAccountsService.ts` | `hooks/useChartOfAccounts.ts` | `FinancialChartOfAccounts/` |

---

## لم يُعاد هيكلته بعد (Pending)

لا توجد وحدات معلقة.

**ملاحظة:** تم حذف الملف القديم `CheckBooksManagement.tsx`؛ الاستيراد يشير إلى المجلد `CheckBooksManagement/`.

---

## خطوات تطبيق النمط على وحدة جديدة

1. **Types**  
   إنشاء `src/types/<entity>.ts` وإعادة تصدير الأنواع من `lib/api` أو تعريفها.

2. **Service**  
   إنشاء `src/services/<entity>Service.ts`:
   - دالة تحميل (مع التحقق من التوكن)
   - create / update / delete مع Toast
   - validateForm إن لزم

3. **Hook**  
   إنشاء `src/hooks/use<Entity>.ts`:
   - استخدام `useApiQuery` للتحميل
   - استخدام `useFormModal` للنموذج
   - استخدام `useSearch` للبحث
   - Handlers: handleSubmit, handleDelete

4. **Components**  
   إنشاء مجلد `src/components/<Entity>Management/`:
   - `index.tsx` – استدعاء الـ Hook وعرض Header + Search + Table + Form + ConfirmDialog
   - `<Entity>Header.tsx`
   - `<Entity>Table.tsx`
   - `<Entity>Form.tsx`

5. **حذف الملف القديم**  
   حذف `src/components/<Entity>Management.tsx` (الملف الواحد الكبير).

---

## Hooks المشتركة المستخدمة

- `useScrollLock(isOpen)` – قفل التمرير عند فتح Modal
- `useApiQuery({ queryFn, onError })` – تحميل بيانات مع loading/error
- `useFormModal<T>()` – openCreate, openEdit, close, isOpen, editingItem
- `useSearch({ data, searchFields })` – searchTerm, setSearchTerm, filteredData
