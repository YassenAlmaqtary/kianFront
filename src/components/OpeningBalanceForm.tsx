import React, { useState, useEffect } from 'react';
import {
    Save, X, AlertCircle, Plus, Trash2, Check,
    Building2, Package, Users
} from 'lucide-react';
import { toast } from './Toast';
import {
    openingBalancesApi,
    lookupsApi,
    storesApi,
    currenciesApi,
    branchesApi,
    costCentersApi,
    fiscalYearsApi,
    accountingPeriodsApi,
    accountsApi,
    CreateOpeningBalanceData,
    LookupDto,
    ProductLookupDto,
    Store as StoreModel,
    Currency,
    Branch,
    CostCenter,
    FiscalYear,
    AccountingPeriod,
    Account
} from '../lib/api';


interface OpeningBalanceFormProps {
    openingId: number | null;
    isViewMode?: boolean;
    onClose: () => void;
    onSave: () => void;
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
}

export const OpeningBalanceForm: React.FC<OpeningBalanceFormProps> = ({
    openingId,
    isViewMode = false,
    onClose,
    onSave,
    language = 'ar',
    isDarkMode = true
}) => {
    const isRTL = language === 'ar';

    // --- State ---
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'accounts' | 'customers' | 'suppliers' | 'inventory'>('accounts');

    // Lookups
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [fiscalYears, setFiscalYears] = useState<FiscalYear[]>([]);
    const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
    const [allPeriods, setAllPeriods] = useState<AccountingPeriod[]>([]);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [customers, setCustomers] = useState<LookupDto[]>([]);
    const [suppliers, setSuppliers] = useState<LookupDto[]>([]);
    const [products, setProducts] = useState<ProductLookupDto[]>([]);
    const [stores, setStores] = useState<StoreModel[]>([]);

    // Form Data
    const [header, setHeader] = useState({
        openingDate: new Date().toISOString().split('T')[0],
        fiscalYearId: 0,
        periodId: 0,
        branchId: 0,
        costCenterId: 0,
        currencyId: 0,
        exchangeRate: 1
    });

    const [accountLines, setAccountLines] = useState<{ id: number; accId: number; debit: number; credit: number; notes: string }[]>([]);
    const [customerLines, setCustomerLines] = useState<{ id: number; partnerId: number; accId: number; debit: number; dueDate: string; reference: string }[]>([]);
    const [supplierLines, setSupplierLines] = useState<{ id: number; partnerId: number; accId: number; credit: number; dueDate: string; reference: string }[]>([]);
    const [inventoryLines, setInventoryLines] = useState<{ id: number; itemId: number; warehouseId: number; quantity: number; unitCost: number }[]>([]);

    // --- Effects ---
    useEffect(() => {
        loadLookups();
    }, []);

    useEffect(() => {
        if (openingId) {
            loadOpeningBalance(openingId);
        }
    }, [openingId]);

    // Update periods when Fiscal Year Or AllPeriods change
    useEffect(() => {
        console.log('🔄 useEffect triggered:', {
            allPeriodsLength: allPeriods.length,
            fiscalYearId: header.fiscalYearId,
            currentPeriodsLength: periods.length
        });

        if (allPeriods.length > 0 && header.fiscalYearId) {
            // Ensure strict number comparison
            const selectedYearId = Number(header.fiscalYearId);
            console.log('🔍 Filtering periods for fiscal year:', selectedYearId);

            // Filter periods by fiscal year (using fiscalYear property from AccountingPeriod interface)
            // الحصول على السنة المالية المختارة للتحقق من year أيضاً
            const selectedFiscalYear = fiscalYears.find(fy => fy.fiscalYearId === selectedYearId);
            
            const yearPeriods = allPeriods.filter(p => {
                const periodYearId = Number(p.fiscalYear || 0);
                // محاولة المطابقة مع fiscalYearId أولاً
                let matches = periodYearId === selectedYearId && !p.isClosed;
                
                // إذا لم تنجح المطابقة وكانت السنة المالية موجودة، جرب المطابقة مع year
                if (!matches && selectedFiscalYear && periodYearId === selectedFiscalYear.year) {
                    matches = !p.isClosed;
                }
                
                if (matches) {
                    console.log('✅ Period matches:', {
                        periodId: p.periodId,
                        periodName: p.periodName || p.periodNameAr,
                        fiscalYear: p.fiscalYear,
                        selectedYearId,
                        selectedYear: selectedFiscalYear?.year
                    });
                }
                return matches;
            });

            console.log('📋 Filtered periods:', yearPeriods.length, yearPeriods);
            setPeriods(yearPeriods);

            // Always reset period selection when fiscal year changes
            // This ensures the period dropdown is cleared and user must select a new period
            if (header.periodId && !yearPeriods.find(p => p.periodId === header.periodId)) {
                setHeader(prev => ({ ...prev, periodId: 0 }));
            }
        } else {
            console.log('⚠️ Clearing periods - conditions not met');
            setPeriods([]);
            // Clear period selection if no year is selected
            if (header.periodId) {
                setHeader(prev => ({ ...prev, periodId: 0 }));
            }
        }
    }, [header.fiscalYearId, allPeriods, fiscalYears]);

    // --- Loading Functions ---
    const loadLookups = async () => {
        try {
            const [curr, br, cc, fy, acts, cust, supp, prod, str, periodsAll] = await Promise.all([
                currenciesApi.getAll(),
                branchesApi.getAll(),
                costCentersApi.getAll(),
                fiscalYearsApi.getAll(),
                accountsApi.getAll(),
                lookupsApi.getCustomers(),
                lookupsApi.getSuppliers(),
                lookupsApi.getProducts(),
                storesApi.getAll(),
                accountingPeriodsApi.getAll()
            ]);

            setCurrencies(curr);
            setBranches(br);
            setCostCenters(cc);
            setFiscalYears(fy);
            setAccounts(acts);
            setCustomers(cust);
            setSuppliers(supp);
            setProducts(prod);
            setStores(str);
            setAllPeriods(periodsAll);
            console.log('Loaded Lookups. All Periods:', periodsAll);

            if (!openingId) {
                const activeYear = fy.find(y => !y.isClosed);
                if (activeYear) {
                    const fiscalYearId = activeYear.fiscalYearId;
                    console.log('📅 Setting default fiscal year:', {
                        fiscalYearId,
                        year: activeYear.year,
                        totalPeriods: periodsAll.length,
                        samplePeriod: periodsAll[0] ? {
                            periodId: periodsAll[0].periodId,
                            fiscalYear: periodsAll[0].fiscalYear,
                            periodName: periodsAll[0].periodName,
                            isClosed: periodsAll[0].isClosed
                        } : null
                    });
                    
                    // فلترة الفترات المالية تلقائياً بناءً على السنة المالية الافتراضية
                    // محاولة مطابقة مع fiscalYearId أولاً، ثم مع year إذا لم ينجح
                    const yearPeriods = periodsAll.filter(p => {
                        const periodYearId = Number(p.fiscalYear || 0);
                        // محاولة المطابقة مع fiscalYearId أولاً
                        let matches = periodYearId === fiscalYearId && !p.isClosed;
                        
                        // إذا لم تنجح المطابقة، جرب المطابقة مع year
                        if (!matches && periodYearId === activeYear.year) {
                            matches = !p.isClosed;
                        }
                        
                        if (matches) {
                            console.log('✅ Found matching period:', {
                                periodId: p.periodId,
                                periodName: p.periodName || p.periodNameAr,
                                fiscalYear: p.fiscalYear,
                                isClosed: p.isClosed
                            });
                        }
                        return matches;
                    });
                    
                    console.log('📋 Filtered periods:', {
                        count: yearPeriods.length,
                        periods: yearPeriods.map(p => ({
                            id: p.periodId,
                            name: p.periodName || p.periodNameAr,
                            fiscalYear: p.fiscalYear
                        }))
                    });
                    
                    // تحديث الـ header والفترات في نفس الوقت
                    setHeader(prev => ({ ...prev, fiscalYearId }));
                    setPeriods(yearPeriods);
                } else {
                    console.warn('⚠️ No active fiscal year found');
                }

                const baseCurrency = curr.find(c => c.isBaseCurrency);
                if (baseCurrency) {
                    setHeader(prev => ({ ...prev, currencyId: baseCurrency.id, exchangeRate: baseCurrency.valuesCurr || 1 }));
                }
            }

            setIsLoading(false);
        } catch (err) {
            console.error(err);
            setError(isRTL ? 'فشل تحميل البيانات الأولية' : 'Failed to load initial data');
            setIsLoading(false);
        }
    };

    const loadOpeningBalance = async (id: number) => {
        try {
            setIsLoading(true);
            const data = await openingBalancesApi.getById(id);
            setHeader({
                openingDate: data.openingDate.split('T')[0],
                fiscalYearId: data.fiscalYearId,
                periodId: data.periodId,
                branchId: data.branchId || 0,
                costCenterId: data.costCenterId || 0,
                currencyId: data.currencyId,
                exchangeRate: data.exchangeRate
            });

            setAccountLines(data.accounts.map((a, idx) => ({
                id: idx, accId: a.accId, debit: a.debit, credit: a.credit, notes: '' // Notes missing in DTO?
            })));

            // Separate partners into customers and suppliers
            // PartnerType: 1=Customer, 2=Supplier
            setCustomerLines(data.partners.filter(p => p.partnerType === 1).map((p, idx) => ({
                id: idx, partnerId: p.partnerId, accId: p.accId, debit: p.debit, dueDate: p.dueDate?.split('T')[0] || '', reference: p.reference || ''
            })));

            setSupplierLines(data.partners.filter(p => p.partnerType === 2).map((p, idx) => ({
                id: idx, partnerId: p.partnerId, accId: p.accId, credit: p.credit, dueDate: p.dueDate?.split('T')[0] || '', reference: p.reference || ''
            })));

            setInventoryLines(data.inventoryItems.map((i, idx) => ({
                id: idx, itemId: i.itemId, warehouseId: i.warehouseId, quantity: i.quantity, unitCost: i.unitCost
            })));

            setIsLoading(false);
        } catch (err) {
            console.error(err);
            setError(isRTL ? 'فشل تحميل الرصيد الافتتاحي' : 'Failed to load opening balance');
            setIsLoading(false);
        }
    };

    // --- Helpers ---
    const getTotal = (lines: any[], field: string) => lines.reduce((sum, line) => sum + (Number(line[field]) || 0), 0);

    const totalDebitAccounts = getTotal(accountLines, 'debit');
    const totalCreditAccounts = getTotal(accountLines, 'credit');
    const totalDebitCustomers = getTotal(customerLines, 'debit');
    const totalCreditSuppliers = getTotal(supplierLines, 'credit');
    const totalInventoryValue = inventoryLines.reduce((sum, line) => sum + (line.quantity * line.unitCost), 0);

    // According to OpeningBalanceService logic:
    // Total Debit = Accounts Debit + Partners Debit (Customers) + Inventory Value
    // Total Credit = Accounts Credit + Partners Credit (Suppliers)
    const grandTotalDebit = totalDebitAccounts + totalDebitCustomers + totalInventoryValue;
    const grandTotalCredit = totalCreditAccounts + totalCreditSuppliers;
    const isBalanced = Math.abs(grandTotalDebit - grandTotalCredit) < 0.01;

    // --- Handlers ---
    const handleSave = async () => {
        if (!isBalanced) {
            setError(isRTL ? 'القيد غير متوازن' : 'Entry is not balanced');
            return;
        }

        setIsSaving(true);
        setError(null);

        const data: CreateOpeningBalanceData = {
            ...header,
            accounts: accountLines.map(l => ({ accId: l.accId, debit: l.debit, credit: l.credit, notes: l.notes })),
            partners: [
                ...customerLines.map(l => ({ partnerType: 1, partnerId: l.partnerId, accId: l.accId, debit: l.debit, credit: 0, dueDate: l.dueDate, reference: l.reference })),
                ...supplierLines.map(l => ({ partnerType: 2, partnerId: l.partnerId, accId: l.accId, debit: 0, credit: l.credit, dueDate: l.dueDate, reference: l.reference }))
            ],
            inventoryItems: inventoryLines.map(l => ({ itemId: l.itemId, warehouseId: l.warehouseId, quantity: l.quantity, unitCost: l.unitCost }))
        };

        try {
            if (openingId) {
                await openingBalancesApi.update(openingId, data);
                toast.updateSuccess(isRTL ? 'الرصيد الافتتاحي' : 'Opening Balance');
            } else {
                await openingBalancesApi.create(data);
                toast.addSuccess(isRTL ? 'الرصيد الافتتاحي' : 'Opening Balance');
            }
            onSave();
        } catch (err: any) {
            console.error(err);
            setError(err.message || (isRTL ? 'فشل الحفظ' : 'Failed to save'));
        } finally {
            setIsSaving(false);
        }
    };

    // --- Renderers ---
    const renderInput = (
        value: any,
        onChange: (val: any) => void,
        type: 'text' | 'number' | 'date' | 'select' = 'text',
        options: { value: any; label: string }[] = [],
        placeholder = '',
        disabled = false
    ) => {
        const baseClass = "w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50";
        if (type === 'select') {
            return (
                <select
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    className={baseClass}
                    disabled={disabled || isViewMode}
                >
                    <option value="">{isRTL ? 'اختر...' : 'Select...'}</option>
                    {options.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
            );
        }
        return (
            <input
                type={type}
                value={value}
                onChange={e => onChange(type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
                className={baseClass}
                placeholder={placeholder}
                disabled={disabled || isViewMode}
            />
        );
    };

    if (isLoading) return <div className="p-8 text-center">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>;

    return (
        <div className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4 ${isDarkMode ? 'dark' : ''}`}>
            <div className={`bg-white dark:bg-slate-900 w-full max-w-6xl max-h-[95vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>

                {/* Header Toolbar */}
                <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        {openingId ? (isViewMode ? (isRTL ? 'عرض رصيد افتتاحي' : 'View Opening Balance') : (isRTL ? 'تعديل رصيد افتتاحي' : 'Edit Opening Balance')) : (isRTL ? 'رصيد افتتاحي جديد' : 'New Opening Balance')}
                    </h2>
                    <div className="flex items-center gap-2">
                        {!isViewMode && (
                            <button
                                onClick={handleSave}
                                disabled={isSaving || !isBalanced}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-white transition-all ${isBalanced ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-400 cursor-not-allowed'}`}
                            >
                                <Save size={18} />
                                {isSaving ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : (isRTL ? 'حفظ' : 'Save')}
                            </button>
                        )}
                        <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 text-sm font-bold border-b border-red-100 dark:border-red-900/30 flex items-center gap-2">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                <div className="flex-1 overflow-auto p-6 md:p-8 space-y-8">
                    {/* Main Info */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">{isRTL ? 'التاريخ' : 'Date'}</label>
                            {renderInput(header.openingDate, v => setHeader({ ...header, openingDate: v }), 'date')}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">{isRTL ? 'السنة المالية' : 'Fiscal Year'}</label>
                            {renderInput(header.fiscalYearId, v => {
                                const newFiscalYearId = Number(v);
                                // عند تغيير السنة المالية، إعادة تعيين الفترة المالية
                                setHeader({ ...header, fiscalYearId: newFiscalYearId, periodId: 0 });
                            }, 'select', fiscalYears.map(f => ({ value: f.fiscalYearId, label: f.year.toString() })))}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">{isRTL ? 'الفترة' : 'Period'}</label>
                            {renderInput(header.periodId, v => setHeader({ ...header, periodId: Number(v) }), 'select', periods.map(p => ({ value: p.periodId, label: (language === 'ar' ? p.periodNameAr : p.periodName) || p.periodName })))}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">{isRTL ? 'الفرع' : 'Branch'}</label>
                            {renderInput(header.branchId, v => setHeader({ ...header, branchId: Number(v) }), 'select', branches.map(b => ({ value: b.branchId, label: b.branchName })))}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">{isRTL ? 'مركز التكلفة' : 'Cost Center'}</label>
                            {renderInput(header.costCenterId, v => setHeader({ ...header, costCenterId: Number(v) }), 'select', costCenters.map(c => ({ value: c.costCenterId, label: c.costCenterName })))}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">{isRTL ? 'العملة' : 'Currency'}</label>
                            {renderInput(header.currencyId, v => {
                                const curr = currencies.find(c => c.id == v);
                                setHeader({ ...header, currencyId: Number(v), exchangeRate: curr?.valuesCurr || 1 });
                            }, 'select', currencies.map(c => ({ value: c.id, label: c.currencyName })))}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">{isRTL ? 'سعر الصرف' : 'Exchange Rate'}</label>
                            {renderInput(header.exchangeRate, v => setHeader({ ...header, exchangeRate: Number(v) }), 'number')}
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="border-b border-slate-200 dark:border-slate-700">
                        <nav className="-mb-px flex space-x-8 space-x-reverse">
                            {[
                                { id: 'accounts', label: isRTL ? 'الحسابات' : 'Accounts', icon: Building2 },
                                { id: 'customers', label: isRTL ? 'العملاء' : 'Customers', icon: Users },
                                { id: 'suppliers', label: isRTL ? 'الموردين' : 'Suppliers', icon: Users },
                                { id: 'inventory', label: isRTL ? 'المخزون' : 'Inventory', icon: Package },
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`
                                        whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors
                                        ${activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}
                                    `}
                                >
                                    <tab.icon size={16} />
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Tab Content */}
                    <div className="min-h-[300px]">
                        {/* ACCOUNTS TAB */}
                        {activeTab === 'accounts' && (
                            <div>
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-xs font-bold">
                                        <tr>
                                            <th className="px-3 py-2 text-start w-12">#</th>
                                            <th className="px-3 py-2 text-start">{isRTL ? 'الحساب' : 'Account'}</th>
                                            <th className="px-3 py-2 text-start w-32">{isRTL ? 'مدين' : 'Debit'}</th>
                                            <th className="px-3 py-2 text-start w-32">{isRTL ? 'دائن' : 'Credit'}</th>
                                            <th className="px-3 py-2 text-start">{isRTL ? 'ملاحظات' : 'Notes'}</th>
                                            {!isViewMode && <th className="px-3 py-2 text-start w-10"></th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {accountLines.map((line, idx) => (
                                            <tr key={idx}>
                                                <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.accId, v => {
                                                        const newLines = [...accountLines];
                                                        newLines[idx].accId = Number(v);
                                                        setAccountLines(newLines);
                                                    }, 'select', accounts.map(a => ({ value: a.accId, label: `${a.accCode} - ${a.accName}` })))}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.debit, v => {
                                                        const newLines = [...accountLines];
                                                        newLines[idx].debit = v;
                                                        newLines[idx].credit = 0; // cannot be both
                                                        setAccountLines(newLines);
                                                    }, 'number')}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.credit, v => {
                                                        const newLines = [...accountLines];
                                                        newLines[idx].credit = v;
                                                        newLines[idx].debit = 0; // cannot be both
                                                        setAccountLines(newLines);
                                                    }, 'number')}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.notes, v => {
                                                        const newLines = [...accountLines];
                                                        newLines[idx].notes = v;
                                                        setAccountLines(newLines);
                                                    })}
                                                </td>
                                                {!isViewMode && (
                                                    <td className="px-3 py-2">
                                                        <button onClick={() => setAccountLines(accountLines.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {!isViewMode && (
                                    <button
                                        onClick={() => setAccountLines([...accountLines, { id: Date.now(), accId: 0, debit: 0, credit: 0, notes: '' }])}
                                        className="mt-4 flex items-center gap-2 text-blue-600 font-bold hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <Plus size={18} /> {isRTL ? 'إضافة سطر' : 'Add Line'}
                                    </button>
                                )}
                            </div>
                        )}

                        {/* CUSTOMERS TAB */}
                        {activeTab === 'customers' && (
                            <div>
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-xs font-bold">
                                        <tr>
                                            <th className="px-3 py-2 text-start w-12">#</th>
                                            <th className="px-3 py-2 text-start">{isRTL ? 'العميل' : 'Customer'}</th>
                                            <th className="px-3 py-2 text-start">{isRTL ? 'حساب العميل' : 'Customer Account'}</th>
                                            <th className="px-3 py-2 text-start w-32">{isRTL ? 'مدين' : 'Debit'}</th>
                                            <th className="px-3 py-2 text-start w-40">{isRTL ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                                            <th className="px-3 py-2 text-start w-40">{isRTL ? 'رقم المرجع' : 'Reference'}</th>
                                            {!isViewMode && <th className="px-3 py-2 text-start w-10"></th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {customerLines.map((line, idx) => (
                                            <tr key={idx}>
                                                <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.partnerId, v => {
                                                        const newLines = [...customerLines];
                                                        newLines[idx].partnerId = Number(v);
                                                        setCustomerLines(newLines);
                                                    }, 'select', customers.map(c => ({ value: c.id, label: c.name })))}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.accId, v => {
                                                        const newLines = [...customerLines];
                                                        newLines[idx].accId = Number(v);
                                                        setCustomerLines(newLines);
                                                    }, 'select', accounts.map(a => ({ value: a.accId, label: `${a.accCode} - ${a.accName}` })))}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.debit, v => {
                                                        const newLines = [...customerLines];
                                                        newLines[idx].debit = v;
                                                        setCustomerLines(newLines);
                                                    }, 'number')}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.dueDate, v => {
                                                        const newLines = [...customerLines];
                                                        newLines[idx].dueDate = v;
                                                        setCustomerLines(newLines);
                                                    }, 'date')}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.reference, v => {
                                                        const newLines = [...customerLines];
                                                        newLines[idx].reference = v;
                                                        setCustomerLines(newLines);
                                                    })}
                                                </td>
                                                {!isViewMode && (
                                                    <td className="px-3 py-2">
                                                        <button onClick={() => setCustomerLines(customerLines.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {!isViewMode && (
                                    <button
                                        onClick={() => setCustomerLines([...customerLines, { id: Date.now(), partnerId: 0, accId: 0, debit: 0, dueDate: header.openingDate, reference: '' }])}
                                        className="mt-4 flex items-center gap-2 text-blue-600 font-bold hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <Plus size={18} /> {isRTL ? 'إضافة عميل' : 'Add Customer'}
                                    </button>
                                )}
                            </div>
                        )}

                        {/* SUPPLIERS TAB */}
                        {activeTab === 'suppliers' && (
                            <div>
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-xs font-bold">
                                        <tr>
                                            <th className="px-3 py-2 text-start w-12">#</th>
                                            <th className="px-3 py-2 text-start">{isRTL ? 'المورد' : 'Supplier'}</th>
                                            <th className="px-3 py-2 text-start">{isRTL ? 'حساب المورد' : 'Supplier Account'}</th>
                                            <th className="px-3 py-2 text-start w-32">{isRTL ? 'دائن' : 'Credit'}</th>
                                            <th className="px-3 py-2 text-start w-40">{isRTL ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                                            <th className="px-3 py-2 text-start w-40">{isRTL ? 'رقم المرجع' : 'Reference'}</th>
                                            {!isViewMode && <th className="px-3 py-2 text-start w-10"></th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {supplierLines.map((line, idx) => (
                                            <tr key={idx}>
                                                <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.partnerId, v => {
                                                        const newLines = [...supplierLines];
                                                        newLines[idx].partnerId = Number(v);
                                                        setSupplierLines(newLines);
                                                    }, 'select', suppliers.map(s => ({ value: s.id, label: s.name })))}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.accId, v => {
                                                        const newLines = [...supplierLines];
                                                        newLines[idx].accId = Number(v);
                                                        setSupplierLines(newLines);
                                                    }, 'select', accounts.map(a => ({ value: a.accId, label: `${a.accCode} - ${a.accName}` })))}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.credit, v => {
                                                        const newLines = [...supplierLines];
                                                        newLines[idx].credit = v;
                                                        setSupplierLines(newLines);
                                                    }, 'number')}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.dueDate, v => {
                                                        const newLines = [...supplierLines];
                                                        newLines[idx].dueDate = v;
                                                        setSupplierLines(newLines);
                                                    }, 'date')}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.reference, v => {
                                                        const newLines = [...supplierLines];
                                                        newLines[idx].reference = v;
                                                        setSupplierLines(newLines);
                                                    })}
                                                </td>
                                                {!isViewMode && (
                                                    <td className="px-3 py-2">
                                                        <button onClick={() => setSupplierLines(supplierLines.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {!isViewMode && (
                                    <button
                                        onClick={() => setSupplierLines([...supplierLines, { id: Date.now(), partnerId: 0, accId: 0, credit: 0, dueDate: header.openingDate, reference: '' }])}
                                        className="mt-4 flex items-center gap-2 text-blue-600 font-bold hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <Plus size={18} /> {isRTL ? 'إضافة مورد' : 'Add Supplier'}
                                    </button>
                                )}
                            </div>
                        )}

                        {/* INVENTORY TAB */}
                        {activeTab === 'inventory' && (
                            <div>
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-xs font-bold">
                                        <tr>
                                            <th className="px-3 py-2 text-start w-12">#</th>
                                            <th className="px-3 py-2 text-start">{isRTL ? 'المنتج' : 'Product'}</th>
                                            <th className="px-3 py-2 text-start">{isRTL ? 'المخزن' : 'Warehouse'}</th>
                                            <th className="px-3 py-2 text-start w-32">{isRTL ? 'الكمية' : 'Quantity'}</th>
                                            <th className="px-3 py-2 text-start w-32">{isRTL ? 'سعر الوحدة' : 'Unit Cost'}</th>
                                            <th className="px-3 py-2 text-start w-32">{isRTL ? 'الإجمالي' : 'Total'}</th>
                                            {!isViewMode && <th className="px-3 py-2 text-start w-10"></th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {inventoryLines.map((line, idx) => (
                                            <tr key={idx}>
                                                <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.itemId, v => {
                                                        const newLines = [...inventoryLines];
                                                        newLines[idx].itemId = Number(v);
                                                        setInventoryLines(newLines);
                                                    }, 'select', products.map(p => ({ value: p.id, label: `${p.barcode ? `[${p.barcode}] ` : ''}${p.name}` })))}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.warehouseId, v => {
                                                        const newLines = [...inventoryLines];
                                                        newLines[idx].warehouseId = Number(v);
                                                        setInventoryLines(newLines);
                                                    }, 'select', stores.map(s => ({ value: s.storeId, label: s.storeName || '' })))}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.quantity, v => {
                                                        const newLines = [...inventoryLines];
                                                        newLines[idx].quantity = v;
                                                        setInventoryLines(newLines);
                                                    }, 'number')}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {renderInput(line.unitCost, v => {
                                                        const newLines = [...inventoryLines];
                                                        newLines[idx].unitCost = v;
                                                        setInventoryLines(newLines);
                                                    }, 'number')}
                                                </td>
                                                <td className="px-3 py-2 font-bold text-slate-700 dark:text-slate-300">
                                                    {(line.quantity * line.unitCost).toFixed(2)}
                                                </td>
                                                {!isViewMode && (
                                                    <td className="px-3 py-2">
                                                        <button onClick={() => setInventoryLines(inventoryLines.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {!isViewMode && (
                                    <button
                                        onClick={() => setInventoryLines([...inventoryLines, { id: Date.now(), itemId: 0, warehouseId: 0, quantity: 1, unitCost: 0 }])}
                                        className="mt-4 flex items-center gap-2 text-blue-600 font-bold hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <Plus size={18} /> {isRTL ? 'إضافة صنف' : 'Add Item'}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Totals */}
                <div className="bg-slate-50 dark:bg-slate-800 p-4 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-6 text-sm">
                        <div className="bg-white dark:bg-slate-900 px-4 py-2 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
                            <span className="text-slate-500 font-bold block text-xs uppercase">{isRTL ? 'إجمالي المدين' : 'Total Debit'}</span>
                            <span className="text-lg font-bold text-blue-600">{grandTotalDebit.toFixed(2)}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 px-4 py-2 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
                            <span className="text-slate-500 font-bold block text-xs uppercase">{isRTL ? 'إجمالي الدائن' : 'Total Credit'}</span>
                            <span className="text-lg font-bold text-blue-600">{grandTotalCredit.toFixed(2)}</span>
                        </div>
                        <div className={`px-4 py-2 rounded-lg shadow-sm border ${isBalanced ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'}`}>
                            <span className="font-bold block text-xs uppercase">{isRTL ? 'الفارق' : 'Difference'}</span>
                            <span className="text-lg font-bold flex items-center gap-2">
                                {(grandTotalDebit - grandTotalCredit).toFixed(2)}
                                {isBalanced ? <Check size={18} /> : <AlertCircle size={18} />}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
