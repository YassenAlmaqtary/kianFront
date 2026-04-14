import React, { useState, useEffect, lazy, Suspense } from 'react';
import { LayoutDashboard, ShoppingCart, ShoppingBag, Package, FileText, Search, Users, Settings, TrendingUp, Receipt, RotateCcw, FileCheck, UserPlus, Store, Warehouse, ClipboardList, BarChart3, Activity, Calculator, UserCheck, Shield, Award, Building2, Truck, Zap, Bell, Globe, Moon, Sun, Menu, LogOut, DollarSign, Laptop, Car, Home, Hammer, Wrench, FileSpreadsheet, TrendingDown, RefreshCw, Target, Phone, Mail, Star, Gift, MessageSquare, Ticket, Headphones as HeadphonesIcon, Book, BookOpen, FolderKanban, CheckSquare, Clock, Briefcase, DollarSign as Budget, LineChart, PieChart as PieChartIcon, FileBarChart, FolderTree, Command, Crown, Plus, Wallet, ChevronDown, ChevronRight, CreditCard, AlertCircle, XCircle, PackageMinus, AlertTriangle, Repeat, CheckCircle, User, MapPin, Percent, Calendar, PackageCheck, PackageX, Grid, Layers, ArrowRightLeft, ClipboardCheck, Folder, CalendarDays, GitCompare, Scale, UserX, FolderOpen, LogIn, Heart, Minus, ArrowUp, ArrowDown, Unlock, Lock, MoreHorizontal, Printer, Coffee, X, Tag, Key, Monitor } from 'lucide-react';
import { supabase } from './lib/supabase';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { PermissionsProvider, usePermissions } from './contexts/PermissionsContext';
import { getModuleKey } from './config/permissionKeys';
import { PERMISSIONS } from './config/permissionKeys';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Login } from './components/Login';
import { AdvancedDashboard } from './components/AdvancedDashboard';
import { InvoiceForm } from './components/InvoiceForm';
import { InvoiceSuccess } from './components/InvoiceSuccess';
import { InvoiceViewer } from './components/InvoiceViewer';
import { POSSystem } from './components/POSSystem';
import { FullScreenPOS } from './components/FullScreenPOS';
import { ManagementHub } from './components/ManagementHub';
import { UniversalManagement } from './components/UniversalManagement';
import { ReportsAnalytics } from './components/ReportsAnalytics';
import { AdvancedSearch } from './components/AdvancedSearch';
// import { NotificationCenter } from './components/NotificationCenter';
import { AuditLogViewer } from './components/AuditLogViewer';
import { InternalChat } from './components/InternalChat';
import { AIAssistant } from './components/AIAssistant';
import { ChartOfAccounts } from './components/ChartOfAccounts';
import { InvoicesList } from './components/InvoicesList';
import { BranchAnalytics } from './components/BranchAnalytics';
// import { GlobalSearch } from './components/GlobalSearch';
import { FinancialDashboard } from './components/FinancialDashboard';
import { SmartNotifications } from './components/SmartNotifications';
import { LoyaltyProgram } from './components/LoyaltyProgram';
import { ToastContainer } from './components/Toast';
import { CommandPalette } from './components/CommandPalette';
import { CurrencyManagement } from './components/CurrencyManagement';
import { PaymentMethodsManagement } from './components/PaymentMethodsManagement';
import { BranchesManagement } from './components/BranchesManagement';
import { CurrenciesManagement } from './components/CurrenciesManagement';
import { BrandsManagement } from './components/BrandsManagement';
import { CompaniesManagement } from './components/CompaniesManagement';
import { UnitsManagement } from './components/UnitsManagement';
import { UsersManagement } from './components/UsersManagement';
import { RolesAndPermissions } from './components/RolesAndPermissions';
import { PermissionsPlaceholder } from './components/PermissionsPlaceholder';
import { PermissionsTypesManagement } from './components/PermissionsTypesManagement';
import { ScreensManagement } from './components/ScreensManagement';
import { StoresManagement } from './components/StoresManagement';
import { ProductGroupsManagement } from './components/ProductGroupsManagement';
import { ProductsManagement } from './components/ProductsManagement';
import { StorageShelvesManagement } from './components/StorageShelvesManagement';
import { ItemMovementManagement } from './components/ItemMovementManagement';
import { CustomerGroupsManagement } from './components/CustomerGroupsManagement';
import { NearExpiryManagement } from './components/NearExpiryManagement';
import { InventoryMatchManagement } from './components/InventoryMatchManagement';
import { InventoryCountManagement } from './components/InventoryCountManagement';
import { InventoryTransferManagement } from './components/InventoryTransferManagement';
import { InventoryIssueManagement } from './components/InventoryIssueManagement';
import { InventoryTransferReceivingManagement } from './components/InventoryTransferReceivingManagement';
import { InventorySupplyManagement } from './components/InventorySupplyManagement';
import { InventorySettlementManagement } from './components/InventorySettlementManagement';
import { PricingManagement } from './components/PricingManagement';
import { ItemPoliciesManagement } from './components/ItemPoliciesManagement';
import { SalesRepsManagement } from './components/SalesRepsManagement';
import { CustomersManagement } from './components/CustomersManagement';
import { SalesInvoicesManagement } from './components/SalesInvoicesManagement';
import { SalesInvoiceForm } from './components/SalesInvoicesManagement/SalesInvoiceForm';
import { FinancialChartOfAccounts } from './components/FinancialChartOfAccounts';
import { CostCentersManagement } from './components/CostCentersManagement';
import { AccountingPeriodsManagement } from './components/AccountingPeriodsManagement';
import { FiscalYearsManagement } from './components/FiscalYearsManagement';
import { TaxSetupsManagement } from './components/TaxSetupsManagement';
import { JournalEntriesManagement } from './components/JournalEntriesManagement';
import { PaymentVouchersManagement } from './components/PaymentVouchersManagement';
import { ReceiptVouchersManagement } from './components/ReceiptVouchersManagement';
import { OpeningBalancesManagement } from './components/OpeningBalancesManagement';
import BanksManagement from './components/BanksManagement';
import BankAccountsManagement from './components/BankAccountsManagement';
import CheckBooksManagement from './components/CheckBooksManagement';
import IssuedChecksManagement from './components/IssuedChecksManagement';
import { PostJournalsManagement } from './components/PostJournalsManagement';
import { UnpostJournalsManagement } from './components/UnpostJournalsManagement';
import { ReverseEntryManagement } from './components/ReverseEntryManagement';
import { MainLayout } from './layout/MainLayout';
import type { SubMenuItem } from './layout/types';
import { useAppModals } from './hooks/useAppModals';

const SuperAdminDashboard = lazy(() => import('./components/SuperAdminDashboard'));
const GeneralLedgerReport = lazy(() => import('./components/GeneralLedgerReport'));
const TrialBalanceReport = lazy(() => import('./components/TrialBalanceReport'));

const LazyFallback = () => (
  <div className="min-h-[200px] flex items-center justify-center">
    <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500 border-t-transparent" />
  </div>
);

