import { AuditLogViewer } from '../AuditLogViewer';
import { BranchesManagement } from '../BranchesManagement';
import { BrandsManagement } from '../BrandsManagement';
import { ChartOfAccounts } from '../ChartOfAccounts';
import { CompaniesManagement } from '../CompaniesManagement';
import { CostCentersManagement } from '../CostCentersManagement';
import { CurrenciesManagement } from '../CurrenciesManagement';
import { CurrencyManagement } from '../CurrencyManagement';
import { CustomersManagement } from '../CustomersManagement';
import { FinancialChartOfAccounts } from '../FinancialChartOfAccounts';
import { FiscalYearsManagement } from '../FiscalYearsManagement';
import { FullScreenPOS } from '../FullScreenPOS';
import { InternalChat } from '../InternalChat';
import { InventoryCountManagement } from '../InventoryCountManagement';
import { InventoryIssueManagement } from '../InventoryIssueManagement';
import { InventoryMatchManagement } from '../InventoryMatchManagement';
import { InventorySettlementManagement } from '../InventorySettlementManagement';
import { InventorySupplyManagement } from '../InventorySupplyManagement';
import { InventoryTransferManagement } from '../InventoryTransferManagement';
import { InventoryTransferReceivingManagement } from '../InventoryTransferReceivingManagement';
import { InvoiceForm } from '../InvoiceForm';
import { InvoiceSuccess } from '../InvoiceSuccess';
import { InvoiceViewer } from '../InvoiceViewer';
import { ItemMovementManagement } from '../ItemMovementManagement';
import { ItemPoliciesManagement } from '../ItemPoliciesManagement';
import { JournalEntriesManagement } from '../JournalEntriesManagement';
import { ManagementHub } from '../ManagementHub';
import { NearExpiryManagement } from '../NearExpiryManagement';
import { PostJournalsManagement } from '../PostJournalsManagement';
import { PricingManagement } from '../PricingManagement';
import { ProductGroupsManagement } from '../ProductGroupsManagement';
import { ProductsManagement } from '../ProductsManagement';
import { ReportsAnalytics } from '../ReportsAnalytics';
import { SalesInvoiceForm } from '../SalesInvoicesManagement/SalesInvoiceForm';
import { SalesInvoicesManagement } from '../SalesInvoicesManagement';
import { SalesRepsManagement } from '../SalesRepsManagement';
import { SmartNotifications } from '../SmartNotifications';
import { StorageShelvesManagement } from '../StorageShelvesManagement';
import { StoresManagement } from '../StoresManagement';
import { TaxSetupsManagement } from '../TaxSetupsManagement';
import { UnpostJournalsManagement } from '../UnpostJournalsManagement';
import { UnitsManagement } from '../UnitsManagement';
import { UniversalManagement } from '../UniversalManagement';
import { UsersManagement } from '../UsersManagement';
import { CustomerGroupsManagement } from '../CustomerGroupsManagement';
import { AccountingPeriodsManagement } from '../AccountingPeriodsManagement';
import { AdvancedSearch } from '../AdvancedSearch';

