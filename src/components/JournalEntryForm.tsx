import React, { useState, useEffect } from 'react';
import {
    Save, X, Plus, Trash2, Calculator, CheckCircle, AlertTriangle
} from 'lucide-react';
import {
    journalEntriesApi, journalTypesApi, branchesApi, accountingPeriodsApi, accountsApi, costCentersApi,
    referenceTypesApi, currenciesApi, taxSetupsApi,
    JournalEntryDetail, CreateJournalEntryData,
    JournalType, Account, CostCenter, AccountingPeriod, Branch, ReferenceType, Currency, TaxSetup
} from '../lib/api';
import { toast } from './Toast';
import { useAuth } from '../contexts/AuthContext';

interface Props {
    entryId: number | null;
    isViewMode?: boolean;
    onClose: () => void;
    onSave: () => void;
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
}

export const JournalEntryForm: React.FC<Props> = ({
    entryId,
    isViewMode = false,
    onClose,
    onSave,
    language = 'ar',
    isDarkMode = true
}) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isRTL = language === 'ar';

    // Dropdown Data
    const [journalTypes, setJournalTypes] = useState<JournalType[]>([]);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [referenceTypes, setReferenceTypes] = useState<ReferenceType[]>([]);
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [taxSetups, setTaxSetups] = useState<TaxSetup[]>([]);

    // Form State
    const [formData, setFormData] = useState<Partial<CreateJournalEntryData>>({
        entryDate: new Date().toISOString().split('T')[0],
        userId: user?.id || '', // Initialize with current user ID
        details: [
            { accCode: 0, debit: 0, credit: 0, description: '', currencyId: 0, exchangeRate: 1, amountInCurrency: 0, isTaxable: false },
            { accCode: 0, debit: 0, credit: 0, description: '', currencyId: 0, exchangeRate: 1, amountInCurrency: 0, isTaxable: false }
        ]
    });

    useEffect(() => {
        loadLookups();
        if (entryId) {
            loadEntry(entryId);
        } else if (user?.id) {
            // If creating new, ensure user ID is set
            setFormData(prev => ({ ...prev, userId: user.id }));
        }
    }, [entryId, user]);

    const loadLookups = async () => {
        try {
            const [typesData, branchesData, periodsData, accountsData, costCentersData, refTypesData] = await Promise.all([
                journalTypesApi.getAll(),
                branchesApi.getAll(),
                accountingPeriodsApi.getAll(), // Better to filter open periods
                accountsApi.getLeafAccounts(),
                costCentersApi.getAll(),
                referenceTypesApi.getAll()
            ]);
            setJournalTypes(typesData);
            setBranches(branchesData);
            setPeriods(periodsData);
            setAccounts(accountsData);
            setCostCenters(costCentersData);
            setReferenceTypes(refTypesData);

            // Fetch Currencies and Tax Setups
            const [currenciesData, taxSetupsData] = await Promise.all([
                currenciesApi.getAll(),
                taxSetupsApi.getAll()
            ]);
            setCurrencies(currenciesData);
            setTaxSetups(taxSetupsData);

            // Fetch next entry number if creating new
            if (!entryId) {
                const nextNum = await journalEntriesApi.getNextNumber();
                setFormData(prev => ({ ...prev, entryId: nextNum }));
            }
        } catch (err) {
            console.error('Error loading lookups:', err);
            setError(isRTL ? 'فشل تحميل البيانات المرجعية' : 'Failed to load reference data');
        }
    };

    const loadEntry = async (id: number) => {
        setLoading(true);
        try {
            const entry = await journalEntriesApi.getById(id);
            setFormData({
                entryId: entry.entryId,
                entryDate: entry.entryDate?.split('T')[0],
                journalTypeId: entry.journalTypeId,
                branchId: entry.branchId,
                periodId: entry.periodId,
                referenceId: entry.referenceId,
                // Map details to match form structure
                details: entry.details.map(d => ({
                    ...d,
                    accCode: d.accCode || 0, // Handle potential nulls
                    debit: d.debit || 0,
                    credit: d.credit || 0
                }))
            });
        } catch (err: any) {
            console.error('Error loading entry:', err);
            setError(`فشل تحميل تفاصيل القيد: ${err.message || ''}`);
        } finally {
            setLoading(false);
        }
    };

    const handleHeaderChange = (field: keyof CreateJournalEntryData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleDetailChange = (index: number, field: keyof JournalEntryDetail, value: any) => {
        const newDetails = [...(formData.details || [])];
        const currentDetail = { ...newDetails[index], [field]: value };
        newDetails[index] = currentDetail;

        // --- Multi-Currency Logic ---
        if (field === 'accCode') {
            const account = accounts.find(a => a.accCode === Number(value));
            if (account) {
                currentDetail.currencyId = account.currencyId || 0;
                const currency = currencies.find(c => c.id === account.currencyId);
                currentDetail.exchangeRate = currency?.valuesCurr || 1;
                currentDetail.isTaxable = false; // Default off when changing account
            }
        }

        if (field === 'currencyId') {
            const currency = currencies.find(c => c.id === Number(value));
            currentDetail.exchangeRate = currency?.valuesCurr || 1;
        }

        // Recalculate based on currency/amount changes
        if (field === 'amountInCurrency' || field === 'exchangeRate' || field === 'currencyId') {
            const amount = Number(currentDetail.amountInCurrency) || 0;
            const rate = Number(currentDetail.exchangeRate) || 1;
            const localAmount = amount * rate;

            // Apply to either debit or credit if they were already set
            if (Number(currentDetail.debit) > 0) currentDetail.debit = localAmount;
            else if (Number(currentDetail.credit) > 0) currentDetail.credit = localAmount;
        }

        // Auto-clear logic for Debit/Credit
        const numValue = parseFloat(value);
        if (!isNaN(numValue) && numValue > 0) {
            if (field === 'debit') {
                currentDetail.credit = 0;
                // Reverse sync original amount
                currentDetail.amountInCurrency = numValue / (Number(currentDetail.exchangeRate) || 1);
            }
            if (field === 'credit') {
                currentDetail.debit = 0;
                // Reverse sync original amount
                currentDetail.amountInCurrency = numValue / (Number(currentDetail.exchangeRate) || 1);
            }
        }

        // --- Tax Logic (Automatic Row Generation) ---
        if (field === 'isTaxable' && value === true) {
            const account = accounts.find(a => a.accCode === Number(currentDetail.accCode));
            if (!account || !account.taxType) {
                alert(isRTL ? 'الحساب غير مرتبط بنوع ضريبة' : 'Account is not linked to any tax type');
                currentDetail.isTaxable = false;
            } else {
                const activeTax = taxSetups.find(t =>
                    t.taxType === account.taxType && t.isActive
                );

                if (!activeTax) {
                    alert(isRTL ? 'لا يوجد إعداد ضريبي نشط لهذا الحساب' : 'No active tax setup for this account');
                    currentDetail.isTaxable = false;
                } else {
                    currentDetail.taxSetupId = activeTax.taxSetupId;
                    const amount = Number(currentDetail.debit) || Number(currentDetail.credit) || 0;
                    const taxAmount = amount * (activeTax.taxRate / 100);

                    if (taxAmount > 0) {
                        const taxAccount = accounts.find(a => a.accId === activeTax.accountId);
                        const taxCurrency = currencies.find(c => c.id === (taxAccount?.currencyId || 1));
                        const taxRate = taxCurrency?.valuesCurr || 1;

                        const taxRow: JournalEntryDetail = {
                            accCode: taxAccount?.accCode || 0,
                            description: `${isRTL ? 'ضريبة على' : 'Tax on'} ${currentDetail.description || ''}`,
                            debit: Number(currentDetail.debit) > 0 ? taxAmount : 0,
                            credit: Number(currentDetail.credit) > 0 ? taxAmount : 0,
                            currencyId: taxAccount?.currencyId || 1,
                            exchangeRate: taxRate,
                            amountInCurrency: taxAmount / taxRate,
                            branchId: currentDetail.branchId,
                            costCenterId: currentDetail.costCenterId,
                            isTaxable: false
                        };
                        newDetails.splice(index + 1, 0, taxRow);
                    }
                }
            }
        }

        setFormData(prev => ({ ...prev, details: newDetails }));
    };

    const addRow = () => {
        setFormData(prev => ({
            ...prev,
            details: [...(prev.details || []), { accCode: 0, debit: 0, credit: 0, description: '', currencyId: currencies.find(c => c.isBaseCurrency)?.id || 1, exchangeRate: 1, amountInCurrency: 0, isTaxable: false }]
        }));
    };

    const removeRow = (index: number) => {
        if ((formData.details?.length || 0) <= 2) {
            alert('يجب أن يحتوي القيد على سطرين على الأقل');
            return;
        }
        const newDetails = [...(formData.details || [])];
        newDetails.splice(index, 1);
        setFormData(prev => ({ ...prev, details: newDetails }));
    };

    // Calculations
    const totalDebit = formData.details?.reduce((sum, d) => sum + (Number(d.debit) || 0), 0) || 0;
    const totalCredit = formData.details?.reduce((sum, d) => sum + (Number(d.credit) || 0), 0) || 0;
    const imbalance = totalDebit - totalCredit;
    const isBalanced = Math.abs(imbalance) < 0.01;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null); // Clear previous errors

        // Validate Row Values (User Request: Both cannot be 0 + Branch Validation)
        for (let i = 0; i < (formData.details?.length || 0); i++) {
            const d = formData.details![i];
            if ((Number(d.debit) || 0) === 0 && (Number(d.credit) || 0) === 0) {
                setError(`السطر رقم ${i + 1} يجب أن يحتوي على قيمة مدين أو دائن.`);
                return;
            }

            // Branch validation
            const account = accounts.find(a => a.accCode === Number(d.accCode));
            if (account?.isBranchRequired && !d.branchId) {
                setError(`السطر رقم ${i + 1}: الفرع مطلوب بشكل إلزامي لهذا الحساب (${account.accName}).`);
                return;
            }
        }

        if (!isBalanced) {
            setError('القيد غير متوازن! يرجى مراجعة المدين والدائن.');
            return;
        }
        if ((formData.details?.length || 0) < 2) {
            setError('يجب إضافة سطرين على الأقل.');
            return;
        }

        setSaving(true);
        try {
            const payload = { ...formData } as CreateJournalEntryData;
            // Ensure numbers are numbers and defined
            payload.entryId = Number(payload.entryId);
            if (payload.branchId) payload.branchId = Number(payload.branchId);
            if (payload.periodId) payload.periodId = Number(payload.periodId);
            if (payload.journalTypeId) payload.journalTypeId = Number(payload.journalTypeId);
            if (payload.referenceId) payload.referenceId = Number(payload.referenceId);

            // Sanitize details processing
            payload.details = (payload.details || []).map(d => ({
                ...d,
                debit: Number(d.debit) || 0,
                credit: Number(d.credit) || 0,
                accCode: Number(d.accCode) || 0,
                costCenterId: d.costCenterId ? Number(d.costCenterId) : undefined,
                branchId: d.branchId ? Number(d.branchId) : undefined
            }));

            if (entryId) {
                await journalEntriesApi.update(entryId, payload);
                toast.updateSuccess(isRTL ? 'القيد المحاسبي' : 'Journal Entry');
            } else {
                await journalEntriesApi.create(payload);
                toast.addSuccess(isRTL ? 'القيد المحاسبي' : 'Journal Entry');
            }
            onSave();
        } catch (err: any) {
            console.error('Error saving entry:', err);
            // Error message from API (which is now localized in Backend)
            setError(err.message || 'فشل حفظ القيد. يرجى مراجعة البيانات.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">جاري التحميل...</div>;

    return (
        <div
            className={`fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-in fade-in zoom-in duration-300 ${isDarkMode ? 'dark' : ''}`}
            onClick={(e) => {
                if (e.target === e.currentTarget && onClose) onClose();
            }}
        >
            <div
                className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] max-w-7xl w-full max-h-[92vh] overflow-hidden flex flex-col border border-white/20 dark:border-slate-800"
                onClick={(e) => e.stopPropagation()}
                dir={isRTL ? 'rtl' : 'ltr'}
            >
                {/* Premium Gradient Header */}
                <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-400/20 rounded-full -ml-24 -mb-24 blur-2xl"></div>

                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-white/15 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 transform hover:scale-105 transition-transform duration-300">
                                <Calculator className="w-10 h-10 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-tight mb-1">
                                    {entryId ? (isRTL ? 'تعديل قيد يومي' : 'Edit Journal Entry') : (isRTL ? 'إضافة قيد يومي جديد' : 'New Journal Entry')}
                                </h2>
                                <div className="flex items-center gap-3">
                                    <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold border border-white/10 flex items-center gap-2">
                                        {entryId || formData.entryId ? `#${entryId || formData.entryId}` : (isRTL ? 'جاري التوليد...' : 'Generating...')}
                                        {formData.status !== undefined && (
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase ${formData.status === 1 ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                                                }`}>
                                                {formData.status === 1
                                                    ? (isRTL ? 'مرحل' : 'Posted')
                                                    : (isRTL ? 'مسودة' : 'Draft')}
                                            </span>
                                        )}
                                    </span>
                                    <p className="text-sm font-medium opacity-80">
                                        {isRTL ? 'أدخل تفاصيل الحسابات والعمليات المالية بدقة' : 'Enter account details and transactions accurately'}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-3 hover:bg-white/10 rounded-2xl transition-all duration-300 group"
                        >
                            <X className="w-8 h-8 text-white/80 group-hover:text-white group-hover:rotate-90 transition-all" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50 dark:bg-slate-950/20">
                    {error && (
                        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-600 dark:text-rose-400 font-bold animate-in slide-in-from-top duration-300">
                            <AlertTriangle className="flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                        {/* Entry Date */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                {isRTL ? 'تاريخ القيد' : 'Entry Date'}
                            </label>
                            <input
                                type="date"
                                value={formData.entryDate || ''}
                                onChange={e => handleHeaderChange('entryDate', e.target.value)}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            />
                        </div>

                        {/* Journal Type */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-violet-500"></div>
                                {isRTL ? 'نوع القيد' : 'Journal Type'}
                            </label>
                            <select
                                value={formData.journalTypeId || ''}
                                onChange={e => handleHeaderChange('journalTypeId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="">{isRTL ? 'اختر نوع القيد...' : 'Select type...'}</option>
                                {journalTypes.map(t => (
                                    <option key={t.journalTypeId} value={t.journalTypeId}>{t.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Branch */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                {isRTL ? 'الفرع' : 'Branch'}
                            </label>
                            <select
                                value={formData.branchId || ''}
                                onChange={e => handleHeaderChange('branchId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="">{isRTL ? 'اختر الفرع  ...' : 'Select main branch...'}</option>
                                {branches.map(b => (
                                    <option key={b.branchId} value={b.branchId}>{b.branchCode}</option>
                                ))}
                            </select>
                        </div>

                        {/* Period */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                {isRTL ? 'الفترة المالية' : 'Fiscal Period'}
                            </label>
                            <select
                                value={formData.periodId || ''}
                                onChange={e => handleHeaderChange('periodId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="">{isRTL ? 'اختر الفترة...' : 'Select period...'}</option>
                                {periods.map(p => (
                                    <option key={p.periodId} value={p.periodId}>{p.periodName}</option>
                                ))}
                            </select>
                        </div>

                        {/* Reference Type */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-slate-500"></div>
                                {isRTL ? 'نوع المرجع' : 'Ref Type'}
                            </label>
                            <select
                                value={formData.referenceId || ''}
                                onChange={e => handleHeaderChange('referenceId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="">{isRTL ? 'نوع المرجع...' : 'Ref type...'}</option>
                                {referenceTypes.map(r => (
                                    <option key={r.referenceId} value={r.referenceId}>{r.referenceName}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Details Grid Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden active:shadow-indigo-500/5 transition-all overflow-x-auto">
                        <div className={`grid grid-cols-[3rem_2fr_1fr_1fr_1.5fr_1fr_1fr_1.5fr_1fr_1.2fr_1.2fr_3rem] min-w-[1200px] bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 p-4 sticky top-0 z-20 backdrop-blur-md`}>
                            <div className="text-center">#</div>
                            <div>{isRTL ? 'الحساب' : 'Account'}</div>
                            <div>{isRTL ? 'مدين' : 'Debit'}</div>
                            <div>{isRTL ? 'دائن' : 'Credit'}</div>
                            <div>{isRTL ? 'البيان' : 'Narration'}</div>
                            <div>{isRTL ? 'العملة' : 'Currency'}</div>
                            <div>{isRTL ? 'سعر الصرف' : 'Rate'}</div>
                            <div>{isRTL ? 'المبلغ (أصلي)' : 'Amt (Orig)'}</div>
                            <div className="text-center">{isRTL ? 'ضريبة؟' : 'Tax?'}</div>
                            <div>{isRTL ? 'الفرع' : 'Branch'}</div>
                            <div>{isRTL ? 'مركز التكلفة' : 'Cost Center'}</div>
                            <div className="text-center">{isRTL ? 'حذف' : 'Del'}</div>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[40vh] overflow-y-auto custom-scrollbar">
                            {formData.details?.map((row, index) => (
                                <div key={index} className="grid grid-cols-[3rem_2fr_1fr_1fr_1.5fr_1fr_1fr_1.5fr_1fr_1.2fr_1.2fr_3rem] items-center p-3 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/5 transition-colors group min-w-[1200px]">
                                    <div className="text-center font-black text-slate-400 text-xs">{index + 1}</div>

                                    <div className="px-2">
                                        <select
                                            value={row.accCode || ''}
                                            onChange={e => handleDetailChange(index, 'accCode', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all disabled:opacity-50"
                                        >
                                            <option value="0">{isRTL ? 'اختر الحساب...' : 'Account...'}</option>
                                            {accounts.map(a => (
                                                <option key={a.accId} value={a.accCode}>
                                                    {a.accCode} - {a.accName}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="number"
                                            value={row.debit}
                                            onChange={e => handleDetailChange(index, 'debit', e.target.value)}
                                            disabled={isViewMode}
                                            className={`w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none font-mono disabled:opacity-50 ${isRTL ? 'text-right' : 'text-left'}`}
                                        />
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="number"
                                            value={row.credit}
                                            onChange={e => handleDetailChange(index, 'credit', e.target.value)}
                                            disabled={isViewMode}
                                            className={`w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-black text-rose-600 dark:text-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none font-mono disabled:opacity-50 ${isRTL ? 'text-right' : 'text-left'}`}
                                        />
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="text"
                                            value={row.description || ''}
                                            onChange={e => handleDetailChange(index, 'description', e.target.value)}
                                            disabled={isViewMode}
                                            placeholder={isRTL ? 'البيان...' : 'Narration...'}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none disabled:opacity-50"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <select
                                            value={row.currencyId || ''}
                                            onChange={e => handleDetailChange(index, 'currencyId', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-1 py-1.5 text-[10px] font-bold text-slate-700 dark:text-slate-300 focus:border-indigo-500 outline-none disabled:opacity-50"
                                        >
                                            {currencies.map(c => (
                                                <option key={c.id} value={c.id}>{c.currencyShorcut}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="number"
                                            value={row.exchangeRate}
                                            onChange={e => handleDetailChange(index, 'exchangeRate', e.target.value)}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-1 py-1.5 text-[10px] font-mono text-slate-600 dark:text-slate-400 outline-none"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="number"
                                            value={row.amountInCurrency}
                                            onChange={e => handleDetailChange(index, 'amountInCurrency', e.target.value)}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 outline-none font-mono"
                                        />
                                    </div>

                                    <div className="text-center">
                                        <input
                                            type="checkbox"
                                            checked={row.isTaxable || false}
                                            onChange={e => handleDetailChange(index, 'isTaxable', e.target.checked)}
                                            disabled={isViewMode}
                                            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <select
                                            value={row.branchId || ''}
                                            onChange={e => handleDetailChange(index, 'branchId', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-[10px] font-bold text-slate-700 dark:text-slate-300 focus:border-indigo-500 outline-none disabled:opacity-50"
                                        >
                                            <option value="">{isRTL ? 'الفرع...' : 'Branch...'}</option>
                                            {branches.map(b => (
                                                <option key={b.branchId} value={b.branchId}>{b.branchName}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="px-2">
                                        <select
                                            value={row.costCenterId || ''}
                                            onChange={e => handleDetailChange(index, 'costCenterId', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-[10px] font-bold text-slate-700 dark:text-slate-300 focus:border-indigo-500 outline-none disabled:opacity-50"
                                        >
                                            <option value="">{isRTL ? 'مركز...' : 'CC...'}</option>
                                            {costCenters.map(cc => (
                                                <option key={cc.costCenterId} value={cc.costCenterId}>{cc.costCenterName}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="text-center">
                                        {!isViewMode && (
                                            <button
                                                onClick={() => removeRow(index)}
                                                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all active:scale-90"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Balanced Footer */}
                        <div className="p-6 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-6 border-t border-slate-800">
                            <div className="flex items-center gap-10">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'إجمالي المدين' : 'Total Debit'}</p>
                                    <p className="text-2xl font-black text-emerald-400 font-mono">{totalDebit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className="w-px h-10 bg-slate-800"></div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'إجمالي الدائن' : 'Total Credit'}</p>
                                    <p className="text-2xl font-black text-rose-400 font-mono">{totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className="w-px h-10 bg-slate-800"></div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'حالة التوازن' : 'Balance Status'}</p>
                                    {isBalanced ? (
                                        <div className="flex items-center gap-2 text-emerald-500 font-black italic">
                                            <CheckCircle className="w-5 h-5" />
                                            {isRTL ? 'قيد متوازن' : 'Balanced'}
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 text-amber-500 font-black italic">
                                            <AlertTriangle className="w-5 h-5 animate-pulse" />
                                            {isRTL ? 'غير متوازن' : 'Imbalanced'}: {Math.abs(imbalance).toLocaleString()}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {!isViewMode && (
                                <button
                                    onClick={addRow}
                                    className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black flex items-center gap-3 transition-all active:scale-95 border border-white/10 group"
                                >
                                    <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                                    {isRTL ? 'إضافة سطر حساب' : 'Add Detail Line'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Main Action Footer */}
                <div className="p-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center z-10">
                    <div className="hidden md:block">
                        <p className="text-xs font-bold text-slate-400 italic">
                            * {isRTL ? 'يجب أن يكون القيد متوازناً ليتم تفعيله أو حفظه' : 'Entries must be balanced before saving'}
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={onClose}
                            disabled={saving}
                            className="px-10 py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-black hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
                        >
                            {isRTL ? 'إلغاء' : 'Cancel'}
                        </button>
                        {!isViewMode && (
                            <button
                                onClick={handleSubmit}
                                disabled={saving || !isBalanced}
                                className={`px-12 py-4 rounded-2xl font-black text-white flex items-center gap-3 transition-all shadow-2xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${isBalanced ? 'bg-gradient-to-r from-indigo-600 to-violet-700 hover:shadow-indigo-500/40' : 'bg-slate-400'
                                    }`}
                            >
                                {saving ? (
                                    <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <Save size={22} strokeWidth={2.5} />
                                )}
                                {isRTL ? 'حفظ وإرسال القيد' : 'Save & Submit Entry'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