function MainApp() {
  const { user, profile, loading, signOut } = useAuth();
  const [language, setLanguage] = useState<'en' | 'ar'>('ar');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showSuperAdmin, setShowSuperAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const checkSuperAdmin = async () => {
      if (!user?.id) {
        setIsSuperAdmin(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('super_admins')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .maybeSingle();

        setIsSuperAdmin(Boolean(data && !error));
        if (import.meta.env?.DEV && data && !error) {
          console.debug('Super admin check: user is Super Admin');
        }
      } catch {
        setIsSuperAdmin(false);
      }
    };
    checkSuperAdmin();
  }, [user]);
  const [currentSection, setCurrentSection] = useState<string>('dashboard');
  const [currentSubSection, setCurrentSubSection] = useState<string>('');
  const [activeSubMenuItem, setActiveSubMenuItem] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const modals = useAppModals();
  const {
    showInvoiceForm, setShowInvoiceForm,
    showInvoiceSuccess, setShowInvoiceSuccess,
    showInvoiceViewer, setShowInvoiceViewer,
    showManagementHub, setShowManagementHub,
    showUniversalManagement, setShowUniversalManagement,
    showReport, setShowReport,
    showSearch, setShowSearch,
    showFullScreenPOS, setShowFullScreenPOS,
    showNotifications, setShowNotifications,
    showAuditLogs, setShowAuditLogs,
    showChat, setShowChat,
    showChartOfAccounts, setShowChartOfAccounts,
    showCurrencyManagement, setShowCurrencyManagement,
    showCurrenciesManagement, setShowCurrenciesManagement,
    showBrandsManagement, setShowBrandsManagement,
    showPaymentMethods, setShowPaymentMethods,
    showBranchesManagement, setShowBranchesManagement,
    showCompaniesManagement, setShowCompaniesManagement,
    showUnitsManagement, setShowUnitsManagement,
    showUsersManagement, setShowUsersManagement,
    showStoresManagement, setShowStoresManagement,
    showProductGroupsManagement, setShowProductGroupsManagement,
    showProductsManagement, setShowProductsManagement,
    showShelvesManagement, setShowShelvesManagement,
    showItemMovementManagement, setShowItemMovementManagement,
    showCustomerGroupsManagement, setShowCustomerGroupsManagement,
    showSalesRepsManagement, setShowSalesRepsManagement,
    showCustomersManagement, setShowCustomersManagement,
    showSalesInvoiceManagement, setShowSalesInvoiceManagement,
    showSalesInvoicesManagement, setShowSalesInvoicesManagement,
    showNearExpiryManagement, setShowNearExpiryManagement,
    showInventoryMatchManagement, setShowInventoryMatchManagement,
    showInventoryCountManagement, setShowInventoryCountManagement,
    showInventoryTransferManagement, setShowInventoryTransferManagement,
    showInventoryIssueManagement, setShowInventoryIssueManagement,
    showInventoryTransferReceivingManagement, setShowInventoryTransferReceivingManagement,
    showInventorySupplyManagement, setShowInventorySupplyManagement,
    showInventorySettlementManagement, setShowInventorySettlementManagement,
    showPricingManagement, setShowPricingManagement,
    showItemPoliciesManagement, setShowItemPoliciesManagement,
    showCostCentersManagement, setShowCostCentersManagement,
    showAccountingPeriodsManagement, setShowAccountingPeriodsManagement,
    showFiscalYearsManagement, setShowFiscalYearsManagement,
    showTaxSetupsManagement, setShowTaxSetupsManagement,
    showFinancialChartOfAccounts, setShowFinancialChartOfAccounts,
    showJournalEntriesManagement, setShowJournalEntriesManagement,
    showLogoutConfirm, setShowLogoutConfirm,
    showPOSTypeSelector, setShowPOSTypeSelector,
    showPaymentVouchersManagement, setShowPaymentVouchersManagement,
    showReceiptVouchersManagement, setShowReceiptVouchersManagement,
    showGeneralLedgerReport, setShowGeneralLedgerReport,
    showTrialBalanceReport, setShowTrialBalanceReport,
    showOpeningBalancesManagement, setShowOpeningBalancesManagement,
    showBanksManagement, setShowBanksManagement,
    showBankAccountsManagement, setShowBankAccountsManagement,
    showCheckBooksManagement, setShowCheckBooksManagement,
    showIssuedChecksManagement, setShowIssuedChecksManagement,
    showPostJournalsManagement, setShowPostJournalsManagement,
    showUnpostJournalsManagement, setShowUnpostJournalsManagement,
    showReverseEntryManagement, setShowReverseEntryManagement,
    showRolesAndPermissions, setShowRolesAndPermissions,
    permissionsPlaceholderType, setPermissionsPlaceholderType,
  } = modals;
  const [invoiceType, setInvoiceType] = useState<'sale' | 'purchase'>('sale');
  const [savedInvoiceId, setSavedInvoiceId] = useState<string>('');
  const [savedInvoiceNumber, setSavedInvoiceNumber] = useState<string>('');
  const [viewInvoiceId, setViewInvoiceId] = useState<string>('');
  const [salesInvoiceViewId, setSalesInvoiceViewId] = useState<number | null>(null);
  const [managementModule, setManagementModule] = useState<'sales' | 'purchases' | 'inventory'>('sales');
  const [universalModule, setUniversalModule] = useState('');
  const [universalSubModule, setUniversalSubModule] = useState('');
  const [reportType, setReportType] = useState('');
  const [searchType, setSearchType] = useState('');

  const getSubMenuActions = (subItemId: string) => {
    const subMenus: Record<string, Array<{ id: string, icon: any, nameAr: string, nameEn: string }>> = {
      // ===== إدارة المبيعات =====
      'pos': [
        { id: 'pos-cash', icon: DollarSign, nameAr: 'نقدي', nameEn: 'Cash' },
        { id: 'pos-credit', icon: Clock, nameAr: 'آجل', nameEn: 'Credit' },
        { id: 'pos-card', icon: CreditCard, nameAr: 'بطاقة', nameEn: 'Card' },
        { id: 'pos-returns', icon: RotateCcw, nameAr: 'المرتجعات', nameEn: 'Returns' },
        { id: 'pos-shifts', icon: RefreshCw, nameAr: 'الورديات', nameEn: 'Shifts' },
        { id: 'pos-daily-report', icon: BarChart3, nameAr: 'تقرير يومي', nameEn: 'Daily Report' },
      ],
      // invoices: فتح فواتير المبيعات مباشرة بدون قائمة فرعية (بدون سهم الجروب)
      'returns': [
        { id: 'ret-new', icon: Plus, nameAr: 'مرتجع جديد', nameEn: 'New Return' },
        { id: 'ret-full', icon: RotateCcw, nameAr: 'مرتجع كامل', nameEn: 'Full Return' },
        { id: 'ret-partial', icon: PackageMinus, nameAr: 'مرتجع جزئي', nameEn: 'Partial Return' },
        { id: 'ret-damaged', icon: AlertTriangle, nameAr: 'تالف', nameEn: 'Damaged' },
        { id: 'ret-exchange', icon: Repeat, nameAr: 'استبدال', nameEn: 'Exchange' },
        { id: 'ret-refund', icon: DollarSign, nameAr: 'استرجاع مبلغ', nameEn: 'Refund' },
        { id: 'ret-reports', icon: BarChart3, nameAr: 'تقارير المرتجعات', nameEn: 'Returns Reports' },
      ],
      'quotes': [
        { id: 'quote-new', icon: Plus, nameAr: 'عرض سعر جديد', nameEn: 'New Quote' },
        { id: 'quote-pending', icon: Clock, nameAr: 'قيد الانتظار', nameEn: 'Pending' },
        { id: 'quote-approved', icon: CheckCircle, nameAr: 'معتمد', nameEn: 'Approved' },
        { id: 'quote-rejected', icon: XCircle, nameAr: 'مرفوض', nameEn: 'Rejected' },
        { id: 'quote-expired', icon: AlertCircle, nameAr: 'منتهي', nameEn: 'Expired' },
        { id: 'quote-converted', icon: Repeat, nameAr: 'محول لفاتورة', nameEn: 'Converted' },
        { id: 'quote-reports', icon: BarChart3, nameAr: 'تقارير العروض', nameEn: 'Quote Reports' },
      ],
      // customers: فتح إدارة العملاء مباشرة بدون قائمة فرعية (للتوافق مع النظام الموحد)
      'loyalty': [
        { id: 'loy-points', icon: Star, nameAr: 'النقاط', nameEn: 'Points' },
        { id: 'loy-rewards', icon: Gift, nameAr: 'المكافآت', nameEn: 'Rewards' },
        { id: 'loy-tiers', icon: Award, nameAr: 'المستويات', nameEn: 'Tiers' },
        { id: 'loy-history', icon: FileText, nameAr: 'السجل', nameEn: 'History' },
        { id: 'loy-reports', icon: BarChart3, nameAr: 'تقارير الولاء', nameEn: 'Loyalty Reports' },
      ],
      'delivery': [
        { id: 'del-new', icon: Plus, nameAr: 'طلب توصيل جديد', nameEn: 'New Delivery' },
        { id: 'del-pending', icon: Clock, nameAr: 'قيد التجهيز', nameEn: 'Pending' },
        { id: 'del-transit', icon: Truck, nameAr: 'قيد التوصيل', nameEn: 'In Transit' },
        { id: 'del-delivered', icon: CheckCircle, nameAr: 'تم التوصيل', nameEn: 'Delivered' },
        { id: 'del-failed', icon: XCircle, nameAr: 'فشل التوصيل', nameEn: 'Failed' },
        { id: 'del-tracking', icon: MapPin, nameAr: 'تتبع الشحنات', nameEn: 'Tracking' },
        { id: 'del-reports', icon: BarChart3, nameAr: 'تقارير التوصيل', nameEn: 'Delivery Reports' },
      ],
      'discounts': [
        { id: 'disc-new', icon: Plus, nameAr: 'خصم جديد', nameEn: 'New Discount' },
        { id: 'disc-percentage', icon: Percent, nameAr: 'نسبة مئوية', nameEn: 'Percentage' },
        { id: 'disc-fixed', icon: DollarSign, nameAr: 'مبلغ ثابت', nameEn: 'Fixed Amount' },
        { id: 'disc-seasonal', icon: Calendar, nameAr: 'موسمية', nameEn: 'Seasonal' },
        { id: 'disc-quantity', icon: Package, nameAr: 'كمية', nameEn: 'Quantity' },
        { id: 'disc-coupon', icon: Ticket, nameAr: 'كوبونات', nameEn: 'Coupons' },
        { id: 'disc-reports', icon: BarChart3, nameAr: 'تقارير الخصومات', nameEn: 'Discount Reports' },
      ],

      // ===== إدارة المشتريات =====
      'purchase-orders': [
        { id: 'po-new', icon: Plus, nameAr: 'طلب جديد', nameEn: 'New Order' },
        { id: 'po-pending', icon: Clock, nameAr: 'قيد الانتظار', nameEn: 'Pending' },
        { id: 'po-approved', icon: CheckCircle, nameAr: 'معتمد', nameEn: 'Approved' },
        { id: 'po-received', icon: PackageCheck, nameAr: 'مستلم', nameEn: 'Received' },
        { id: 'po-partial', icon: PackageMinus, nameAr: 'مستلم جزئي', nameEn: 'Partial' },
        { id: 'po-cancelled', icon: XCircle, nameAr: 'ملغي', nameEn: 'Cancelled' },
        { id: 'po-reports', icon: BarChart3, nameAr: 'تقارير الطلبات', nameEn: 'Order Reports' },
      ],
      'purchase-invoices': [
        { id: 'pi-new', icon: Plus, nameAr: 'فاتورة جديدة', nameEn: 'New Invoice' },
        { id: 'pi-cash', icon: DollarSign, nameAr: 'نقدية', nameEn: 'Cash' },
        { id: 'pi-credit', icon: Clock, nameAr: 'آجلة', nameEn: 'Credit' },
        { id: 'pi-tax', icon: Receipt, nameAr: 'ضريبية', nameEn: 'Tax' },
        { id: 'pi-import', icon: Globe, nameAr: 'استيراد', nameEn: 'Import' },
        { id: 'pi-local', icon: MapPin, nameAr: 'محلية', nameEn: 'Local' },
        { id: 'pi-paid', icon: CheckSquare, nameAr: 'مدفوعة', nameEn: 'Paid' },
        { id: 'pi-pending', icon: Clock, nameAr: 'معلقة', nameEn: 'Pending' },
        { id: 'pi-reports', icon: BarChart3, nameAr: 'تقارير الفواتير', nameEn: 'Invoice Reports' },
      ],
      'purchase-returns': [
        { id: 'pr-new', icon: Plus, nameAr: 'مرتجع جديد', nameEn: 'New Return' },
        { id: 'pr-quality', icon: AlertTriangle, nameAr: 'عيوب جودة', nameEn: 'Quality Issues' },
        { id: 'pr-damaged', icon: PackageX, nameAr: 'تالف', nameEn: 'Damaged' },
        { id: 'pr-excess', icon: PackageMinus, nameAr: 'فائض', nameEn: 'Excess' },
        { id: 'pr-wrong', icon: XCircle, nameAr: 'خطأ في الطلب', nameEn: 'Wrong Item' },
        { id: 'pr-refund', icon: DollarSign, nameAr: 'استرجاع مبلغ', nameEn: 'Refund' },
        { id: 'pr-reports', icon: BarChart3, nameAr: 'تقارير المرتجعات', nameEn: 'Return Reports' },
      ],
      'suppliers': [
        { id: 'sup-new', icon: Plus, nameAr: 'مورد جديد', nameEn: 'New Supplier' },
        { id: 'sup-local', icon: MapPin, nameAr: 'محلي', nameEn: 'Local' },
        { id: 'sup-international', icon: Globe, nameAr: 'دولي', nameEn: 'International' },
        { id: 'sup-active', icon: CheckCircle, nameAr: 'نشط', nameEn: 'Active' },
        { id: 'sup-balance', icon: DollarSign, nameAr: 'الأرصدة', nameEn: 'Balances' },
        { id: 'sup-statements', icon: FileText, nameAr: 'كشف حساب', nameEn: 'Account Statement' },
        { id: 'sup-evaluation', icon: Star, nameAr: 'التقييم', nameEn: 'Evaluation' },
        { id: 'sup-reports', icon: BarChart3, nameAr: 'تقارير الموردين', nameEn: 'Supplier Reports' },
      ],
      'purchase-requests': [
        { id: 'preq-new', icon: Plus, nameAr: 'طلب جديد', nameEn: 'New Request' },
        { id: 'preq-pending', icon: Clock, nameAr: 'قيد المراجعة', nameEn: 'Pending' },
        { id: 'preq-approved', icon: CheckCircle, nameAr: 'معتمد', nameEn: 'Approved' },
        { id: 'preq-rejected', icon: XCircle, nameAr: 'مرفوض', nameEn: 'Rejected' },
        { id: 'preq-urgent', icon: AlertCircle, nameAr: 'عاجل', nameEn: 'Urgent' },
        { id: 'preq-reports', icon: BarChart3, nameAr: 'تقارير الطلبات', nameEn: 'Request Reports' },
      ],
      'supplier-evaluation': [
        { id: 'eval-quality', icon: Star, nameAr: 'تقييم الجودة', nameEn: 'Quality Rating' },
        { id: 'eval-delivery', icon: Truck, nameAr: 'تقييم التوصيل', nameEn: 'Delivery Rating' },
        { id: 'eval-price', icon: DollarSign, nameAr: 'تقييم الأسعار', nameEn: 'Price Rating' },
        { id: 'eval-service', icon: Award, nameAr: 'تقييم الخدمة', nameEn: 'Service Rating' },
        { id: 'eval-reports', icon: BarChart3, nameAr: 'تقارير التقييم', nameEn: 'Evaluation Reports' },
      ],

      // ===== إدارة المخزون (قوائم فرعية معطّلة مع إخفاء أزرار لوحة المخزون) =====
      /*
      'warehouses': [
        { id: 'wh-new', icon: Plus, nameAr: 'مستودع جديد', nameEn: 'New Warehouse' },
        { id: 'wh-main', icon: Building2, nameAr: 'رئيسي', nameEn: 'Main' },
        { id: 'wh-branch', icon: Store, nameAr: 'فرعي', nameEn: 'Branch' },
        { id: 'wh-transfer', icon: Truck, nameAr: 'النقل', nameEn: 'Transfer' },
        { id: 'wh-inventory', icon: ClipboardCheck, nameAr: 'الجرد', nameEn: 'Inventory' },
        { id: 'wh-reports', icon: BarChart3, nameAr: 'تقارير المستودعات', nameEn: 'Warehouse Reports' },
      ],
      'stock-transfer': [
        { id: 'st-new', icon: Plus, nameAr: 'نقل جديد', nameEn: 'New Transfer' },
        { id: 'st-pending', icon: Clock, nameAr: 'قيد الانتظار', nameEn: 'Pending' },
        { id: 'st-transit', icon: Truck, nameAr: 'قيد النقل', nameEn: 'In Transit' },
        { id: 'st-completed', icon: CheckCircle, nameAr: 'مكتمل', nameEn: 'Completed' },
        { id: 'st-reports', icon: BarChart3, nameAr: 'تقارير النقل', nameEn: 'Transfer Reports' },
      ],
      */
      // 'stock-count': [
      //   { id: 'sc-new', icon: Plus, nameAr: 'جرد جديد', nameEn: 'New Count' },
      //   { id: 'sc-full', icon: ClipboardCheck, nameAr: 'جرد شامل', nameEn: 'Full Count' },
      //   { id: 'sc-partial', icon: ClipboardList, nameAr: 'جرد جزئي', nameEn: 'Partial Count' },
      //   { id: 'sc-cycle', icon: RefreshCw, nameAr: 'جرد دوري', nameEn: 'Cycle Count' },
      //   { id: 'sc-reports', icon: BarChart3, nameAr: 'تقارير الجرد', nameEn: 'Count Reports' },
      // ],
      /*
      'stock-alerts': [
        { id: 'sa-low', icon: AlertTriangle, nameAr: 'منخفض', nameEn: 'Low Stock' },
        { id: 'sa-out', icon: PackageX, nameAr: 'نفذ', nameEn: 'Out of Stock' },
        { id: 'sa-expiry', icon: Clock, nameAr: 'قرب الانتهاء', nameEn: 'Near Expiry' },
        { id: 'sa-settings', icon: Settings, nameAr: 'الإعدادات', nameEn: 'Settings' },
        { id: 'sa-reports', icon: BarChart3, nameAr: 'تقارير التنبيهات', nameEn: 'Alert Reports' },
      ],
      'expiry-tracking': [
        { id: 'et-expired', icon: XCircle, nameAr: 'منتهي', nameEn: 'Expired' },
        { id: 'et-near', icon: AlertCircle, nameAr: 'قريب الانتهاء', nameEn: 'Near Expiry' },
        { id: 'et-valid', icon: CheckCircle, nameAr: 'صالح', nameEn: 'Valid' },
        { id: 'et-reports', icon: BarChart3, nameAr: 'تقارير الصلاحية', nameEn: 'Expiry Reports' },
      ],
      'barcode': [
        { id: 'bc-generate', icon: Plus, nameAr: 'توليد باركود', nameEn: 'Generate Barcode' },
        { id: 'bc-print', icon: Printer, nameAr: 'طباعة', nameEn: 'Print' },
        { id: 'bc-scan', icon: Search, nameAr: 'مسح', nameEn: 'Scan' },
        { id: 'bc-reports', icon: BarChart3, nameAr: 'التقارير', nameEn: 'Reports' },
      ],
      */
      'inventory-operations': [
        // { id: 'invop-receive-transfer', icon: PackageCheck, nameAr: 'استلام أمر التحويل', nameEn: 'Receive Transfer Order' },
        { id: 'invop-transfer', icon: ArrowRightLeft, nameAr: 'تحويل مخزني', nameEn: 'Inventory Transfer' },
        { id: 'invop-issue', icon: ArrowUp, nameAr: 'صرف مخزني', nameEn: 'Inventory Issue' },
        { id: 'invop-receipt', icon: ArrowDown, nameAr: 'توريد مخزني', nameEn: 'Inventory Receipt' },
        { id: 'invop-settlement', icon: Scale, nameAr: 'التسوية المخزنية', nameEn: 'Inventory Settlement' },
      ],

      // ===== التقارير والتحليلات =====
      'sales-reports': [
        { id: 'sr-summary', icon: FileText, nameAr: 'ملخص المبيعات', nameEn: 'Sales Summary' },
        { id: 'sr-detailed', icon: FileSpreadsheet, nameAr: 'تفصيلي', nameEn: 'Detailed' },
        { id: 'sr-daily', icon: Calendar, nameAr: 'يومي', nameEn: 'Daily' },
        { id: 'sr-weekly', icon: Calendar, nameAr: 'أسبوعي', nameEn: 'Weekly' },
        { id: 'sr-monthly', icon: CalendarDays, nameAr: 'شهري', nameEn: 'Monthly' },
        { id: 'sr-yearly', icon: Calendar, nameAr: 'سنوي', nameEn: 'Yearly' },
        { id: 'sr-customer', icon: Users, nameAr: 'حسب العميل', nameEn: 'By Customer' },
        { id: 'sr-product', icon: Package, nameAr: 'حسب المنتج', nameEn: 'By Product' },
        { id: 'sr-category', icon: FolderTree, nameAr: 'حسب التصنيف', nameEn: 'By Category' },
        { id: 'sr-employee', icon: User, nameAr: 'حسب الموظف', nameEn: 'By Employee' },
        { id: 'sr-branch', icon: Building2, nameAr: 'حسب الفرع', nameEn: 'By Branch' },
        { id: 'sr-comparison', icon: GitCompare, nameAr: 'مقارنة', nameEn: 'Comparison' },
      ],
      'purchase-reports': [
        { id: 'pr-summary', icon: FileText, nameAr: 'ملخص المشتريات', nameEn: 'Purchase Summary' },
        { id: 'pr-detailed', icon: FileSpreadsheet, nameAr: 'تفصيلي', nameEn: 'Detailed' },
        { id: 'pr-daily', icon: Calendar, nameAr: 'يومي', nameEn: 'Daily' },
        { id: 'pr-monthly', icon: CalendarDays, nameAr: 'شهري', nameEn: 'Monthly' },
        { id: 'pr-yearly', icon: Calendar, nameAr: 'سنوي', nameEn: 'Yearly' },
        { id: 'pr-supplier', icon: Truck, nameAr: 'حسب المورد', nameEn: 'By Supplier' },
        { id: 'pr-product', icon: Package, nameAr: 'حسب المنتج', nameEn: 'By Product' },
        { id: 'pr-category', icon: FolderTree, nameAr: 'حسب التصنيف', nameEn: 'By Category' },
        { id: 'pr-comparison', icon: GitCompare, nameAr: 'مقارنة الموردين', nameEn: 'Supplier Comparison' },
      ],
      'inventory-reports': [
        { id: 'ir-current', icon: Package, nameAr: 'المخزون الحالي', nameEn: 'Current Stock' },
        { id: 'ir-valuation', icon: DollarSign, nameAr: 'تقييم المخزون', nameEn: 'Stock Valuation' },
        { id: 'ir-movement', icon: TrendingUp, nameAr: 'حركة المخزون', nameEn: 'Stock Movement' },
        { id: 'ir-aging', icon: Clock, nameAr: 'تقادم المخزون', nameEn: 'Stock Aging' },
        { id: 'ir-shortage', icon: AlertTriangle, nameAr: 'النواقص', nameEn: 'Shortage' },
        { id: 'ir-excess', icon: PackageMinus, nameAr: 'الفائض', nameEn: 'Excess' },
        { id: 'ir-best', icon: Star, nameAr: 'الأكثر مبيعاً', nameEn: 'Best Sellers' },
        { id: 'ir-slow', icon: TrendingDown, nameAr: 'بطيء الحركة', nameEn: 'Slow Moving' },
        { id: 'ir-dead', icon: XCircle, nameAr: 'راكد', nameEn: 'Dead Stock' },
        { id: 'ir-turnover', icon: RefreshCw, nameAr: 'معدل الدوران', nameEn: 'Turnover Rate' },
        { id: 'ir-abc', icon: BarChart3, nameAr: 'تحليل ABC', nameEn: 'ABC Analysis' },
      ],
      'financial-reports': [
        { id: 'fr-income', icon: ArrowUp, nameAr: 'الإيرادات', nameEn: 'Income Statement' },
        { id: 'fr-expense', icon: ArrowDown, nameAr: 'المصروفات', nameEn: 'Expenses' },
        { id: 'fr-profit', icon: TrendingUp, nameAr: 'الأرباح والخسائر', nameEn: 'Profit & Loss' },
        { id: 'fr-balance', icon: Scale, nameAr: 'الميزانية العمومية', nameEn: 'Balance Sheet' },
        { id: 'fr-cash', icon: Wallet, nameAr: 'التدفقات النقدية', nameEn: 'Cash Flow' },
        { id: 'fr-trial', icon: FileText, nameAr: 'ميزان المراجعة', nameEn: 'Trial Balance' },
        { id: 'fr-ledger', icon: Book, nameAr: 'دفتر الأستاذ', nameEn: 'General Ledger' },
        { id: 'fr-ratios', icon: Calculator, nameAr: 'النسب المالية', nameEn: 'Financial Ratios' },
      ],
      'profit-loss': [
        { id: 'pl-monthly', icon: CalendarDays, nameAr: 'شهري', nameEn: 'Monthly' },
        { id: 'pl-quarterly', icon: Calendar, nameAr: 'ربع سنوي', nameEn: 'Quarterly' },
        { id: 'pl-yearly', icon: Calendar, nameAr: 'سنوي', nameEn: 'Yearly' },
        { id: 'pl-comparison', icon: GitCompare, nameAr: 'مقارنة', nameEn: 'Comparison' },
        { id: 'pl-forecast', icon: TrendingUp, nameAr: 'التوقعات', nameEn: 'Forecast' },
      ],
      'tax-reports': [
        { id: 'tax-vat', icon: Receipt, nameAr: 'ضريبة القيمة المضافة', nameEn: 'VAT' },
        { id: 'tax-sales', icon: ShoppingCart, nameAr: 'ضريبة المبيعات', nameEn: 'Sales Tax' },
        { id: 'tax-purchases', icon: ShoppingBag, nameAr: 'ضريبة المشتريات', nameEn: 'Purchase Tax' },
        { id: 'tax-summary', icon: FileText, nameAr: 'ملخص ضريبي', nameEn: 'Tax Summary' },
        { id: 'tax-detailed', icon: FileSpreadsheet, nameAr: 'تقرير تفصيلي', nameEn: 'Detailed Report' },
        { id: 'tax-monthly', icon: CalendarDays, nameAr: 'شهري', nameEn: 'Monthly' },
        { id: 'tax-quarterly', icon: Calendar, nameAr: 'ربع سنوي', nameEn: 'Quarterly' },
      ],
      'customer-analysis': [
        { id: 'ca-segmentation', icon: Users, nameAr: 'تقسيم العملاء', nameEn: 'Customer Segmentation' },
        { id: 'ca-lifetime', icon: TrendingUp, nameAr: 'القيمة مدى الحياة', nameEn: 'Lifetime Value' },
        { id: 'ca-behavior', icon: Activity, nameAr: 'تحليل السلوك', nameEn: 'Behavior Analysis' },
        { id: 'ca-retention', icon: RefreshCw, nameAr: 'معدل الاحتفاظ', nameEn: 'Retention Rate' },
        { id: 'ca-churn', icon: TrendingDown, nameAr: 'معدل الفقد', nameEn: 'Churn Rate' },
        { id: 'ca-top', icon: Star, nameAr: 'أفضل العملاء', nameEn: 'Top Customers' },
      ],
      'product-performance': [
        { id: 'pp-bestsellers', icon: Star, nameAr: 'الأكثر مبيعاً', nameEn: 'Best Sellers' },
        { id: 'pp-profitability', icon: DollarSign, nameAr: 'الربحية', nameEn: 'Profitability' },
        { id: 'pp-trends', icon: TrendingUp, nameAr: 'الاتجاهات', nameEn: 'Trends' },
        { id: 'pp-seasonal', icon: Calendar, nameAr: 'الموسمية', nameEn: 'Seasonality' },
        { id: 'pp-margin', icon: Percent, nameAr: 'هامش الربح', nameEn: 'Profit Margin' },
        { id: 'pp-roi', icon: Target, nameAr: 'عائد الاستثمار', nameEn: 'ROI' },
      ],

      // ===== البحث والاستعلامات =====
      'quick-search': [
        { id: 'qs-all', icon: Search, nameAr: 'بحث شامل', nameEn: 'Search All' },
        { id: 'qs-invoices', icon: Receipt, nameAr: 'الفواتير', nameEn: 'Invoices' },
        { id: 'qs-products', icon: Package, nameAr: 'الأصناف', nameEn: 'Products' },
        { id: 'qs-customers', icon: Users, nameAr: 'العملاء', nameEn: 'Customers' },
      ],
      'customer-inquiry': [
        { id: 'ci-info', icon: User, nameAr: 'معلومات العميل', nameEn: 'Customer Info' },
        { id: 'ci-purchases', icon: ShoppingCart, nameAr: 'المشتريات', nameEn: 'Purchases' },
        { id: 'ci-balance', icon: DollarSign, nameAr: 'الرصيد', nameEn: 'Balance' },
        { id: 'ci-history', icon: FileText, nameAr: 'السجل', nameEn: 'History' },
      ],
      'product-inquiry': [
        { id: 'pi-info', icon: Package, nameAr: 'معلومات المنتج', nameEn: 'Product Info' },
        { id: 'pi-stock', icon: Warehouse, nameAr: 'المخزون', nameEn: 'Stock' },
        { id: 'pi-price', icon: DollarSign, nameAr: 'السعر', nameEn: 'Price' },
        { id: 'pi-movement', icon: TrendingUp, nameAr: 'الحركة', nameEn: 'Movement' },
      ],

      // ===== الحسابات والمالية =====
      'accounts': [
        { id: 'acc-assets', icon: TrendingUp, nameAr: 'الأصول', nameEn: 'Assets' },
        { id: 'acc-liabilities', icon: TrendingDown, nameAr: 'الخصوم', nameEn: 'Liabilities' },
        { id: 'acc-equity', icon: DollarSign, nameAr: 'حقوق الملكية', nameEn: 'Equity' },
        { id: 'acc-revenue', icon: ArrowUp, nameAr: 'الإيرادات', nameEn: 'Revenue' },
        { id: 'acc-expenses', icon: ArrowDown, nameAr: 'المصروفات', nameEn: 'Expenses' },
        { id: 'acc-reports', icon: BarChart3, nameAr: 'تقارير الحسابات', nameEn: 'Account Reports' },
      ],

      'payments': [
        { id: 'pmt-new', icon: Plus, nameAr: 'دفع جديد', nameEn: 'New Payment' },
        { id: 'pmt-cash', icon: DollarSign, nameAr: 'نقدي', nameEn: 'Cash' },
        { id: 'pmt-bank', icon: Building2, nameAr: 'بنكي', nameEn: 'Bank' },
        { id: 'pmt-check', icon: FileCheck, nameAr: 'شيك', nameEn: 'Check' },
        { id: 'pmt-card', icon: CreditCard, nameAr: 'بطاقة', nameEn: 'Card' },
        { id: 'pmt-transfer', icon: ArrowRightLeft, nameAr: 'تحويل', nameEn: 'Transfer' },
        { id: 'pmt-pending', icon: Clock, nameAr: 'معلق', nameEn: 'Pending' },
        { id: 'pmt-completed', icon: CheckCircle, nameAr: 'مكتمل', nameEn: 'Completed' },
        { id: 'pmt-reports', icon: BarChart3, nameAr: 'تقارير المدفوعات', nameEn: 'Payment Reports' },
      ],
      'receipts': [
        { id: 'rcp-new', icon: Plus, nameAr: 'إيصال جديد', nameEn: 'New Receipt' },
        { id: 'rcp-cash', icon: DollarSign, nameAr: 'نقدي', nameEn: 'Cash' },
        { id: 'rcp-bank', icon: Building2, nameAr: 'بنكي', nameEn: 'Bank' },
        { id: 'rcp-check', icon: FileCheck, nameAr: 'شيك', nameEn: 'Check' },
        { id: 'rcp-card', icon: CreditCard, nameAr: 'بطاقة', nameEn: 'Card' },
        { id: 'rcp-pending', icon: Clock, nameAr: 'معلق', nameEn: 'Pending' },
        { id: 'rcp-completed', icon: CheckCircle, nameAr: 'مكتمل', nameEn: 'Completed' },
        { id: 'rcp-reports', icon: BarChart3, nameAr: 'تقارير الإيصالات', nameEn: 'Receipt Reports' },
      ],
      'expenses': [
        { id: 'exp-new', icon: Plus, nameAr: 'مصروف جديد', nameEn: 'New Expense' },
        { id: 'exp-operational', icon: Settings, nameAr: 'تشغيلية', nameEn: 'Operational' },
        { id: 'exp-admin', icon: Briefcase, nameAr: 'إدارية', nameEn: 'Administrative' },
        { id: 'exp-salary', icon: Users, nameAr: 'رواتب', nameEn: 'Salaries' },
        { id: 'exp-rent', icon: Home, nameAr: 'إيجار', nameEn: 'Rent' },
        { id: 'exp-utilities', icon: Zap, nameAr: 'خدمات', nameEn: 'Utilities' },
        { id: 'exp-marketing', icon: Target, nameAr: 'تسويق', nameEn: 'Marketing' },
        { id: 'exp-maintenance', icon: Wrench, nameAr: 'صيانة', nameEn: 'Maintenance' },
        { id: 'exp-other', icon: MoreHorizontal, nameAr: 'أخرى', nameEn: 'Other' },
        { id: 'exp-reports', icon: BarChart3, nameAr: 'تقارير المصروفات', nameEn: 'Expense Reports' },
      ],
      'journals': [
        { id: 'jr-manage', icon: Calculator, nameAr: 'إدارة القيود', nameEn: 'Manage Journals' },
        { id: 'jr-post', icon: CheckCircle, nameAr: 'ترحيل القيود', nameEn: 'Post Journals' },
        { id: 'jr-unpost', icon: RotateCcw, nameAr: 'إلغاء الترحيل', nameEn: 'Unpost Journals' },
        { id: 'jr-reverse', icon: ArrowRightLeft, nameAr: 'عكس قيد', nameEn: 'Reverse Entry' },
        { id: 'jr-reports', icon: BarChart3, nameAr: 'تقارير القيود', nameEn: 'Journal Reports' },
      ],
      'banks': [
        { id: 'bank-definitions', icon: Building2, nameAr: 'تعريف البنوك', nameEn: 'Banks Definitions' },
        { id: 'bank-new', icon: Plus, nameAr: 'حساب بنكي جديد', nameEn: 'New Bank Account' },
        { id: 'bank-accounts', icon: Building2, nameAr: 'الحسابات البنكية', nameEn: 'Bank Accounts' },
        { id: 'bank-deposits', icon: ArrowUp, nameAr: 'الإيداعات', nameEn: 'Deposits' },
        { id: 'bank-withdrawals', icon: ArrowDown, nameAr: 'السحوبات', nameEn: 'Withdrawals' },
        { id: 'bank-transfers', icon: ArrowRightLeft, nameAr: 'التحويلات', nameEn: 'Transfers' },
        { id: 'bank-reconciliation', icon: CheckSquare, nameAr: 'التسوية البنكية', nameEn: 'Reconciliation' },
        { id: 'bank-statements', icon: FileText, nameAr: 'كشف حساب', nameEn: 'Bank Statement' },
        { id: 'bank-reports', icon: BarChart3, nameAr: 'تقارير البنوك', nameEn: 'Bank Reports' },
      ],
      'cash': [
        { id: 'cash-register', icon: DollarSign, nameAr: 'الخزينة', nameEn: 'Cash Register' },
        { id: 'cash-in', icon: ArrowUp, nameAr: 'إيداع نقدي', nameEn: 'Cash In' },
        { id: 'cash-out', icon: ArrowDown, nameAr: 'سحب نقدي', nameEn: 'Cash Out' },
        { id: 'cash-count', icon: Calculator, nameAr: 'عد النقدية', nameEn: 'Cash Count' },
        { id: 'cash-transfer', icon: ArrowRightLeft, nameAr: 'تحويل نقدي', nameEn: 'Cash Transfer' },
        { id: 'cash-reconciliation', icon: CheckSquare, nameAr: 'تسوية الخزينة', nameEn: 'Cash Reconciliation' },
        { id: 'cash-reports', icon: BarChart3, nameAr: 'تقارير النقدية', nameEn: 'Cash Reports' },
      ],
      'budget': [
        { id: 'bdg-new', icon: Plus, nameAr: 'ميزانية جديدة', nameEn: 'New Budget' },
        { id: 'bdg-annual', icon: Calendar, nameAr: 'سنوية', nameEn: 'Annual' },
        { id: 'bdg-quarterly', icon: Calendar, nameAr: 'ربع سنوية', nameEn: 'Quarterly' },
        { id: 'bdg-monthly', icon: CalendarDays, nameAr: 'شهرية', nameEn: 'Monthly' },
        { id: 'bdg-vs-actual', icon: GitCompare, nameAr: 'مقارنة بالفعلي', nameEn: 'vs Actual' },
        { id: 'bdg-variance', icon: TrendingUp, nameAr: 'تحليل الانحراف', nameEn: 'Variance Analysis' },
        { id: 'bdg-forecast', icon: Target, nameAr: 'التوقعات', nameEn: 'Forecast' },
        { id: 'bdg-reports', icon: BarChart3, nameAr: 'تقارير الميزانية', nameEn: 'Budget Reports' },
      ],
      'assets': [
        { id: 'ast-new', icon: Plus, nameAr: 'أصل جديد', nameEn: 'New Asset' },
        { id: 'ast-fixed', icon: Building2, nameAr: 'أصول ثابتة', nameEn: 'Fixed Assets' },
        { id: 'ast-current', icon: Package, nameAr: 'أصول متداولة', nameEn: 'Current Assets' },
        { id: 'ast-depreciation', icon: TrendingDown, nameAr: 'الإهلاك', nameEn: 'Depreciation' },
        { id: 'ast-disposal', icon: XCircle, nameAr: 'استبعاد', nameEn: 'Disposal' },
        // { id: 'ast-maintenance', icon: Wrench, nameEn: 'الصيانة', nameEn: 'Maintenance' },
        { id: 'ast-valuation', icon: DollarSign, nameAr: 'التقييم', nameEn: 'Valuation' },
        { id: 'ast-reports', icon: BarChart3, nameAr: 'تقارير الأصول', nameEn: 'Asset Reports' },
      ],
      // 'cost-centers': [
      //   { id: 'cc-new', icon: Plus, nameAr: 'مركز تكلفة جديد', nameEn: 'New Cost Center' },
      //   { id: 'cc-departments', icon: Building2, nameAr: 'الأقسام', nameEn: 'Departments' },
      //   { id: 'cc-projects', icon: Target, nameAr: 'المشاريع', nameEn: 'Projects' },
      //   { id: 'cc-branches', icon: Store, nameAr: 'الفروع', nameEn: 'Branches' },
      //   { id: 'cc-allocation', icon: GitCompare, nameAr: 'توزيع التكاليف', nameEn: 'Cost Allocation' },
      //   { id: 'cc-analysis', icon: BarChart3, nameAr: 'تحليل التكاليف', nameEn: 'Cost Analysis' },
      //   { id: 'cc-reports', icon: FileText, nameAr: 'تقارير مراكز التكلفة', nameEn: 'Cost Center Reports' },
      // ],
      // ===== الصلاحيات والأدوار - من لوحة تحكم نظام الصلاحيات =====
      'permissions-hr': [
        { id: 'perm-users', icon: Users, nameAr: 'إدارة المستخدمين', nameEn: 'User Management' },
        { id: 'perm-roles', icon: Shield, nameAr: 'إدارة الأدوار', nameEn: 'Role Management' },
        { id: 'perm-types', icon: Key, nameAr: 'إدارة أنواع الصلاحيات', nameEn: 'Permissions Types Management' },
        { id: 'perm-screens', icon: Monitor, nameAr: 'إدارة الشاشات', nameEn: 'Screens Management' },
      ],
    };
    return subMenus[subItemId] || [];
  };

  const mainMenu = [
    {
      id: 'dashboard',
      icon: LayoutDashboard,
      nameAr: 'لوحة التحكم',
      nameEn: 'Dashboard',
      color: 'from-sky-500 to-blue-600',
      subItems: [
        { id: 'analytics', icon: Activity, nameAr: 'التحليلات المتقدمة', nameEn: 'Advanced Analytics' },
        { id: 'kpi', icon: TrendingUp, nameAr: 'مؤشرات الأداء', nameEn: 'KPI Indicators' },
        { id: 'realtime', icon: Zap, nameAr: 'البيانات الحية', nameEn: 'Real-time Data' },
        { id: 'branches-analytics', icon: Building2, nameAr: 'تحليلات الفروع', nameEn: 'Branch Analytics' },
        { id: 'financial', icon: DollarSign, nameAr: '💰 اللوحة المالية - جديد', nameEn: '💰 Financial Dashboard - NEW' },
      ]
    },
    {
      id: 'permissions-hr',
      icon: Shield,
      nameAr: 'الصلاحيات والأدوار',
      nameEn: 'Permissions & Roles',
      color: 'from-fuchsia-500 to-pink-500',
      subItems: [
        { id: 'perm-users', icon: Users, nameAr: 'إدارة المستخدمين', nameEn: 'User Management' },
        { id: 'perm-roles', icon: Shield, nameAr: 'إدارة الأدوار', nameEn: 'Role Management' },
        { id: 'perm-types', icon: Key, nameAr: 'إدارة أنواع الصلاحيات', nameEn: 'Permissions Types Management' },
        { id: 'perm-screens', icon: Monitor, nameAr: 'إدارة الشاشات', nameEn: 'Screens Management' },
      ]
    },
    {
      id: 'settings',
      icon: Settings,
      nameAr: 'الإعدادات المتقدمة',
      nameEn: 'Advanced Settings',
      color: 'from-gray-800 to-gray-900',
      subItems: [
        { id: 'company', icon: Building2, nameAr: 'بيانات الشركة', nameEn: 'Company Info' },
        { id: 'branches', icon: Store, nameAr: 'إدارة الفروع', nameEn: 'Branch Management' },
        // { id: 'brands', icon: Tag, nameAr: 'البراندات', nameEn: 'Brands' },
        { id: 'units', icon: Package, nameAr: 'الوحدات', nameEn: 'Units' },
        { id: 'users', icon: Users, nameAr: 'المستخدمين', nameEn: 'Users' },
        { id: 'permissions-hr', icon: Shield, nameAr: 'الصلاحيات والأدوار', nameEn: 'Permissions & Roles' },
        { id: 'stores', icon: Warehouse, nameAr: 'المخازن', nameEn: 'Stores' },
        // { id: 'loyalty', icon: Award, nameAr: 'نظام الولاء', nameEn: 'Loyalty Program' },
        { id: 'ai', icon: Zap, nameAr: 'الذكاء الاصطناعي', nameEn: 'AI Features' },
        // { id: 'notifications', icon: Bell, nameAr: 'الإشعارات', nameEn: 'Notifications' },
        // { id: 'integrations', icon: Globe, nameAr: 'التكاملات الخارجية', nameEn: 'External Integrations' },
        { id: 'audit-logs', icon: Shield, nameAr: 'سجل التدقيق', nameEn: 'Audit Trail' },
        // { id: 'backup', icon: Shield, nameAr: 'النسخ الاحتياطي', nameEn: 'Backup & Restore' },
        // { id: 'security', icon: Shield, nameAr: 'الأمان', nameEn: 'Security' },
        // { id: 'general', icon: Settings, nameAr: 'إعدادات عامة', nameEn: 'General Settings' },
      ]
    },
    {
      id: 'accounting',
      icon: Calculator,
      nameAr: 'الحسابات والمالية',
      nameEn: 'Accounting & Finance',
      color: 'from-green-500 to-emerald-600',
      subItems: [
        { id: 'accounts', icon: Calculator, nameAr: 'شجرة الحسابات', nameEn: 'Chart of Accounts' },
        { id: 'financial-chart', icon: FolderTree, nameAr: 'الدليل المالي', nameEn: 'Financial Chart' },
        // { id: 'payment-methods', icon: CreditCard, nameAr: 'طرق الدفع', nameEn: 'Payment Methods' },
        { id: 'fiscal-years', icon: CalendarDays, nameAr: 'السنوات المالية', nameEn: 'Fiscal Years' },

        { id: 'accounting-periods', icon: Calendar, nameAr: 'الفترات المحاسبية', nameEn: 'Accounting Periods' },
        { id: 'opening-balances', icon: FileText, nameAr: 'الأرصدة الافتتاحية', nameEn: 'Opening Balances' },


        { id: 'journals', icon: FileText, nameAr: 'القيود اليومية', nameEn: 'Journal Entries' },
        { id: 'payment-vouchers', icon: Wallet, nameAr: 'سندات الصرف', nameEn: 'Payment Vouchers' },
        { id: 'receipt-vouchers', icon: Receipt, nameAr: 'سندات القبض', nameEn: 'Receipt Vouchers' },
        { id: 'general-ledger', icon: FileText, nameAr: 'دفتر الأستاذ العام', nameEn: 'General Ledger' },
        { id: 'trial-balance', icon: FileBarChart, nameAr: 'ميزان المراجعة', nameEn: 'Trial Balance' },
        { id: 'payments', icon: DollarSign, nameAr: 'المدفوعات', nameEn: 'Payments' },
        { id: 'receipts', icon: Receipt, nameAr: 'المقبوضات', nameEn: 'Receipts' },
        { id: 'banks', icon: Building2, nameAr: 'إدارة البنوك', nameEn: 'Bank Management' },

        { id: 'cost-centers', icon: GitCompare, nameAr: 'مراكز التكلفة', nameEn: 'Cost Centers' },
        { id: 'tax-setups', icon: Receipt, nameAr: 'الضرائب', nameEn: 'Tax Setups' },
        { id: 'currencies', icon: Globe, nameAr: 'العملات', nameEn: 'Currencies' },
        { id: 'checkbooks', icon: BookOpen, nameAr: 'دفاتر الشيكات', nameEn: 'Checkbooks' },
        { id: 'issued-checks', icon: CheckSquare, nameAr: 'الشيكات الصادرة', nameEn: 'Issued Checks' },
        { id: 'cash', icon: Wallet, nameAr: 'الخزينة', nameEn: 'Cash Management' },
        { id: 'budget', icon: Target, nameAr: 'الميزانية', nameEn: 'Budget' },
        // { id: 'assets', icon: Building2, nameAr: 'الأصول', nameEn: 'Assets' },
        // { id: 'expenses', icon: ShoppingBag, nameAr: 'المصروفات', nameEn: 'Expenses' },

      ]
    },
    {
      id: 'inventory',
      icon: Package,
      nameAr: 'إدارة المخزون والجرد',
      nameEn: 'Inventory Management',
      color: 'from-red-500 to-rose-600',
      subItems: [
        { id: 'categories', icon: ClipboardList, nameAr: 'المجموعات المخزنية', nameEn: 'Categories' },
        { id: 'products', icon: Package, nameAr: 'إدارة الأصناف', nameEn: 'Product Management' },
        /* مخفي مؤقتاً — إلغاء التعليق لإظهار الأزرار في لوحة المخزون
        { id: 'warehouses', icon: Warehouse, nameAr: 'المستودعات', nameEn: 'Warehouses' },
        { id: 'stock-transfer', icon: TrendingUp, nameAr: 'نقل المخزون', nameEn: 'Stock Transfer' },
        */
        { id: 'stock-count', icon: ClipboardList, nameAr: 'جرد المخزون', nameEn: 'Stock Count' },
        /*
        { id: 'stock-alerts', icon: Bell, nameAr: 'تنبيهات المخزون', nameEn: 'Stock Alerts' },
        { id: 'expiry-tracking', icon: Activity, nameAr: 'تتبع الصلاحيات', nameEn: 'Expiry Tracking' },
        { id: 'barcode', icon: Package, nameAr: 'إدارة الباركود', nameEn: 'Barcode Management' },
        { id: 'shelves', icon: Layers, nameAr: 'الرفوف المخزنية', nameEn: 'Storage Shelves' },
        { id: 'item-movement', icon: ArrowRightLeft, nameAr: 'حركة الأصناف', nameEn: 'Item Movement' },
        { id: 'near-expiry', icon: AlertTriangle, nameAr: 'الأصناف قريبة الانتهاء', nameEn: 'Near Expiry Items' },
        { id: 'inventory-match', icon: ClipboardCheck, nameAr: 'مطابقة الأصناف المجرودة', nameEn: 'Matching Inventoried Items' },
        { id: 'item-policies', icon: Shield, nameAr: 'سياسة الأصناف', nameEn: 'Item Policies' },
        */
        { id: 'item-pricing', icon: Tag, nameAr: 'تسعير الأصناف', nameEn: 'Item Pricing' },
        { id: 'inventory-operations', icon: ArrowRightLeft, nameAr: 'العمليات المخزنية', nameEn: 'Inventory Operations' },
      ]
    },
    {
      id: 'sales',
      icon: ShoppingCart,
      nameAr: 'إدارة المبيعات والعملاء',
      nameEn: 'Sales Management',
      color: 'from-emerald-500 to-teal-600',
      subItems: [
        { id: 'invoices', icon: Receipt, nameAr: 'فواتير المبيعات', nameEn: 'Sales Invoices' },
        { id: 'sales-reps', icon: UserCheck, nameAr: 'المناديب', nameEn: 'Sales Reps' },
        { id: 'customers', icon: UserPlus, nameAr: 'إدارة العملاء', nameEn: 'Customer Management' },
        { id: 'customer-groups', icon: Users, nameAr: 'تصنيفات العملاء', nameEn: 'Customer Categories' },
        /* مخفي — إلغاء التعليق لإظهار أزرار إضافية في لوحة المبيعات
        { id: 'pos', icon: Store, nameAr: 'نقاط البيع', nameEn: 'Point of Sale' },
        { id: 'returns', icon: RotateCcw, nameAr: 'مرتجع المبيعات', nameEn: 'Sales Returns' },
        { id: 'quotes', icon: FileCheck, nameAr: 'عروض الأسعار', nameEn: 'Price Quotes' },
        { id: 'loyalty', icon: Gift, nameAr: '🎁 برنامج الولاء - جديد', nameEn: '🎁 Loyalty Program - NEW' },
        { id: 'delivery', icon: Truck, nameAr: 'إدارة التوصيل', nameEn: 'Delivery Management' },
        { id: 'discounts', icon: Award, nameAr: 'الخصومات والعروض', nameEn: 'Discounts & Offers' },
        */
      ]
    },
    /* مخفي مؤقتاً — إلغاء التعليق لإظهار قسم إدارة المشتريات في القائمة
    {
      id: 'purchases',
      icon: ShoppingBag,
      nameAr: 'إدارة المشتريات',
      nameEn: 'Purchases Management',
      color: 'from-amber-500 to-orange-600',
      subItems: [
        { id: 'purchase-orders', icon: ClipboardList, nameAr: 'طلبات الشراء', nameEn: 'Purchase Orders' },
        { id: 'purchase-invoices', icon: Receipt, nameAr: 'فواتير المشتريات', nameEn: 'Purchase Invoices' },
        { id: 'purchase-returns', icon: RotateCcw, nameAr: 'مرتجع المشتريات', nameEn: 'Purchase Returns' },
        { id: 'suppliers', icon: Truck, nameAr: 'إدارة الموردين', nameEn: 'Supplier Management' },
        { id: 'purchase-requests', icon: FileText, nameAr: 'طلبات التوريد', nameEn: 'Supply Requests' },
        { id: 'supplier-evaluation', icon: Award, nameAr: 'تقييم الموردين', nameEn: 'Supplier Evaluation' },
      ]
    },
    */
    /* مخفي مؤقتاً — إلغاء التعليق لإظهار قسم التقارير والتحليلات في القائمة
    {
      id: 'reports',
      icon: FileText,
      nameAr: 'التقارير والتحليلات',
      nameEn: 'Reports & Analytics',
      color: 'from-blue-500 to-cyan-600',
      subItems: [
        { id: 'sales-reports', icon: BarChart3, nameAr: 'تقارير المبيعات', nameEn: 'Sales Reports' },
        { id: 'purchase-reports', icon: PieChart, nameAr: 'تقارير المشتريات', nameEn: 'Purchase Reports' },
        { id: 'inventory-reports', icon: Activity, nameAr: 'تقارير المخزون', nameEn: 'Inventory Reports' },
        { id: 'financial-reports', icon: Calculator, nameAr: 'التقارير المالية', nameEn: 'Financial Reports' },
        { id: 'profit-loss', icon: TrendingUp, nameAr: 'الأرباح والخسائر', nameEn: 'Profit & Loss' },
        { id: 'tax-reports', icon: FileText, nameAr: 'التقارير الضريبية', nameEn: 'Tax Reports' },
        { id: 'customer-analysis', icon: Users, nameAr: 'تحليل العملاء', nameEn: 'Customer Analysis' },
        { id: 'product-performance', icon: Activity, nameAr: 'أداء الأصناف', nameEn: 'Product Performance' },
      ]
    },
    */
    {
      id: 'inquiries',
      icon: Search,
      nameAr: 'الاستعلامات والبحث',
      nameEn: 'Inquiries & Search',
      color: 'from-yellow-500 to-amber-600',
      subItems: [
        { id: 'quick-search', icon: Zap, nameAr: 'البحث السريع', nameEn: 'Quick Search' },
        { id: 'customer-inquiry', icon: UserCheck, nameAr: 'استعلام عن عميل', nameEn: 'Customer Inquiry' },
        { id: 'product-inquiry', icon: Package, nameAr: 'استعلام عن منتج', nameEn: 'Product Inquiry' },
        { id: 'invoice-inquiry', icon: Receipt, nameAr: 'استعلام عن فاتورة', nameEn: 'Invoice Inquiry' },
        { id: 'stock-inquiry', icon: Warehouse, nameAr: 'استعلام عن المخزون', nameEn: 'Stock Inquiry' },
        { id: 'transaction-history', icon: Activity, nameAr: 'سجل العمليات', nameEn: 'Transaction History' },
      ]
    },
    {
      id: 'hr',
      icon: Users,
      nameAr: 'إدارة الموارد البشرية',
      nameEn: 'HR Management',
      color: 'from-fuchsia-500 to-pink-600',
      subItems: [
        { id: 'employees', icon: Users, nameAr: 'إدارة الموظفين', nameEn: 'Employee Management' },
        { id: 'attendance', icon: UserCheck, nameAr: 'الحضور والانصراف', nameEn: 'Attendance' },
        { id: 'leaves', icon: FileText, nameAr: 'الإجازات والغياب', nameEn: 'Leaves & Absence' },
        { id: 'payroll', icon: Calculator, nameAr: 'الرواتب والمكافآت', nameEn: 'Payroll & Bonuses' },
        { id: 'performance', icon: Award, nameAr: 'تقييم الأداء', nameEn: 'Performance Review' },
        { id: 'shifts', icon: Activity, nameAr: 'الورديات', nameEn: 'Shifts' },
      ]
    },

    {
      id: 'assets',
      icon: Laptop,
      nameAr: 'إدارة الأصول',
      nameEn: 'Assets Management',
      color: 'from-violet-500 to-purple-600',
      subItems: [
        { id: 'fixed-assets', icon: Building2, nameAr: 'الأصول الثابتة', nameEn: 'Fixed Assets' },
        { id: 'vehicles', icon: Car, nameAr: 'المركبات', nameEn: 'Vehicles' },
        { id: 'properties', icon: Home, nameAr: 'العقارات', nameEn: 'Properties' },
        { id: 'equipment', icon: Laptop, nameAr: 'الأجهزة والمعدات', nameEn: 'Equipment' },
        { id: 'tools', icon: Hammer, nameAr: 'الأدوات', nameEn: 'Tools' },
        { id: 'maintenance', icon: Wrench, nameAr: 'الصيانة', nameEn: 'Maintenance' },
        { id: 'depreciation', icon: TrendingDown, nameAr: 'الإهلاك', nameEn: 'Depreciation' },
        { id: 'asset-register', icon: FileSpreadsheet, nameAr: 'سجل الأصول', nameEn: 'Asset Register' },
        { id: 'asset-transfer', icon: RefreshCw, nameAr: 'نقل الأصول', nameEn: 'Asset Transfer' },
        { id: 'asset-disposal', icon: RotateCcw, nameAr: 'التخلص من الأصول', nameEn: 'Asset Disposal' },
      ]
    },
    {
      id: 'crm',
      icon: Target,
      nameAr: 'إدارة علاقات العملاء',
      nameEn: 'Customer Relationship',
      color: 'from-indigo-500 to-blue-600',
      subItems: [
        { id: 'opportunities', icon: Target, nameAr: 'الفرص البيعية', nameEn: 'Sales Opportunities' },
        { id: 'contact-history', icon: Phone, nameAr: 'سجل الاتصالات', nameEn: 'Contact History' },
        { id: 'campaigns', icon: Mail, nameAr: 'الحملات التسويقية', nameEn: 'Marketing Campaigns' },
        { id: 'complaints', icon: MessageSquare, nameAr: 'الشكاوى والاقتراحات', nameEn: 'Complaints & Suggestions' },
        { id: 'customer-rating', icon: Star, nameAr: 'تقييم العملاء', nameEn: 'Customer Rating' },
        { id: 'loyalty-programs', icon: Gift, nameAr: 'برامج الولاء', nameEn: 'Loyalty Programs' },
        { id: 'customer-behavior', icon: Activity, nameAr: 'تحليل سلوك العملاء', nameEn: 'Customer Behavior' },
        { id: 'auto-communication', icon: Zap, nameAr: 'التواصل التلقائي', nameEn: 'Automated Communication' },
      ]
    },
    {
      id: 'contracts',
      icon: FileCheck,
      nameAr: 'إدارة العقود',
      nameEn: 'Contracts Management',
      color: 'from-teal-500 to-cyan-600',
      subItems: [
        { id: 'customer-contracts', icon: UserPlus, nameAr: 'عقود العملاء', nameEn: 'Customer Contracts' },
        { id: 'supplier-contracts', icon: Truck, nameAr: 'عقود الموردين', nameEn: 'Supplier Contracts' },
        { id: 'rental-contracts', icon: Home, nameAr: 'عقود الإيجار', nameEn: 'Rental Contracts' },
        { id: 'employee-contracts', icon: Users, nameAr: 'عقود الموظفين', nameEn: 'Employee Contracts' },
        { id: 'renewal-alerts', icon: Bell, nameAr: 'تنبيهات التجديد', nameEn: 'Renewal Alerts' },
        { id: 'contract-evaluation', icon: Star, nameAr: 'تقييم العقود', nameEn: 'Contract Evaluation' },
        { id: 'contract-templates', icon: FileText, nameAr: 'نماذج العقود', nameEn: 'Contract Templates' },
        { id: 'contract-archive', icon: Package, nameAr: 'أرشيف العقود', nameEn: 'Contract Archive' },
      ]
    },
    {
      id: 'customer-service',
      icon: HeadphonesIcon,
      nameAr: 'إدارة خدمة العملاء',
      nameEn: 'Customer Service',
      color: 'from-cyan-500 to-blue-600',
      subItems: [
        { id: 'ticketing', icon: Ticket, nameAr: 'نظام التذاكر', nameEn: 'Ticketing System' },
        { id: 'live-chat', icon: MessageSquare, nameAr: 'الدردشة المباشرة', nameEn: 'Live Chat' },
        { id: 'call-center', icon: Phone, nameAr: 'مركز الاتصال', nameEn: 'Call Center' },
        { id: 'email-management', icon: Mail, nameAr: 'إدارة البريد الإلكتروني', nameEn: 'Email Management' },
        { id: 'service-rating', icon: Star, nameAr: 'تقييم الخدمة', nameEn: 'Service Rating' },
        { id: 'performance-reports', icon: BarChart3, nameAr: 'تقارير الأداء', nameEn: 'Performance Reports' },
        { id: 'auto-responses', icon: Zap, nameAr: 'الردود الآلية', nameEn: 'Automated Responses' },
        { id: 'knowledge-base', icon: Book, nameAr: 'قاعدة المعرفة', nameEn: 'Knowledge Base' },
      ]
    },
    {
      id: 'projects',
      icon: FolderKanban,
      nameAr: 'إدارة المشاريع',
      nameEn: 'Project Management',
      color: 'from-purple-500 to-pink-600',
      subItems: [
        { id: 'projects-list', icon: FolderKanban, nameAr: 'إدارة المشاريع', nameEn: 'Projects' },
        { id: 'tasks', icon: CheckSquare, nameAr: 'المهام والأنشطة', nameEn: 'Tasks & Activities' },
        { id: 'project-teams', icon: Users, nameAr: 'فرق العمل', nameEn: 'Project Teams' },
        { id: 'time-tracking', icon: Clock, nameAr: 'تتبع الوقت', nameEn: 'Time Tracking' },
        { id: 'project-budget', icon: DollarSign, nameAr: 'ميزانية المشاريع', nameEn: 'Project Budget' },
        { id: 'project-reports', icon: BarChart3, nameAr: 'تقارير المشاريع', nameEn: 'Project Reports' },
        { id: 'milestones', icon: Award, nameAr: 'المعالم الرئيسية', nameEn: 'Milestones' },
        { id: 'project-progress', icon: TrendingUp, nameAr: 'تقدم المشروع', nameEn: 'Project Progress' },
      ]
    },


    {
      id: 'budgeting',
      icon: FileBarChart,
      nameAr: 'إدارة الميزانية والتخطيط',
      nameEn: 'Budgeting & Planning',
      color: 'from-orange-500 to-red-600',
      subItems: [
        { id: 'budget-prep', icon: FileText, nameAr: 'إعداد الميزانية', nameEn: 'Budget Preparation' },
        { id: 'budget-monitor', icon: Activity, nameAr: 'مراقبة الميزانية', nameEn: 'Budget Monitoring' },
        { id: 'forecasts', icon: TrendingUp, nameAr: 'التوقعات المالية', nameEn: 'Financial Forecasts' },
        { id: 'strategic-planning', icon: Target, nameAr: 'التخطيط الاستراتيجي', nameEn: 'Strategic Planning' },
        { id: 'variance-analysis', icon: BarChart3, nameAr: 'تحليل التباين', nameEn: 'Variance Analysis' },
        { id: 'budget-reallocation', icon: RefreshCw, nameAr: 'إعادة تخصيص الميزانية', nameEn: 'Budget Reallocation' },
        { id: 'dept-budgets', icon: Building2, nameAr: 'الميزانيات الفرعية', nameEn: 'Department Budgets' },
        { id: 'financial-performance', icon: LineChart, nameAr: 'تقارير الأداء المالي', nameEn: 'Financial Performance' },
      ]
    },

  ];

  const { hasPermission } = usePermissions();
  const filteredMainMenu = React.useMemo(() => {
    return mainMenu
      .map((section) => {
        const sectionKey = getModuleKey(section.id);
        const hasSectionPerm = hasPermission(sectionKey, PERMISSIONS.VIEW);
        const hasAnySubPerm = section.subItems.some((sub) =>
          hasPermission(getModuleKey(sub.id), PERMISSIONS.VIEW)
        );
        if (hasSectionPerm || hasAnySubPerm) {
          return { ...section, subItems: section.subItems };
        }
        return { ...section, subItems: [] };
      })
      .filter((section) => section.subItems.length > 0);
  }, [mainMenu, hasPermission]);

  const currentMenuSection = filteredMainMenu.find((m) => m.id === currentSection);

  const handleSubItemClick = (subItem: SubMenuItem, currentSectionId: string) => {
    const subMenuActions = getSubMenuActions(subItem.id);
    if (subItem.id === 'cost-centers') {
      setShowCostCentersManagement(true);
      return;
    }
    if (subItem.id === 'accounts') {
      setShowChartOfAccounts(true);
      return;
    }
    // if (subItem.id === 'banks') {
    //   setShowBanksManagement(true);
    //   return;
    // }
    if (subItem.id === 'accounting-periods') {
      setShowAccountingPeriodsManagement(true);
      return;
    }
    if (subItem.id === 'fiscal-years') {
      setShowFiscalYearsManagement(true);
      return;
    }
    if (subItem.id === 'payment-vouchers') {
      setShowPaymentVouchersManagement(true);
      return;
    }
    if (subItem.id === 'tax-setups') {
      setShowTaxSetupsManagement(true);
      return;
    }
    if (subItem.id === 'categories') {
      setShowProductGroupsManagement(true);
      return;
    }
    if (subItem.id === 'products') {
      setShowProductsManagement(true);
      return;
    }

    if (subMenuActions.length > 0) {
      setActiveSubMenuItem(activeSubMenuItem === subItem.id ? '' : subItem.id);
    } else {
      setActiveSubMenuItem('');
      const reportSections = ['sales-reports', 'purchase-reports', 'inventory-reports', 'financial-reports', 'profit-loss', 'tax-reports', 'customer-analysis', 'product-performance'];
      const searchSections = ['quick-search', 'customer-inquiry', 'product-inquiry', 'invoice-inquiry', 'stock-inquiry', 'transaction-history'];
      const dashboardSections = ['analytics', 'kpi', 'realtime', 'branches-analytics'];
      if (subItem.id === 'pos') {
        setShowPOSTypeSelector(true);
      } else if (subItem.id === 'audit-logs') {
        setShowAuditLogs(true);
      } else if (subItem.id === 'accounts') {
        setShowChartOfAccounts(true);
      } else if (subItem.id === 'financial-chart') {
        setShowFinancialChartOfAccounts(true);
      } else if (subItem.id === 'journals') {
        setShowJournalEntriesManagement(true);
      } else if (subItem.id === 'payment-vouchers') {
        setShowPaymentVouchersManagement(true);
      } else if (subItem.id === 'receipt-vouchers') {
        setShowReceiptVouchersManagement(true);
      } else if (subItem.id === 'general-ledger') {
        setShowGeneralLedgerReport(true);
      } else if (subItem.id === 'trial-balance') {
        setShowTrialBalanceReport(true);
      }
      // else if (subItem.id === 'banks') {
      //     setShowBanksManagement(true);
      // } 
      else if (subItem.id === 'checkbooks') {
        setShowCheckBooksManagement(true);
      } else if (subItem.id === 'issued-checks') {
        setShowIssuedChecksManagement(true);
      } else if (subItem.id === 'opening-balances') {
        setShowOpeningBalancesManagement(true);
      } else if (subItem.id === 'currencies') {
        setShowCurrenciesManagement(true);
      } else if (subItem.id === 'brands' && currentSectionId === 'settings') {
        setShowBrandsManagement(true);
      } else if (subItem.id === 'payment-methods') {
        setShowPaymentMethods(true);
      } else if (subItem.id === 'branches' && currentSectionId === 'settings') {
        setShowBranchesManagement(true);
      } else if (subItem.id === 'company' && currentSectionId === 'settings') {
        setShowCompaniesManagement(true);
      } else if (subItem.id === 'units' && currentSectionId === 'settings') {
        setShowUnitsManagement(true);
      } else if (subItem.id === 'stores' && currentSectionId === 'settings') {
        setShowStoresManagement(true);
      } else if (subItem.id === 'perm-users' || (subItem.id === 'users' && currentSectionId === 'settings')) {
        setShowUsersManagement(true);
      } else if (subItem.id === 'perm-roles') {
        setShowRolesAndPermissions(true);
      } else if (subItem.id === 'perm-types') {
        setPermissionsPlaceholderType('permission-types');
      } else if (subItem.id === 'perm-screens') {
        setPermissionsPlaceholderType('screens');
      } else if (subItem.id === 'cat-manage' || subItem.id === 'cat-new') {
        setShowProductGroupsManagement(true);
      } else if (subItem.id === 'customer-groups') {
        setShowCustomerGroupsManagement(true);
      } else if (subItem.id === 'sales-reps') {
        setShowSalesRepsManagement(true);
      } else if (subItem.id === 'customers') {
        setShowCustomersManagement(true);
      } else if (dashboardSections.includes(subItem.id)) {
        setCurrentSubSection(subItem.id);
      } else if (reportSections.includes(subItem.id)) {
        setReportType(subItem.id);
        setShowReport(true);
      } else if (searchSections.includes(subItem.id)) {
        setSearchType(subItem.id);
        setShowSearch(true);
      } else if (subItem.id === 'invoices') {
        setCurrentSubSection('');
        setShowSalesInvoicesManagement(true);
      } else if (subItem.id === 'purchase-invoices') {
        setCurrentSubSection(subItem.id);
      } else {
        setUniversalModule(currentSectionId);
        setUniversalSubModule(subItem.id);
        setShowUniversalManagement(true);
      }
    }
  };

  const handleSubMenuActionClick = (actionId: string, activeSubMenuItemId: string) => {
    if (activeSubMenuItemId === 'cost-centers' || actionId === 'cc-new') {
      setShowCostCentersManagement(true);
    }
     if (actionId === 'bank-definitions') {
      setShowBanksManagement(true);
    }
     if ( actionId === 'bank-accounts' || actionId === 'bank-new') {
      setShowBankAccountsManagement(true);
    }
    // تفعيل قائمة القيود اليومية
    if (actionId === 'jr-manage') {
      setShowJournalEntriesManagement(true);
    }
    if (actionId === 'jr-post') {
      setShowPostJournalsManagement(true);
    }
    if (actionId === 'jr-unpost') {
      setShowUnpostJournalsManagement(true);
    }
    if (actionId === 'jr-reverse') {
      setShowReverseEntryManagement(true);
    }
    if (actionId === 'perm-users') setShowUsersManagement(true);
    if (actionId === 'perm-roles') setShowRolesAndPermissions(true);
    if (actionId === 'perm-types') setPermissionsPlaceholderType('permission-types');
    if (actionId === 'perm-screens') setPermissionsPlaceholderType('screens');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Login language={language} isDarkMode={isDarkMode} />;
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-gradient-to-br from-slate-50 via-white to-slate-50'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <header className={`${isDarkMode ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-slate-200'} backdrop-blur-xl shadow-lg border-b px-4 py-2.5 relative overflow-hidden`}>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-sky-500/5 to-transparent"></div>

        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`hidden md:block p-2 ${isDarkMode ? 'glass-effect hover:bg-white/10' : 'glass-effect-light hover:bg-white'} rounded-xl transition-all duration-300`}
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className={`md:hidden p-2 ${isDarkMode ? 'glass-effect hover:bg-white/10' : 'glass-effect-light hover:bg-white'} rounded-xl transition-all duration-300`}
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-cyan-400 to-amber-400 rounded-xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity"></div>
                <img
                  src="/شعار طيف بدون الاسم .png"
                  alt="KAYAN Logo"
                  
                  className="relative w-9 h-9 object-contain drop-shadow-xl transform group-hover:scale-105 transition-all duration-300"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className={`text-xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    KAYAN ERP
                  </h1>
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                    <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse delay-75"></div>
                    <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse delay-150"></div>
                  </div>
                </div>
                <p className={`text-[10px] font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} leading-tight`}>
                  {language === 'ar' ? 'نظام تخطيط موارد المؤسسات' : 'Enterprise Resource Planning'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {profile && (
              <div className={`hidden md:block text-right ${isDarkMode
                ? 'bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/50'
                : 'bg-gradient-to-br from-white to-slate-50 border border-slate-200/80 shadow-sm'
                } backdrop-blur-xl px-4 py-2 rounded-2xl transition-all duration-300 hover:scale-[1.02]`}>
                <div className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'} leading-tight`}>
                  {profile.full_name}
                </div>
                <div className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} leading-tight mt-0.5`}>
                  {profile.role === 'admin' ? (language === 'ar' ? 'مدير' : 'Admin') :
                    profile.role === 'accountant' ? (language === 'ar' ? 'محاسب' : 'Accountant') :
                      profile.role === 'cashier' ? (language === 'ar' ? 'أمين صندوق' : 'Cashier') :
                        (language === 'ar' ? 'مشرف' : 'Admin')}
                </div>
              </div>
            )}
            <div className={`h-10 w-px ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`}></div>

            <button
              onClick={() => setShowPOSTypeSelector(true)}
              className={`group relative p-2.5 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-3 ${isDarkMode
                ? 'bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 hover:from-emerald-600 hover:via-green-600 hover:to-teal-700'
                : 'bg-gradient-to-br from-emerald-400 via-green-400 to-teal-500 hover:from-emerald-500 hover:via-green-500 hover:to-teal-600'
                } shadow-lg hover:shadow-2xl hover:shadow-emerald-500/50`}
              title={language === 'ar' ? 'نقطة البيع' : 'Point of Sale'}
            >
              <ShoppingCart className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>

            <button
              onClick={() => setShowChat(true)}
              className={`group relative p-2.5 rounded-2xl transition-all duration-300 transform hover:scale-110 ${isDarkMode
                ? 'bg-gradient-to-br from-blue-500 via-cyan-500 to-blue-600 hover:from-blue-600 hover:via-cyan-600 hover:to-blue-700'
                : 'bg-gradient-to-br from-blue-400 via-cyan-400 to-blue-500 hover:from-blue-500 hover:via-cyan-500 hover:to-blue-600'
                } shadow-lg hover:shadow-2xl hover:shadow-blue-500/50`}
              title={language === 'ar' ? 'المراسلات الداخلية' : 'Internal Messages'}
            >
              <MessageSquare className="w-5 h-5 text-white" />
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                <span className="text-[10px] font-black text-white">5</span>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>

            <button
              onClick={() => setShowNotifications(true)}
              className={`group relative p-2.5 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-12 ${isDarkMode
                ? 'bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-600 hover:from-orange-600 hover:via-amber-600 hover:to-yellow-700'
                : 'bg-gradient-to-br from-orange-400 via-amber-400 to-yellow-500 hover:from-orange-500 hover:via-amber-500 hover:to-yellow-600'
                } shadow-lg hover:shadow-2xl hover:shadow-orange-500/50`}
              title={language === 'ar' ? 'الإشعارات' : 'Notifications'}
            >
              <Bell className="w-5 h-5 text-white animate-pulse" />
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                <span className="text-[10px] font-black text-white">3</span>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>

            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`group relative p-2.5 rounded-2xl transition-all duration-500 transform hover:scale-110 hover:rotate-180 ${isDarkMode
                ? 'bg-gradient-to-br from-yellow-400 via-amber-400 to-orange-500 hover:from-yellow-500 hover:via-amber-500 hover:to-orange-600'
                : 'bg-gradient-to-br from-indigo-500 via-blue-600 to-slate-700 hover:from-indigo-600 hover:via-blue-700 hover:to-slate-800'
                } shadow-lg hover:shadow-2xl ${isDarkMode ? 'hover:shadow-yellow-500/50' : 'hover:shadow-indigo-500/50'}`}
              title={language === 'ar' ? (isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي') : (isDarkMode ? 'Light Mode' : 'Dark Mode')}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-white" /> : <Moon className="w-5 h-5 text-white" />}
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>

            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl shadow-lg transition-all duration-300 ${isDarkMode
              ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600'
              : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500'
              }`}>
              <div className="relative">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <div className="absolute inset-0 w-2 h-2 bg-white rounded-full animate-ping"></div>
              </div>
              <span className="text-xs font-black text-white tracking-wide">
                {language === 'ar' ? 'متصل' : 'Online'}
              </span>
            </div>

            {isSuperAdmin && (
              <button
                onClick={() => {
                  console.log('Super Admin button clicked!');
                  setShowSuperAdmin(true);
                }}
                className={`group relative px-4 py-2 rounded-2xl text-sm font-black transition-all duration-300 shadow-lg transform hover:scale-105 flex items-center gap-2 ${isDarkMode
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-600 hover:via-orange-600 hover:to-rose-700'
                  : 'bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 hover:from-amber-500 hover:via-orange-500 hover:to-rose-600'
                  } text-white hover:shadow-2xl hover:shadow-amber-500/50`}
                title={language === 'ar' ? 'سوبر أدمن' : 'Super Admin'}
              >
                <Crown className="w-5 h-5 animate-pulse" />
                <span>{language === 'ar' ? 'سوبر أدمن' : 'Super Admin'}</span>
                <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            )}

            <button
              onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
              className={`group relative px-4 py-2 rounded-2xl text-sm font-black transition-all duration-300 shadow-lg transform hover:scale-105 ${isDarkMode
                ? 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-600 hover:from-violet-600 hover:via-fuchsia-600 hover:to-pink-700'
                : 'bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-500 hover:from-violet-500 hover:via-fuchsia-500 hover:to-pink-600'
                } text-white hover:shadow-2xl hover:shadow-violet-500/50`}
              title={language === 'ar' ? 'English' : 'العربية'}
            >
              <span className="text-base">{language === 'ar' ? 'EN' : 'ع'}</span>
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>

            <div className={`h-10 w-px ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`}></div>

            <button
              onClick={() => setShowLogoutConfirm(true)}
              className={`group relative p-2.5 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-12 ${isDarkMode
                ? 'bg-gradient-to-br from-red-500 via-rose-500 to-pink-600 hover:from-red-600 hover:via-rose-600 hover:to-pink-700'
                : 'bg-gradient-to-br from-red-400 via-rose-400 to-pink-500 hover:from-red-500 hover:via-rose-500 hover:to-pink-600'
                } shadow-lg hover:shadow-2xl hover:shadow-red-500/50`}
              title={language === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
            >
              <LogOut className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-64px)] relative">
        {isMobileSidebarOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}
        <aside className={`
          ${isSidebarOpen ? 'w-64' : 'w-16'}
          ${isDarkMode ? 'bg-slate-900/95' : 'bg-white/95'}
          backdrop-blur-xl border-l
          ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}
          p-2.5 overflow-y-auto transition-all duration-300 shadow-xl
          fixed md:relative z-50 h-[calc(100vh-120px)]
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <nav className="space-y-1">
            {filteredMainMenu.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;

              return (
                <div key={item.id} className="relative group">
                  <button
                    onClick={() => {
                      setCurrentSection(item.id);
                      setCurrentSubSection('');
                      setActiveSubMenuItem('');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg transition-all duration-300 ${isActive
                      ? `bg-gradient-to-r ${item.color} text-white shadow-md ring-1 ring-white/20`
                      : isDarkMode
                        ? 'bg-slate-800/30 text-slate-200 hover:bg-slate-800/60 hover:shadow'
                        : 'bg-slate-100/60 text-slate-900 hover:bg-slate-200 hover:shadow'
                      }`}
                  >
                    <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                    {isSidebarOpen && (
                      <span className="font-semibold text-xs whitespace-nowrap flex-1 text-right">
                        {language === 'ar' ? item.nameAr : item.nameEn}
                      </span>
                    )}
                  </button>

                  {!isSidebarOpen && (
                    <div className={`
                      absolute ${language === 'ar' ? 'right-full mr-2' : 'left-full ml-2'} top-0
                      ${isDarkMode ? 'bg-slate-800' : 'bg-white'}
                      border ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}
                      rounded-lg px-2.5 py-1.5 shadow-xl opacity-0 invisible group-hover:opacity-100
                      group-hover:visible transition-all duration-300 whitespace-nowrap z-50
                    `}>
                      <span className={`text-xs font-semibold ${isDarkMode ? 'text-white' : 'text-blue-900'}`}>
                        {language === 'ar' ? item.nameAr : item.nameEn}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        <main className={`flex-1 p-4 md:p-6 overflow-y-auto transition-all duration-300`}>
          {currentMenuSection && currentMenuSection.subItems.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-4 mb-6">
                <div className={`h-1.5 w-16 rounded-full bg-gradient-to-r ${currentMenuSection.color} shadow-lg`}></div>
                <h2 className={`text-2xl md:text-3xl font-black text-shadow ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {language === 'ar' ? currentMenuSection.nameAr : currentMenuSection.nameEn}
                </h2>
                <div className={`h-1 flex-1 rounded-full bg-gradient-to-r ${currentMenuSection.color} opacity-20`}></div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
                {currentMenuSection.subItems.map((subItem) => {
                  const SubIcon = subItem.icon;
                  const isActive = currentSubSection === subItem.id || activeSubMenuItem === subItem.id;
                  return (
                    <button
                      key={subItem.id}
                      onClick={() => {
                        const subMenuActions = getSubMenuActions(subItem.id);
                        // فتح modal مباشرة لمراكز التكلفة
                        if (subItem.id === 'cost-centers') {
                          setShowCostCentersManagement(true);
                          return;
                        }

                        // فتح modal مباشرة لشجرة الحسابات
                        if (subItem.id === 'accounts') {
                          setShowChartOfAccounts(true);
                          return;
                        }

                        // فتح modal مباشرة لإدارة البنوك
                        // if (subItem.id === 'banks') {
                        //   setShowBanksManagement(true);
                        //   return;
                        // }

                        // فتح modal مباشرة للفترات المالية
                        if (subItem.id === 'accounting-periods') {
                          setShowAccountingPeriodsManagement(true);
                          return;
                        }

                        // فتح modal مباشرة للسنوات المالية
                        if (subItem.id === 'fiscal-years') {
                          setShowFiscalYearsManagement(true);
                          return;
                        }

                        // فتح modal مباشرة لسندات الصرف
                        if (subItem.id === 'payment-vouchers') {
                          setShowPaymentVouchersManagement(true);
                          return;
                        }

                        // فتح modal مباشرة للضرائب
                        if (subItem.id === 'tax-setups') {
                          setShowTaxSetupsManagement(true);
                          return;
                        }

                        // فتح modal مباشرة لإدارة مجموعات الأصناف عند الضغط على التصنيفات
                        if (subItem.id === 'categories') {
                          setShowProductGroupsManagement(true);
                          return;
                        }

                        // فتح modal مباشرة لإدارة الأصناف عند الضغط على الأصناف
                        if (subItem.id === 'products') {
                          setShowProductsManagement(true);
                          return;
                        }

                        // فتح جرد المخزون (جرد الأصناف)
                        if (subItem.id === 'stock-count') {
                          setShowInventoryCountManagement(true);
                          return;
                        }

                        /* معطّل مع إخفاء أزرار المخزون — إلغاء التعليق مع إعادة بنود القائمة
                        if (subItem.id === 'shelves') {
                          setShowShelvesManagement(true);
                          return;
                        }
                        if (subItem.id === 'item-movement') {
                          setShowItemMovementManagement(true);
                          return;
                        }
                        if (subItem.id === 'near-expiry') {
                          setShowNearExpiryManagement(true);
                          return;
                        }
                        if (subItem.id === 'inventory-match') {
                          setShowInventoryMatchManagement(true);
                          return;
                        }
                        if (subItem.id === 'item-policies') {
                          setShowItemPoliciesManagement(true);
                          return;
                        }
                        */
                        // فتح إدارة التسعير (تسعير الأصناف)
                        if (subItem.id === 'item-pricing') {
                          setShowPricingManagement(true);
                          return;
                        }

                        if (subMenuActions.length > 0) {
                          setActiveSubMenuItem(activeSubMenuItem === subItem.id ? '' : subItem.id);
                        } else {
                          setActiveSubMenuItem('');
                          const reportSections = ['sales-reports', 'purchase-reports', 'inventory-reports', 'financial-reports', 'profit-loss', 'tax-reports', 'customer-analysis', 'product-performance'];
                          const searchSections = ['quick-search', 'customer-inquiry', 'product-inquiry', 'invoice-inquiry', 'stock-inquiry', 'transaction-history'];
                          const dashboardSections = ['analytics', 'kpi', 'realtime', 'branches-analytics'];

                          if (subItem.id === 'pos') {
                            setShowPOSTypeSelector(true);
                          } else if (subItem.id === 'audit-logs') {
                            setShowAuditLogs(true);
                          } else if (subItem.id === 'accounts') {
                            setShowChartOfAccounts(true);
                          } else if (subItem.id === 'financial-chart') {
                            setShowFinancialChartOfAccounts(true);
                          } else if (subItem.id === 'journals') {
                            setShowJournalEntriesManagement(true);
                          } else if (subItem.id === 'payment-vouchers') {
                            setShowPaymentVouchersManagement(true);
                          } else if (subItem.id === 'receipt-vouchers') {
                            setShowReceiptVouchersManagement(true);
                          } else if (subItem.id === 'general-ledger') {
                            setShowGeneralLedgerReport(true);
                          } else if (subItem.id === 'trial-balance') {
                            setShowTrialBalanceReport(true);
                          } else if (subItem.id === 'banks') {
                            // تم تعطيل هذا لتفعيل القائمة الفرعية
                            // setShowBanksManagement(true);
                          } else if (subItem.id === 'checkbooks') {
                            setShowCheckBooksManagement(true);
                          } else if (subItem.id === 'issued-checks') {
                            setShowIssuedChecksManagement(true);
                          } else if (subItem.id === 'opening-balances') {
                            setShowOpeningBalancesManagement(true);
                          }
                          else if (subItem.id === 'currencies') {
                            setShowCurrenciesManagement(true);
                          }
                          else if (subItem.id === 'brands' && currentSection === 'settings') {
                            // فتح واجهة إدارة البراندات كـ modal
                            setShowBrandsManagement(true);
                          }
                          // else if (subItem.id === 'currencies' && currentSection === 'settings') {
                          //   // فتح واجهة إدارة العملات الجديدة بدلاً من النافذة المنبثقة
                          //   setCurrentSubSection('currencies');
                          // } 
                          else if (subItem.id === 'payment-methods') {
                            setShowPaymentMethods(true);
                          } else if (subItem.id === 'branches' && currentSection === 'settings') {
                            // فتح واجهة إدارة الفروع كـ modal
                            setShowBranchesManagement(true);
                          } else if (subItem.id === 'company' && currentSection === 'settings') {
                            // فتح واجهة إدارة بيانات الشركة كـ modal
                            setShowCompaniesManagement(true);
                          } else if (subItem.id === 'units' && currentSection === 'settings') {
                            // فتح واجهة إدارة الوحدات كـ modal
                            setShowUnitsManagement(true);
                          } else if (subItem.id === 'users' && currentSection === 'settings') {
                            // فتح واجهة إدارة المستخدمين كـ modal
                            setShowUsersManagement(true);
                          } else if (subItem.id === 'stores' && currentSection === 'settings') {
                            // فتح واجهة إدارة المخازن كـ modal
                            setShowStoresManagement(true);
                          } else if (subItem.id === 'perm-users' || (subItem.id === 'users' && currentSection === 'settings')) {
                            setShowUsersManagement(true);
                          } else if (subItem.id === 'perm-roles') {
                            setShowRolesAndPermissions(true);
                          } else if (subItem.id === 'perm-types') {
                            setPermissionsPlaceholderType('permission-types');
                          } else if (subItem.id === 'perm-screens') {
                            setPermissionsPlaceholderType('screens');
                          } else if (subItem.id === 'cat-manage') {
                            // فتح واجهة إدارة مجموعات الأصناف كـ modal
                            setShowProductGroupsManagement(true);
                          } else if (subItem.id === 'cat-new') {
                            // فتح واجهة إضافة مجموعة منتجات جديدة
                            setShowProductGroupsManagement(true);
                          } else if (subItem.id === 'customer-groups') {
                            setShowCustomerGroupsManagement(true);
                          } else if (subItem.id === 'sales-reps') {
                            setShowSalesRepsManagement(true);
                          } else if (subItem.id === 'customers') {
                            setShowCustomersManagement(true);
                          } else if (dashboardSections.includes(subItem.id)) {
                            setCurrentSubSection(subItem.id);
                          } else if (reportSections.includes(subItem.id)) {
                            setReportType(subItem.id);
                            setShowReport(true);
                          } else if (searchSections.includes(subItem.id)) {
                            setSearchType(subItem.id);
                            setShowSearch(true);
                          } else if (subItem.id === 'invoices') {
                            setCurrentSubSection('');
                            setShowSalesInvoicesManagement(true);
                          } else if (subItem.id === 'purchase-invoices') {
                            setCurrentSubSection(subItem.id);
                          } else {
                            setUniversalModule(currentSection);
                            setUniversalSubModule(subItem.id);
                            setShowUniversalManagement(true);
                          }
                        }
                      }}
                      className={`group relative overflow-hidden ${isDarkMode ? 'bg-slate-800/80 border-slate-700/60' : 'bg-white border-slate-200'
                        } backdrop-blur-sm border-2 rounded-2xl px-4 py-4 transition-all duration-300 hover:scale-[1.05] hover:shadow-xl ${isActive
                          ? `ring-2 ring-offset-2 ${isDarkMode ? 'ring-cyan-400 ring-offset-slate-900' : 'ring-blue-500 ring-offset-white'} shadow-xl shadow-blue-500/30`
                          : 'hover:shadow-lg hover:border-blue-400/60'
                        }`}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${currentMenuSection.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                      <div className="relative flex flex-col items-center gap-3">
                        <div className={`flex-shrink-0 p-3 rounded-xl ${isActive
                          ? `bg-gradient-to-br ${currentMenuSection.color} shadow-lg`
                          : isDarkMode ? 'bg-slate-700/60' : 'bg-slate-100'
                          } transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                          <SubIcon className={`w-5 h-5 ${isActive ? 'text-white' : isDarkMode ? 'text-cyan-400' : 'text-blue-600'
                            }`} />
                        </div>
                        <p className={`text-xs md:text-sm font-bold leading-tight text-center ${isActive
                          ? isDarkMode ? 'text-cyan-300' : 'text-blue-700'
                          : isDarkMode ? 'text-slate-200' : 'text-slate-900'
                          }`}>
                          {language === 'ar' ? subItem.nameAr : subItem.nameEn}
                        </p>
                        {getSubMenuActions(subItem.id).length > 0 && (
                          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeSubMenuItem === subItem.id ? 'rotate-180' : ''
                            } ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
                        )}
                      </div>
                      {isActive && (
                        <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${currentMenuSection.color} shadow-lg`}></div>
                      )}
                    </button>
                  );
                })}
              </div>

               {activeSubMenuItem && (
                <div className="mt-3 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getSubMenuActions(activeSubMenuItem).map((action) => {
                      const ActionIcon = action.icon;
                      return (
                        <button
                          key={action.id}
                          onClick={() => {
                            console.log('Sub-action clicked:', action.id);
                            // فتح modal إدارة مراكز التكلفة عند الضغط على "مراكز التكلفة" أو أي زر من أزرار cost-centers
                            if (activeSubMenuItem === 'cost-centers' || action.id === 'cc-new') {
                              setShowCostCentersManagement(true);
                            }

                            // // فتح واجهات إدارة البنوك
                            if (action.id === 'bank-definitions') {
                              setShowBanksManagement(true);
                            }
                            if (action.id === 'bank-accounts' || action.id === 'bank-new') {
                              setShowBankAccountsManagement(true);
                            }

                            // تفعيل قائمة القيود اليومية
                            if (action.id === 'jr-manage') {
                              setShowJournalEntriesManagement(true);
                            }
                            if (action.id === 'jr-post') {
                              setShowPostJournalsManagement(true);
                            }
                            if (action.id === 'jr-unpost') {
                              setShowUnpostJournalsManagement(true);
                            }
                            if (action.id === 'jr-reverse') {
                              setShowReverseEntryManagement(true);
                            }
                            // شاشة التحويل المخزني ضمن العمليات المخزنية
                            if (action.id === 'invop-transfer') {
                              setShowInventoryTransferManagement(true);
                            }
                            // شاشة الصرف المخزني
                            if (action.id === 'invop-issue') {
                              setShowInventoryIssueManagement(true);
                            }
                            // شاشة استلام التحويلات المخزنية
                            if (action.id === 'invop-receive-transfer') {
                              setShowInventoryTransferReceivingManagement(true);
                            }
                            // شاشة التوريد المخزني
                            if (action.id === 'invop-receipt') {
                              setShowInventorySupplyManagement(true);
                            }
                            // شاشة التسوية المخزنية
                            if (action.id === 'invop-settlement') {
                              setShowInventorySettlementManagement(true);
                            }
                            // أقسام الصلاحيات والأدوار (لوحة تحكم نظام الصلاحيات)
                            if (action.id === 'perm-users') {
                              setShowUsersManagement(true);
                            }
                            if (action.id === 'perm-roles') {
                              setShowRolesAndPermissions(true);
                            }
                            if (action.id === 'perm-types') {
                              setPermissionsPlaceholderType('permission-types');
                            }
                            if (action.id === 'perm-screens') {
                              setPermissionsPlaceholderType('screens');
                            }
                          }}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${isDarkMode
                            ? 'bg-slate-800/80 hover:bg-slate-700 border border-slate-700/50 text-slate-200 hover:text-white'
                            : 'bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900'
                            } hover:scale-[1.02] shadow-sm hover:shadow-md`}
                        >
                          <ActionIcon className="w-4 h-4" />
                          <span className="text-xs font-bold whitespace-nowrap">
                            {language === 'ar' ? action.nameAr : action.nameEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )} 
            </div>
          )}

          <div className={`${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'} backdrop-blur-sm border rounded-2xl p-4 md:p-8 shadow-lg`}>
            {currentSection === 'dashboard' && currentSubSection === '' && (
              <AdvancedDashboard language={language} isDarkMode={isDarkMode} />
            )}

            {currentSection === 'dashboard' && currentSubSection === 'branches-analytics' && (
              <BranchAnalytics language={language} isDarkMode={isDarkMode} />
            )}


            {currentSection === 'dashboard' && currentSubSection === 'financial' && (
              <FinancialDashboard language={language} isDarkMode={isDarkMode} />
            )}

            {currentSection === 'sales' && currentSubSection === 'loyalty' && (
              <LoyaltyProgram language={language} isDarkMode={isDarkMode} />
            )}

            {currentSubSection === 'purchase-invoices' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className={`text-2xl font-black text-shadow ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {language === 'ar' ? 'فواتير المشتريات' : 'Purchase Invoices'}
                  </h3>
                  <button
                    onClick={() => {
                      setInvoiceType('purchase');
                      setShowInvoiceForm(true);
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl font-bold hover:from-amber-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    <span className="text-2xl">+</span>
                    {language === 'ar' ? 'فاتورة جديدة' : 'New Invoice'}
                  </button>
                </div>
                <InvoicesList language={language} isDarkMode={isDarkMode} type="purchase" />
              </div>
            )}

            {currentSubSection === 'pos' && (
              <POSSystem language={language} isDarkMode={isDarkMode} />
            )}

            {!currentSubSection && currentSection !== 'dashboard' && (
              <div className="text-center py-12">
                <div className={`text-6xl mb-4 ${isDarkMode ? 'text-slate-600' : 'text-slate-300'}`}>
                  {currentMenuSection && React.createElement(currentMenuSection.icon, { className: 'w-24 h-24 mx-auto' })}
                </div>
                <h3 className={`text-2xl font-black mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {language === 'ar' ? currentMenuSection?.nameAr : currentMenuSection?.nameEn}
                </h3>
                <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'} font-medium`}>
                  {language === 'ar' ? 'اختر أحد الخيارات أعلاه للبدء' : 'Select an option above to get started'}
                </p>
              </div>
            )}
          </div>
        </main>
      </div>

      {showInvoiceForm && (
        <InvoiceForm
          language={language}
          isDarkMode={isDarkMode}
          type={invoiceType}
          onClose={() => setShowInvoiceForm(false)}
          onSuccess={(invoiceId, invoiceNumber) => {
            setShowInvoiceForm(false);
            setSavedInvoiceId(invoiceId);
            setSavedInvoiceNumber(invoiceNumber);
            setShowInvoiceSuccess(true);
          }}
        />
      )}

      {showInvoiceSuccess && (
        <InvoiceSuccess
          invoiceId={savedInvoiceId}
          invoiceNumber={savedInvoiceNumber}
          language={language}
          isDarkMode={isDarkMode}
          onViewInvoice={() => {
            setShowInvoiceSuccess(false);
            setViewInvoiceId(savedInvoiceId);
            setShowInvoiceViewer(true);
          }}
          onPrint={() => {
            setShowInvoiceSuccess(false);
            setViewInvoiceId(savedInvoiceId);
            setShowInvoiceViewer(true);
            setTimeout(() => window.print(), 500);
          }}
          onSendWhatsApp={() => {
            const message = `مرحباً، إليك الفاتورة رقم: ${savedInvoiceNumber}`;
            window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
          }}
          onSendEmail={() => {
            const subject = `فاتورة رقم: ${savedInvoiceNumber}`;
            const body = `مرحباً،\n\nإليك الفاتورة رقم: ${savedInvoiceNumber}\n\nشكراً لتعاملكم معنا.`;
            window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          }}
          onClose={() => {
            setShowInvoiceSuccess(false);
            window.location.reload();
          }}
        />
      )}

      {showInvoiceViewer && (
        <InvoiceViewer
          invoiceId={viewInvoiceId}
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowInvoiceViewer(false)}
        />
      )}

      {showManagementHub && (
        <ManagementHub
          module={managementModule}
          onClose={() => setShowManagementHub(false)}
        />
      )}

      {showUniversalManagement && (
        <UniversalManagement
          module={universalModule}
          subModule={universalSubModule}
          onClose={() => setShowUniversalManagement(false)}
        />
      )}

      {showReport && (
        <ReportsAnalytics
          reportType={reportType}
          onClose={() => setShowReport(false)}
        />
      )}

      {showSearch && (
        <AdvancedSearch
          searchType={searchType}
          onClose={() => setShowSearch(false)}
        />
      )}

      {showFullScreenPOS && (
        <FullScreenPOS
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowFullScreenPOS(false)}
        />
      )}

      {showNotifications && (
        <SmartNotifications
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {showAuditLogs && (
        <AuditLogViewer
          onClose={() => setShowAuditLogs(false)}
          language={language}
          isDarkMode={isDarkMode}
        />
      )}

      {showChat && (
        <InternalChat
          onClose={() => setShowChat(false)}
        />
      )}

      {showChartOfAccounts && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowChartOfAccounts(false)}
        >
          <div
            className="w-full max-w-7xl h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b-2 border-gray-200 dark:border-slate-700 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
                  <FolderTree className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                  {language === 'ar' ? 'شجرة الحسابات' : 'Chart of Accounts'}
                </h2>
              </div>
              <button
                onClick={() => setShowChartOfAccounts(false)}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl"
                title={language === 'ar' ? 'إغلاق' : 'Close'}
              >
                <span className="text-lg">{language === 'ar' ? 'إغلاق' : 'Close'}</span>
                <span className="text-2xl leading-none">×</span>
              </button>
            </div>
            <div className="p-6 overflow-y-auto" style={{ height: 'calc(90vh - 96px)' }}>
              <ChartOfAccounts />
            </div>
          </div>
        </div>
      )}

      {showCurrencyManagement && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowCurrencyManagement(false)}
        >
          <div
            className="w-full max-w-7xl h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b-2 border-gray-200 dark:border-slate-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                  {language === 'ar' ? 'إدارة العملات' : 'Currency Management'}
                </h2>
              </div>
              <button
                onClick={() => setShowCurrencyManagement(false)}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <span className="text-lg">{language === 'ar' ? 'إغلاق' : 'Close'}</span>
                <span className="text-2xl leading-none">×</span>
              </button>
            </div>
            <div className="p-6 overflow-y-auto" style={{ height: 'calc(90vh - 96px)' }}>
              <CurrencyManagement language={language} isDarkMode={isDarkMode} />
            </div>
          </div>
        </div>
      )}

      {showBranchesManagement && (
        <BranchesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowBranchesManagement(false)}
        />
      )}

      {showCurrenciesManagement && (
        <CurrenciesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowCurrenciesManagement(false)}
        />
      )}

      {showBrandsManagement && (
        <BrandsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowBrandsManagement(false)}
        />
      )}

      {showCompaniesManagement && (
        <CompaniesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowCompaniesManagement(false)}
        />
      )}

      {showUnitsManagement && (
        <UnitsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowUnitsManagement(false)}
        />
      )}

      {showUsersManagement && (
        <UsersManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowUsersManagement(false)}
        />
      )}

      {showStoresManagement && (
        <StoresManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowStoresManagement(false)}
        />
      )}

      {showProductGroupsManagement && (
        <ProductGroupsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowProductGroupsManagement(false)}
        />
      )}

      {showProductsManagement && (
        <ProductsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowProductsManagement(false)}
        />
      )}

      {showShelvesManagement && (
        <StorageShelvesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowShelvesManagement(false)}
        />
      )}

      {showItemMovementManagement && (
        <ItemMovementManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowItemMovementManagement(false)}
        />
      )}

      {showCustomerGroupsManagement && (
        <CustomerGroupsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowCustomerGroupsManagement(false)}
        />
      )}

      {showSalesRepsManagement && (
        <SalesRepsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowSalesRepsManagement(false)}
        />
      )}

      {showCustomersManagement && (
        <CustomersManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowCustomersManagement(false)}
        />
      )}

      {showSalesInvoiceManagement && (
        <SalesInvoiceForm
          language={language}
          isDarkMode={isDarkMode}
          invoiceIdToView={salesInvoiceViewId}
          onClose={() => {
            setShowSalesInvoiceManagement(false);
            setSalesInvoiceViewId(null);
          }}
        />
      )}

      {showSalesInvoicesManagement && (
        <SalesInvoicesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowSalesInvoicesManagement(false)}
          onNewInvoice={() => {
            setSalesInvoiceViewId(null);
            setShowSalesInvoiceManagement(true);
          }}
          onViewInvoice={(invoiceId) => {
            setShowSalesInvoicesManagement(false);
            setSalesInvoiceViewId(invoiceId);
            setShowSalesInvoiceManagement(true);
          }}
        />
      )}

      {showInventoryTransferManagement && (
        <InventoryTransferManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowInventoryTransferManagement(false)}
        />
      )}

      {showInventoryIssueManagement && (
        <InventoryIssueManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowInventoryIssueManagement(false)}
        />
      )}

      {showInventoryTransferReceivingManagement && (
        <InventoryTransferReceivingManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowInventoryTransferReceivingManagement(false)}
        />
      )}

      {showInventorySupplyManagement && (
        <InventorySupplyManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowInventorySupplyManagement(false)}
        />
      )}

      {showNearExpiryManagement && (
        <NearExpiryManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowNearExpiryManagement(false)}
        />
      )}

      {showInventoryMatchManagement && (
        <InventoryMatchManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowInventoryMatchManagement(false)}
        />
      )}

      {showInventoryCountManagement && (
        <InventoryCountManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowInventoryCountManagement(false)}
          onOpenSettlement={(takingId) => {
            // افتح التسوية المخزنية بناءً على مستند الجرد
            setShowInventoryCountManagement(false);
            (window as unknown as { __settlementTakingId?: number }).__settlementTakingId = takingId;
            setShowInventorySettlementManagement(true);
          }}
        />
      )}

      {showInventorySettlementManagement && (
        <InventorySettlementManagement
          language={language}
          isDarkMode={isDarkMode}
          initialTakingId={(window as unknown as { __settlementTakingId?: number }).__settlementTakingId ?? null}
          onClose={() => {
            (window as unknown as { __settlementTakingId?: number }).__settlementTakingId = undefined;
            setShowInventorySettlementManagement(false);
          }}
        />
      )}

      {showPricingManagement && (
        <PricingManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowPricingManagement(false)}
        />
      )}

      {showItemPoliciesManagement && (
        <ItemPoliciesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowItemPoliciesManagement(false)}
        />
      )}

      {showFinancialChartOfAccounts && (
        <FinancialChartOfAccounts
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowFinancialChartOfAccounts(false)}
        />
      )}

      {showCostCentersManagement && (
        <CostCentersManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowCostCentersManagement(false)}
        />
      )}

      {showAccountingPeriodsManagement && (
        <AccountingPeriodsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowAccountingPeriodsManagement(false)}
        />
      )}

      {showFiscalYearsManagement && (
        <FiscalYearsManagement
          language={language}
          onClose={() => setShowFiscalYearsManagement(false)}
        />
      )}

      {showTaxSetupsManagement && (
        <TaxSetupsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowTaxSetupsManagement(false)}
        />
      )}

      {showJournalEntriesManagement && (
        <JournalEntriesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowJournalEntriesManagement(false)}
        />
      )}

      {showPostJournalsManagement && (
        <PostJournalsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowPostJournalsManagement(false)}
        />
      )}

      {showUnpostJournalsManagement && (
        <UnpostJournalsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowUnpostJournalsManagement(false)}
        />
      )}

      {showRolesAndPermissions && (
        <RolesAndPermissions
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowRolesAndPermissions(false)}
        />
      )}

      {permissionsPlaceholderType === 'permission-types' && (
        <PermissionsTypesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setPermissionsPlaceholderType(null)}
        />
      )}

      {permissionsPlaceholderType === 'screens' && (
        <ScreensManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setPermissionsPlaceholderType(null)}
        />
      )}

      {showReverseEntryManagement && (
        <ReverseEntryManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowReverseEntryManagement(false)}
        />
      )}

      {showPaymentMethods && (
        <PaymentMethodsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowPaymentMethods(false)}
        />
      )}

      {!showFullScreenPOS && <AIAssistant />}

      {showSuperAdmin && (
        <Suspense fallback={<LazyFallback />}>
          <SuperAdminDashboard
            language={language}
            isDarkMode={isDarkMode}
            onClose={() => setShowSuperAdmin(false)}
          />
        </Suspense>
      )}

      {showPOSTypeSelector && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div
            className={`relative max-w-xl w-full ${isDarkMode
              ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
              : 'bg-gradient-to-br from-white via-emerald-50 to-white'
              } rounded-xl shadow-2xl overflow-hidden transform transition-all duration-500`}
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-600"></div>

            <div className="p-4">
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-500 rounded-full blur-lg opacity-30"></div>
                  <div className={`relative p-3 rounded-full ${isDarkMode
                    ? 'bg-gradient-to-br from-emerald-600 to-teal-700'
                    : 'bg-gradient-to-br from-emerald-500 to-teal-600'
                    } shadow-xl`}>
                    <ShoppingCart className="w-8 h-8 text-white" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {language === 'ar' ? 'اختر نوع نقطة البيع' : 'Choose POS Type'}
                  </h3>
                  <p className={`text-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    {language === 'ar'
                      ? 'اختر النظام المناسب لطبيعة عملك'
                      : 'Choose the system suitable for your business'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full pt-1">
                  <button
                    onClick={() => {
                      setShowPOSTypeSelector(false);
                      setShowFullScreenPOS(true);
                    }}
                    className={`group relative p-4 rounded-xl transition-all duration-300 transform hover:scale-105 overflow-hidden ${isDarkMode
                      ? 'bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 hover:from-emerald-700 hover:via-green-700 hover:to-teal-800'
                      : 'bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 hover:from-emerald-600 hover:via-green-600 hover:to-teal-700'
                      } shadow-xl hover:shadow-emerald-500/50`}
                  >
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    <div className="relative flex flex-col items-center space-y-2">
                      <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                        <ShoppingCart className="w-8 h-8 text-white" />
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-base font-black text-white">
                          {language === 'ar' ? 'سوبر ماركت' : 'Supermarket'}
                        </h4>
                        <p className="text-xs text-white/80 leading-relaxed">
                          {language === 'ar'
                            ? 'نظام البيع بالتجزئة مع الباركود والمخزون'
                            : 'Retail POS with barcode and inventory'}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 text-white/90 text-xs">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                        <span className="font-bold text-xs">{language === 'ar' ? 'متاح الآن' : 'Available Now'}</span>
                      </div>
                    </div>
                  </button>

                  <button
                    className={`group relative p-4 rounded-xl transition-all duration-300 transform hover:scale-105 overflow-hidden ${isDarkMode
                      ? 'bg-gradient-to-br from-slate-700 via-slate-600 to-slate-700 hover:from-slate-600 hover:via-slate-500 hover:to-slate-600'
                      : 'bg-gradient-to-br from-slate-300 via-slate-200 to-slate-300 hover:from-slate-400 hover:via-slate-300 hover:to-slate-400'
                      } shadow-lg cursor-not-allowed opacity-70`}
                    disabled
                  >
                    <div className="absolute inset-0 bg-white/5"></div>

                    <div className="relative flex flex-col items-center space-y-2">
                      <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                        <Coffee className="w-8 h-8 text-white" />
                      </div>

                      <div className="space-y-1">
                        <h4 className={`text-base font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                          {language === 'ar' ? 'مطاعم وكافيهات' : 'Restaurants & Cafes'}
                        </h4>
                        <p className={`text-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-600'} leading-relaxed`}>
                          {language === 'ar'
                            ? 'نظام متخصص للطاولات والطلبات'
                            : 'Specialized system for tables and orders'}
                        </p>
                      </div>

                      <div className={`flex items-center gap-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-xs`}>
                        <Clock className="w-3 h-3" />
                        <span className="font-bold text-xs">{language === 'ar' ? 'قريباً' : 'Coming Soon'}</span>
                      </div>
                    </div>

                    <div className="absolute top-2 right-2">
                      <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-400 text-white'
                        }`}>
                        {language === 'ar' ? 'قيد التطوير' : 'In Development'}
                      </div>
                    </div>
                  </button>
                </div>

                <button
                  onClick={() => setShowPOSTypeSelector(false)}
                  className={`px-6 py-2 rounded-lg font-semibold text-sm transition-all duration-300 transform hover:scale-105 ${isDarkMode
                    ? 'bg-slate-700 hover:bg-slate-600 text-white'
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                    } shadow-md mt-2`}
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div
            className={`relative max-w-md w-full ${isDarkMode
              ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-2 border-red-500/30'
              : 'bg-gradient-to-br from-white via-red-50 to-white border-2 border-red-400/50'
              } rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-500 scale-100 hover:scale-[1.02]`}
          >
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-500 via-rose-500 to-pink-600"></div>

            <div className="p-8">
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500 rounded-full blur-2xl opacity-40 animate-pulse"></div>
                  <div className={`relative p-6 rounded-full ${isDarkMode
                    ? 'bg-gradient-to-br from-red-600 to-rose-700'
                    : 'bg-gradient-to-br from-red-500 to-rose-600'
                    } shadow-2xl`}>
                    <AlertCircle className="w-16 h-16 text-white" />
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {language === 'ar' ? 'تأكيد تسجيل الخروج' : 'Confirm Sign Out'}
                  </h3>
                  <p className={`text-lg ${isDarkMode ? 'text-slate-300' : 'text-slate-700'} leading-relaxed`}>
                    {language === 'ar'
                      ? 'هل أنت متأكد من رغبتك في تسجيل الخروج من النظام؟'
                      : 'Are you sure you want to sign out of the system?'}
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {language === 'ar'
                      ? 'سيتم فقد جميع البيانات غير المحفوظة'
                      : 'All unsaved data will be lost'}
                  </p>
                </div>

                <div className="flex gap-4 w-full pt-4">
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className={`flex-1 px-6 py-4 rounded-2xl font-black text-lg transition-all duration-300 transform hover:scale-105 ${isDarkMode
                      ? 'bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white'
                      : 'bg-gradient-to-r from-slate-200 to-slate-300 hover:from-slate-300 hover:to-slate-400 text-slate-900'
                      } shadow-lg hover:shadow-2xl`}
                  >
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>

                  <button
                    onClick={() => {
                      setShowLogoutConfirm(false);
                      signOut();
                    }}
                    className="flex-1 px-6 py-4 bg-gradient-to-r from-red-500 via-rose-500 to-pink-600 hover:from-red-600 hover:via-rose-600 hover:to-pink-700 text-white rounded-2xl font-black text-lg shadow-lg hover:shadow-2xl hover:shadow-red-500/50 transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>{language === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className={`h-1 ${isDarkMode
              ? 'bg-gradient-to-r from-slate-800 via-red-900 to-slate-800'
              : 'bg-gradient-to-r from-red-100 via-rose-200 to-red-100'
              }`}></div>
          </div>
        </div>
      )}

      {showPaymentVouchersManagement && (
        <PaymentVouchersManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowPaymentVouchersManagement(false)}
        />
      )}

      {showReceiptVouchersManagement && (
        <ReceiptVouchersManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowReceiptVouchersManagement(false)}
        />
      )}

      {showOpeningBalancesManagement && (
        <OpeningBalancesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowOpeningBalancesManagement(false)}
        />
      )}

      {showGeneralLedgerReport && (
        <div className="fixed inset-0 z-50 overflow-auto bg-gray-50">
          <div className="absolute top-4 right-4 z-50">
            <button onClick={() => setShowGeneralLedgerReport(false)} className="p-2 bg-red-500 text-white rounded-full">
              <X className="w-6 h-6" />
            </button>
          </div>
          <Suspense fallback={<LazyFallback />}>
            <GeneralLedgerReport language={language} />
          </Suspense>
        </div>
      )}

      {showTrialBalanceReport && (
        <div className="fixed inset-0 z-50 overflow-auto bg-gray-50">
          <div className="absolute top-4 right-4 z-50">
            <button onClick={() => setShowTrialBalanceReport(false)} className="p-2 bg-red-500 text-white rounded-full">
              <X className="w-6 h-6" />
            </button>
          </div>
          <Suspense fallback={<LazyFallback />}>
            <TrialBalanceReport language={language} />
          </Suspense>
        </div>
      )}

      {showBanksManagement && (
        <BanksManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowBanksManagement(false)}
        />
      )}

      {showBankAccountsManagement && (
        <BankAccountsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowBankAccountsManagement(false)}
        />
      )}

      {showCheckBooksManagement && (
        <CheckBooksManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowCheckBooksManagement(false)}
        />
      )}

      {showIssuedChecksManagement && (
        <IssuedChecksManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowIssuedChecksManagement(false)}
        />
      )}

      <ToastContainer language={language} />

      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onNavigate={(section, subSection) => {
          setShowCommandPalette(false);
          setCurrentSection(section);
          if (subSection) setCurrentSubSection(subSection);
        }}
        language={language}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <PermissionsProvider>
        <ErrorBoundary>
          <MainApp />
        </ErrorBoundary>
      </PermissionsProvider>
    </AuthProvider>
  );
}

export default App;