interface AppPrimaryOverlaysProps {
  language: 'en' | 'ar';
  isDarkMode: boolean;
  invoiceType: 'sale' | 'purchase';
  savedInvoiceId: string;
  setSavedInvoiceId: (v: string) => void;
  savedInvoiceNumber: string;
  setSavedInvoiceNumber: (v: string) => void;
  viewInvoiceId: string;
  setViewInvoiceId: (v: string) => void;
  managementModule: 'sales' | 'purchases' | 'inventory';
  universalModule: string;
  universalSubModule: string;
  reportType: string;
  searchType: string;
  salesInvoiceViewId: number | null;
  setSalesInvoiceViewId: (v: number | null) => void;
  showInvoiceForm: boolean;
  setShowInvoiceForm: (v: boolean) => void;
  showInvoiceSuccess: boolean;
  setShowInvoiceSuccess: (v: boolean) => void;
  showInvoiceViewer: boolean;
  setShowInvoiceViewer: (v: boolean) => void;
  showManagementHub: boolean;
  setShowManagementHub: (v: boolean) => void;
  showUniversalManagement: boolean;
  setShowUniversalManagement: (v: boolean) => void;
  showReport: boolean;
  setShowReport: (v: boolean) => void;
  showSearch: boolean;
  setShowSearch: (v: boolean) => void;
  showFullScreenPOS: boolean;
  setShowFullScreenPOS: (v: boolean) => void;
  showNotifications: boolean;
  setShowNotifications: (v: boolean) => void;
  showAuditLogs: boolean;
  setShowAuditLogs: (v: boolean) => void;
  showChat: boolean;
  setShowChat: (v: boolean) => void;
  showChartOfAccounts: boolean;
  setShowChartOfAccounts: (v: boolean) => void;
  showCurrencyManagement: boolean;
  setShowCurrencyManagement: (v: boolean) => void;
  showBranchesManagement: boolean;
  setShowBranchesManagement: (v: boolean) => void;
  showCurrenciesManagement: boolean;
  setShowCurrenciesManagement: (v: boolean) => void;
  showBrandsManagement: boolean;
  setShowBrandsManagement: (v: boolean) => void;
  showCompaniesManagement: boolean;
  setShowCompaniesManagement: (v: boolean) => void;
  showUnitsManagement: boolean;
  setShowUnitsManagement: (v: boolean) => void;
  showUsersManagement: boolean;
  setShowUsersManagement: (v: boolean) => void;
  showStoresManagement: boolean;
  setShowStoresManagement: (v: boolean) => void;
  showProductGroupsManagement: boolean;
  setShowProductGroupsManagement: (v: boolean) => void;
  showProductsManagement: boolean;
  setShowProductsManagement: (v: boolean) => void;
  showShelvesManagement: boolean;
  setShowShelvesManagement: (v: boolean) => void;
  showItemMovementManagement: boolean;
  setShowItemMovementManagement: (v: boolean) => void;
  showCustomerGroupsManagement: boolean;
  setShowCustomerGroupsManagement: (v: boolean) => void;
  showSalesRepsManagement: boolean;
  setShowSalesRepsManagement: (v: boolean) => void;
  showCustomersManagement: boolean;
  setShowCustomersManagement: (v: boolean) => void;
  showSalesInvoiceManagement: boolean;
  setShowSalesInvoiceManagement: (v: boolean) => void;
  showSalesInvoicesManagement: boolean;
  setShowSalesInvoicesManagement: (v: boolean) => void;
  showInventoryTransferManagement: boolean;
  setShowInventoryTransferManagement: (v: boolean) => void;
  showInventoryIssueManagement: boolean;
  setShowInventoryIssueManagement: (v: boolean) => void;
  showInventoryTransferReceivingManagement: boolean;
  setShowInventoryTransferReceivingManagement: (v: boolean) => void;
  showInventorySupplyManagement: boolean;
  setShowInventorySupplyManagement: (v: boolean) => void;
  showNearExpiryManagement: boolean;
  setShowNearExpiryManagement: (v: boolean) => void;
  showInventoryMatchManagement: boolean;
  setShowInventoryMatchManagement: (v: boolean) => void;
  showInventoryCountManagement: boolean;
  setShowInventoryCountManagement: (v: boolean) => void;
  showInventorySettlementManagement: boolean;
  setShowInventorySettlementManagement: (v: boolean) => void;
  showPricingManagement: boolean;
  setShowPricingManagement: (v: boolean) => void;
  showItemPoliciesManagement: boolean;
  setShowItemPoliciesManagement: (v: boolean) => void;
  showFinancialChartOfAccounts: boolean;
  setShowFinancialChartOfAccounts: (v: boolean) => void;
  showCostCentersManagement: boolean;
  setShowCostCentersManagement: (v: boolean) => void;
  showAccountingPeriodsManagement: boolean;
  setShowAccountingPeriodsManagement: (v: boolean) => void;
  showFiscalYearsManagement: boolean;
  setShowFiscalYearsManagement: (v: boolean) => void;
  showTaxSetupsManagement: boolean;
  setShowTaxSetupsManagement: (v: boolean) => void;
  showJournalEntriesManagement: boolean;
  setShowJournalEntriesManagement: (v: boolean) => void;
  showPostJournalsManagement: boolean;
  setShowPostJournalsManagement: (v: boolean) => void;
  showUnpostJournalsManagement: boolean;
  setShowUnpostJournalsManagement: (v: boolean) => void;
}

