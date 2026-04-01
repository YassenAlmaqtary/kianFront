import { useState } from 'react';

export function useAppModals() {
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showInvoiceSuccess, setShowInvoiceSuccess] = useState(false);
  const [showInvoiceViewer, setShowInvoiceViewer] = useState(false);
  const [showManagementHub, setShowManagementHub] = useState(false);
  const [showUniversalManagement, setShowUniversalManagement] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showFullScreenPOS, setShowFullScreenPOS] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAuditLogs, setShowAuditLogs] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showChartOfAccounts, setShowChartOfAccounts] = useState(false);
  const [showCurrencyManagement, setShowCurrencyManagement] = useState(false);
  const [showCurrenciesManagement, setShowCurrenciesManagement] = useState(false);
  const [showBrandsManagement, setShowBrandsManagement] = useState(false);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [showBranchesManagement, setShowBranchesManagement] = useState(false);
  const [showCompaniesManagement, setShowCompaniesManagement] = useState(false);
  const [showUnitsManagement, setShowUnitsManagement] = useState(false);
  const [showUsersManagement, setShowUsersManagement] = useState(false);
  const [showStoresManagement, setShowStoresManagement] = useState(false);
  const [showProductGroupsManagement, setShowProductGroupsManagement] = useState(false);
  const [showProductsManagement, setShowProductsManagement] = useState(false);
  const [showShelvesManagement, setShowShelvesManagement] = useState(false);
  const [showItemMovementManagement, setShowItemMovementManagement] = useState(false);
  const [showCustomerGroupsManagement, setShowCustomerGroupsManagement] = useState(false);
  const [showSalesRepsManagement, setShowSalesRepsManagement] = useState(false);
  const [showCustomersManagement, setShowCustomersManagement] = useState(false);
  const [showSalesInvoiceManagement, setShowSalesInvoiceManagement] = useState(false);
  const [showSalesInvoicesManagement, setShowSalesInvoicesManagement] = useState(false);
  const [showNearExpiryManagement, setShowNearExpiryManagement] = useState(false);
  const [showInventoryMatchManagement, setShowInventoryMatchManagement] = useState(false);
  const [showInventoryCountManagement, setShowInventoryCountManagement] = useState(false);
  const [showInventoryTransferManagement, setShowInventoryTransferManagement] = useState(false);
  const [showInventoryIssueManagement, setShowInventoryIssueManagement] = useState(false);
  const [showInventoryTransferReceivingManagement, setShowInventoryTransferReceivingManagement] = useState(false);
  const [showInventorySupplyManagement, setShowInventorySupplyManagement] = useState(false);
  const [showInventorySettlementManagement, setShowInventorySettlementManagement] = useState(false);
  const [showPricingManagement, setShowPricingManagement] = useState(false);
  const [showItemPoliciesManagement, setShowItemPoliciesManagement] = useState(false);
  const [showCostCentersManagement, setShowCostCentersManagement] = useState(false);
  const [showAccountingPeriodsManagement, setShowAccountingPeriodsManagement] = useState(false);
  const [showFiscalYearsManagement, setShowFiscalYearsManagement] = useState(false);
  const [showTaxSetupsManagement, setShowTaxSetupsManagement] = useState(false);
  const [showFinancialChartOfAccounts, setShowFinancialChartOfAccounts] = useState(false);
  const [showJournalEntriesManagement, setShowJournalEntriesManagement] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showPOSTypeSelector, setShowPOSTypeSelector] = useState(false);
  const [showPaymentVouchersManagement, setShowPaymentVouchersManagement] = useState(false);
  const [showReceiptVouchersManagement, setShowReceiptVouchersManagement] = useState(false);
  const [showGeneralLedgerReport, setShowGeneralLedgerReport] = useState(false);
  const [showTrialBalanceReport, setShowTrialBalanceReport] = useState(false);
  const [showOpeningBalancesManagement, setShowOpeningBalancesManagement] = useState(false);
  const [showBanksManagement, setShowBanksManagement] = useState(false);
  const [showBankAccountsManagement, setShowBankAccountsManagement] = useState(false);
  const [showCheckBooksManagement, setShowCheckBooksManagement] = useState(false);
  const [showIssuedChecksManagement, setShowIssuedChecksManagement] = useState(false);
  const [showPostJournalsManagement, setShowPostJournalsManagement] = useState(false);
  const [showUnpostJournalsManagement, setShowUnpostJournalsManagement] = useState(false);
  const [showReverseEntryManagement, setShowReverseEntryManagement] = useState(false);
  const [showRolesAndPermissions, setShowRolesAndPermissions] = useState(false);
  const [permissionsPlaceholderType, setPermissionsPlaceholderType] = useState<'permission-types' | 'screens' | null>(null);

  return {
    showInvoiceForm,
    setShowInvoiceForm,
    showInvoiceSuccess,
    setShowInvoiceSuccess,
    showInvoiceViewer,
    setShowInvoiceViewer,
    showManagementHub,
    setShowManagementHub,
    showUniversalManagement,
    setShowUniversalManagement,
    showReport,
    setShowReport,
    showSearch,
    setShowSearch,
    showFullScreenPOS,
    setShowFullScreenPOS,
    showNotifications,
    setShowNotifications,
    showAuditLogs,
    setShowAuditLogs,
    showChat,
    setShowChat,
    showChartOfAccounts,
    setShowChartOfAccounts,
    showCurrencyManagement,
    setShowCurrencyManagement,
    showCurrenciesManagement,
    setShowCurrenciesManagement,
    showBrandsManagement,
    setShowBrandsManagement,
    showPaymentMethods,
    setShowPaymentMethods,
    showBranchesManagement,
    setShowBranchesManagement,
    showCompaniesManagement,
    setShowCompaniesManagement,
    showUnitsManagement,
    setShowUnitsManagement,
    showUsersManagement,
    setShowUsersManagement,
    showStoresManagement,
    setShowStoresManagement,
    showProductGroupsManagement,
    setShowProductGroupsManagement,
    showProductsManagement,
    setShowProductsManagement,
    showShelvesManagement,
    setShowShelvesManagement,
    showItemMovementManagement,
    setShowItemMovementManagement,
    showCustomerGroupsManagement,
    setShowCustomerGroupsManagement,
    showSalesRepsManagement,
    setShowSalesRepsManagement,
    showCustomersManagement,
    setShowCustomersManagement,
    showSalesInvoiceManagement,
    setShowSalesInvoiceManagement,
    showSalesInvoicesManagement,
    setShowSalesInvoicesManagement,
    showNearExpiryManagement,
    setShowNearExpiryManagement,
    showInventoryMatchManagement,
    setShowInventoryMatchManagement,
    showInventoryCountManagement,
    setShowInventoryCountManagement,
    showInventoryTransferManagement,
    setShowInventoryTransferManagement,
    showInventoryIssueManagement,
    setShowInventoryIssueManagement,
    showInventoryTransferReceivingManagement,
    setShowInventoryTransferReceivingManagement,
    showInventorySupplyManagement,
    setShowInventorySupplyManagement,
    showInventorySettlementManagement,
    setShowInventorySettlementManagement,
    showPricingManagement,
    setShowPricingManagement,
    showItemPoliciesManagement,
    setShowItemPoliciesManagement,
    showCostCentersManagement,
    setShowCostCentersManagement,
    showAccountingPeriodsManagement,
    setShowAccountingPeriodsManagement,
    showFiscalYearsManagement,
    setShowFiscalYearsManagement,
    showTaxSetupsManagement,
    setShowTaxSetupsManagement,
    showFinancialChartOfAccounts,
    setShowFinancialChartOfAccounts,
    showJournalEntriesManagement,
    setShowJournalEntriesManagement,
    showLogoutConfirm,
    setShowLogoutConfirm,
    showPOSTypeSelector,
    setShowPOSTypeSelector,
    showPaymentVouchersManagement,
    setShowPaymentVouchersManagement,
    showReceiptVouchersManagement,
    setShowReceiptVouchersManagement,
    showGeneralLedgerReport,
    setShowGeneralLedgerReport,
    showTrialBalanceReport,
    setShowTrialBalanceReport,
    showOpeningBalancesManagement,
    setShowOpeningBalancesManagement,
    showBanksManagement,
    setShowBanksManagement,
    showBankAccountsManagement,
    setShowBankAccountsManagement,
    showCheckBooksManagement,
    setShowCheckBooksManagement,
    showIssuedChecksManagement,
    setShowIssuedChecksManagement,
    showPostJournalsManagement,
    setShowPostJournalsManagement,
    showUnpostJournalsManagement,
    setShowUnpostJournalsManagement,
    showReverseEntryManagement,
    setShowReverseEntryManagement,
    showRolesAndPermissions,
    setShowRolesAndPermissions,
    permissionsPlaceholderType,
    setPermissionsPlaceholderType,
  };
}