export function AppPrimaryOverlays(props: AppPrimaryOverlaysProps) {
  const {
    language, isDarkMode, invoiceType, savedInvoiceId, setSavedInvoiceId, savedInvoiceNumber, setSavedInvoiceNumber,
    viewInvoiceId, setViewInvoiceId, managementModule, universalModule, universalSubModule, reportType, searchType,
    salesInvoiceViewId, setSalesInvoiceViewId, showInvoiceForm, setShowInvoiceForm, showInvoiceSuccess, setShowInvoiceSuccess,
    showInvoiceViewer, setShowInvoiceViewer, showManagementHub, setShowManagementHub, showUniversalManagement, setShowUniversalManagement,
    showReport, setShowReport, showSearch, setShowSearch, showFullScreenPOS, setShowFullScreenPOS, showNotifications, setShowNotifications,
    showAuditLogs, setShowAuditLogs, showChat, setShowChat, showChartOfAccounts, setShowChartOfAccounts, showCurrencyManagement,
    setShowCurrencyManagement, showBranchesManagement, setShowBranchesManagement, showCurrenciesManagement, setShowCurrenciesManagement,
    showBrandsManagement, setShowBrandsManagement, showCompaniesManagement, setShowCompaniesManagement, showUnitsManagement,
    setShowUnitsManagement, showUsersManagement, setShowUsersManagement, showStoresManagement, setShowStoresManagement,
    showProductGroupsManagement, setShowProductGroupsManagement, showProductsManagement, setShowProductsManagement, showShelvesManagement,
    setShowShelvesManagement, showItemMovementManagement, setShowItemMovementManagement, showCustomerGroupsManagement,
    setShowCustomerGroupsManagement, showSalesRepsManagement, setShowSalesRepsManagement, showCustomersManagement, setShowCustomersManagement,
    showSalesInvoiceManagement, setShowSalesInvoiceManagement, showSalesInvoicesManagement, setShowSalesInvoicesManagement,
    showInventoryTransferManagement, setShowInventoryTransferManagement, showInventoryIssueManagement, setShowInventoryIssueManagement,
    showInventoryTransferReceivingManagement, setShowInventoryTransferReceivingManagement, showInventorySupplyManagement,
    setShowInventorySupplyManagement, showNearExpiryManagement, setShowNearExpiryManagement, showInventoryMatchManagement,
    setShowInventoryMatchManagement, showInventoryCountManagement, setShowInventoryCountManagement, showInventorySettlementManagement,
    setShowInventorySettlementManagement, showPricingManagement, setShowPricingManagement, showItemPoliciesManagement,
    setShowItemPoliciesManagement, showFinancialChartOfAccounts, setShowFinancialChartOfAccounts, showCostCentersManagement,
    setShowCostCentersManagement, showAccountingPeriodsManagement, setShowAccountingPeriodsManagement, showFiscalYearsManagement,
    setShowFiscalYearsManagement, showTaxSetupsManagement, setShowTaxSetupsManagement, showJournalEntriesManagement,
    setShowJournalEntriesManagement, showPostJournalsManagement, setShowPostJournalsManagement, showUnpostJournalsManagement,
    setShowUnpostJournalsManagement,
  } = props;

  return (
    <>
      {showInvoiceForm && <InvoiceForm language={language} isDarkMode={isDarkMode} type={invoiceType} onClose={() => setShowInvoiceForm(false)} onSuccess={(invoiceId, invoiceNumber) => { setShowInvoiceForm(false); setSavedInvoiceId(invoiceId); setSavedInvoiceNumber(invoiceNumber); setShowInvoiceSuccess(true); }} />}
      {showInvoiceSuccess && <InvoiceSuccess invoiceId={savedInvoiceId} invoiceNumber={savedInvoiceNumber} language={language} isDarkMode={isDarkMode} onViewInvoice={() => { setShowInvoiceSuccess(false); setViewInvoiceId(savedInvoiceId); setShowInvoiceViewer(true); }} onPrint={() => { setShowInvoiceSuccess(false); setViewInvoiceId(savedInvoiceId); setShowInvoiceViewer(true); setTimeout(() => window.print(), 500); }} onSendWhatsApp={() => { const message = `مرحباً، إليك الفاتورة رقم: ${savedInvoiceNumber}`; window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank'); }} onSendEmail={() => { const subject = `فاتورة رقم: ${savedInvoiceNumber}`; const body = `مرحباً،\n\nإليك الفاتورة رقم: ${savedInvoiceNumber}\n\nشكراً لتعاملكم معنا.`; window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; }} onClose={() => { setShowInvoiceSuccess(false); window.location.reload(); }} />}
      {showInvoiceViewer && <InvoiceViewer invoiceId={viewInvoiceId} language={language} isDarkMode={isDarkMode} onClose={() => setShowInvoiceViewer(false)} />}
      {showManagementHub && <ManagementHub module={managementModule} onClose={() => setShowManagementHub(false)} />}
      {showUniversalManagement && <UniversalManagement module={universalModule} subModule={universalSubModule} onClose={() => setShowUniversalManagement(false)} />}
      {showReport && <ReportsAnalytics reportType={reportType} onClose={() => setShowReport(false)} />}
      {showSearch && <AdvancedSearch searchType={searchType} onClose={() => setShowSearch(false)} />}
      {showFullScreenPOS && <FullScreenPOS language={language} isDarkMode={isDarkMode} onClose={() => setShowFullScreenPOS(false)} />}
      {showNotifications && <SmartNotifications language={language} isDarkMode={isDarkMode} onClose={() => setShowNotifications(false)} />}
      {showAuditLogs && <AuditLogViewer onClose={() => setShowAuditLogs(false)} language={language} isDarkMode={isDarkMode} />}
      {showChat && <InternalChat onClose={() => setShowChat(false)} />}
      {showChartOfAccounts && <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowChartOfAccounts(false)}><div className="w-full max-w-7xl h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between p-6 border-b-2 border-gray-200 dark:border-slate-700 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-slate-800 dark:to-slate-700"><div className="flex items-center gap-3"><h2 className="text-2xl font-black text-gray-900 dark:text-white">{language === 'ar' ? 'شجرة الحسابات' : 'Chart of Accounts'}</h2></div><button onClick={() => setShowChartOfAccounts(false)} className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl" title={language === 'ar' ? 'إغلاق' : 'Close'}><span className="text-lg">{language === 'ar' ? 'إغلاق' : 'Close'}</span><span className="text-2xl leading-none">×</span></button></div><div className="p-6 overflow-y-auto" style={{ height: 'calc(90vh - 96px)' }}><ChartOfAccounts /></div></div></div>}
      {showCurrencyManagement && <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowCurrencyManagement(false)}><div className="w-full max-w-7xl h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between p-6 border-b-2 border-gray-200 dark:border-slate-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-slate-800 dark:to-slate-700"><div className="flex items-center gap-3"><h2 className="text-2xl font-black text-gray-900 dark:text-white">{language === 'ar' ? 'إدارة العملات' : 'Currency Management'}</h2></div><button onClick={() => setShowCurrencyManagement(false)} className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl"><span className="text-lg">{language === 'ar' ? 'إغلاق' : 'Close'}</span><span className="text-2xl leading-none">×</span></button></div><div className="p-6 overflow-y-auto" style={{ height: 'calc(90vh - 96px)' }}><CurrencyManagement language={language} isDarkMode={isDarkMode} /></div></div></div>}
      {showBranchesManagement && <BranchesManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowBranchesManagement(false)} />}
      {showCurrenciesManagement && <CurrenciesManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowCurrenciesManagement(false)} />}
      {showBrandsManagement && <BrandsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowBrandsManagement(false)} />}
      {showCompaniesManagement && <CompaniesManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowCompaniesManagement(false)} />}
      {showUnitsManagement && <UnitsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowUnitsManagement(false)} />}
      {showUsersManagement && <UsersManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowUsersManagement(false)} />}
      {showStoresManagement && <StoresManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowStoresManagement(false)} />}
      {showProductGroupsManagement && <ProductGroupsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowProductGroupsManagement(false)} />}
      {showProductsManagement && <ProductsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowProductsManagement(false)} />}
      {showShelvesManagement && <StorageShelvesManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowShelvesManagement(false)} />}
      {showItemMovementManagement && <ItemMovementManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowItemMovementManagement(false)} />}
      {showCustomerGroupsManagement && <CustomerGroupsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowCustomerGroupsManagement(false)} />}
      {showSalesRepsManagement && <SalesRepsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowSalesRepsManagement(false)} />}
      {showCustomersManagement && <CustomersManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowCustomersManagement(false)} />}
      {showSalesInvoiceManagement && <SalesInvoiceForm language={language} isDarkMode={isDarkMode} invoiceIdToView={salesInvoiceViewId} onClose={() => { setShowSalesInvoiceManagement(false); setSalesInvoiceViewId(null); }} />}
      {showSalesInvoicesManagement && <SalesInvoicesManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowSalesInvoicesManagement(false)} onNewInvoice={() => { setSalesInvoiceViewId(null); setShowSalesInvoiceManagement(true); }} onViewInvoice={(invoiceId) => { setShowSalesInvoicesManagement(false); setSalesInvoiceViewId(invoiceId); setShowSalesInvoiceManagement(true); }} />}
      {showInventoryTransferManagement && <InventoryTransferManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowInventoryTransferManagement(false)} />}
      {showInventoryIssueManagement && <InventoryIssueManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowInventoryIssueManagement(false)} />}
      {showInventoryTransferReceivingManagement && <InventoryTransferReceivingManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowInventoryTransferReceivingManagement(false)} />}
      {showInventorySupplyManagement && <InventorySupplyManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowInventorySupplyManagement(false)} />}
      {showNearExpiryManagement && <NearExpiryManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowNearExpiryManagement(false)} />}
      {showInventoryMatchManagement && <InventoryMatchManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowInventoryMatchManagement(false)} />}
      {showInventoryCountManagement && <InventoryCountManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowInventoryCountManagement(false)} onOpenSettlement={(takingId) => { setShowInventoryCountManagement(false); (window as unknown as { __settlementTakingId?: number }).__settlementTakingId = takingId; setShowInventorySettlementManagement(true); }} />}
      {showInventorySettlementManagement && <InventorySettlementManagement language={language} isDarkMode={isDarkMode} initialTakingId={(window as unknown as { __settlementTakingId?: number }).__settlementTakingId ?? null} onClose={() => { (window as unknown as { __settlementTakingId?: number }).__settlementTakingId = undefined; setShowInventorySettlementManagement(false); }} />}
      {showPricingManagement && <PricingManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowPricingManagement(false)} />}
      {showItemPoliciesManagement && <ItemPoliciesManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowItemPoliciesManagement(false)} />}
      {showFinancialChartOfAccounts && <FinancialChartOfAccounts language={language} isDarkMode={isDarkMode} onClose={() => setShowFinancialChartOfAccounts(false)} />}
      {showCostCentersManagement && <CostCentersManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowCostCentersManagement(false)} />}
      {showAccountingPeriodsManagement && <AccountingPeriodsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowAccountingPeriodsManagement(false)} />}
      {showFiscalYearsManagement && <FiscalYearsManagement language={language} onClose={() => setShowFiscalYearsManagement(false)} />}
      {showTaxSetupsManagement && <TaxSetupsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowTaxSetupsManagement(false)} />}
      {showJournalEntriesManagement && <JournalEntriesManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowJournalEntriesManagement(false)} />}
      {showPostJournalsManagement && <PostJournalsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowPostJournalsManagement(false)} />}
      {showUnpostJournalsManagement && <UnpostJournalsManagement language={language} isDarkMode={isDarkMode} onClose={() => setShowUnpostJournalsManagement(false)} />}
    </>
  );
}
