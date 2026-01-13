import React, { useState, useEffect } from 'react';
import {
    Save, X, Plus, Trash2, AlertTriangle, DollarSign, CheckCircle
} from 'lucide-react';
import {
    paymentVouchersApi, currenciesApi, branchesApi, accountingPeriodsApi, accountsApi, costCentersApi, taxSetupsApi,
    PaymentVoucherLine, CreatePaymentVoucherData,
    Currency, Account, CostCenter, AccountingPeriod, Branch, TaxSetup
} from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

interface Props {
    voucherId: number | null;
    isViewMode?: boolean;
    onClose: () => void;
    onSave: () => void;
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
}

interface ExtendedPaymentVoucherLine extends Partial<PaymentVoucherLine> {
    isTaxable?: boolean;
}

export const PaymentVoucherForm: React.FC<Props> = ({
    voucherId,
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
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [taxSetups, setTaxSetups] = useState<TaxSetup[]>([]);

    // Form State
    const [formData, setFormData] = useState<Partial<CreatePaymentVoucherData> & { lines?: ExtendedPaymentVoucherLine[] }>({
        voucherDate: new Date().toISOString().split('T')[0],
        voucherType: 0, // Default to Cash
        currencyId: 1, // Default currency
        exchangeRate: 1,
        lines: [
            { accCode: 0, debit: 0, credit: 0, narration: '', isTaxable: false },
            { accCode: 0, debit: 0, credit: 0, narration: '', isTaxable: false }
        ]
    });

    useEffect(() => {
        loadLookups();
        if (voucherId) {
            loadVoucher(voucherId);
        }
    }, [voucherId]);

    // Auto-update exchange rate when currency changes
    useEffect(() => {
        if (formData.currencyId && currencies.length > 0) {
            const selectedCurrency = currencies.find(c => c.id === formData.currencyId);
            if (selectedCurrency && selectedCurrency.exchangeRate) {
                setFormData(prev => ({ ...prev, exchangeRate: selectedCurrency.exchangeRate }));
            }
        }
    }, [formData.currencyId, currencies]);

    const loadLookups = async () => {
        try {
            const [currenciesData, branchesData, periodsData, accountsData, costCentersData, taxSetupsData] = await Promise.all([
                currenciesApi.getAll(),
                branchesApi.getAll(),
                accountingPeriodsApi.getAll(),
                accountsApi.getLeafAccounts(),
                costCentersApi.getAll(),
                taxSetupsApi.getAll()
            ]);
            setCurrencies(currenciesData);
            setBranches(branchesData);
            setPeriods(periodsData);
            setAccounts(accountsData);
            setCostCenters(costCentersData);
            setTaxSetups(taxSetupsData);
        } catch (err) {
            console.error('Error loading lookups:', err);
            setError(isRTL ? 'فشل تحميل البيانات المرجعية' : 'Failed to load reference data');
        }
    };

    const loadVoucher = async (id: number) => {
        setLoading(true);
        try {
            const voucher = await paymentVouchersApi.getById(id);
            setFormData({
                voucherDate: voucher.voucherDate?.split('T')[0],
                voucherType: voucher.voucherType,
                description: voucher.description,
                currencyId: voucher.currencyId,
                exchangeRate: voucher.exchangeRate,
                branchId: voucher.branchId,
                periodId: voucher.periodId,
                costCenterId: voucher.costCenterId,
                lines: voucher.lines.map(l => ({
                    accCode: l.accCode || 0,
                    debit: l.debit || 0,
                    credit: l.credit || 0,
                    narration: l.narration,
                    costCenterId: l.costCenterId,
                    branchId: l.branchId,
                    isTaxable: false
                }))
            });
        } catch (err: any) {
            console.error('Error loading voucher:', err);
            setError(`فشل تحميل تفاصيل السند: ${err.message || ''}`);
        } finally {
            setLoading(false);
        }
    };

    const handleHeaderChange = (field: keyof CreatePaymentVoucherData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleDetailChange = (index: number, field: string, value: any) => {
        const newLines = [...(formData.lines || [])];
        newLines[index] = { ...newLines[index], [field]: value };

        // Auto-clear the opposite field if value > 0
        if (field === 'debit' || field === 'credit') {
            const numValue = parseFloat(value);
            if (!isNaN(numValue) && numValue > 0) {
                if (field === 'debit') newLines[index].credit = 0;
                if (field === 'credit') newLines[index].debit = 0;
            }
        }

        setFormData(prev => ({ ...prev, lines: newLines }));
    };

    const handleTaxableChange = (index: number, isTaxable: boolean) => {
        const newLines = [...(formData.lines || [])];
        newLines[index] = { ...newLines[index], isTaxable };

        if (isTaxable) {
            // Get current line details
            const currentLine = newLines[index];
            const accCode = Number(currentLine.accCode);
            const amount = Number(currentLine.debit) || Number(currentLine.credit) || 0;
            const costCenterId = currentLine.costCenterId;
            const branchId = currentLine.branchId;
            const narration = currentLine.narration || '';

            if (accCode === 0 || amount === 0) {
                alert(isRTL ? 'يجب اختيار الحساب وإدخال المبلغ قبل تفعيل الضريبة' : 'Please select account and enter amount before enabling tax');
                newLines[index].isTaxable = false;
                setFormData(prev => ({ ...prev, lines: newLines }));
                return;
            }

            // Find account details
            const account = accounts.find(a => a.accCode === accCode);
            if (!account) {
                alert(isRTL ? 'الحساب غير موجود' : 'Account not found');
                newLines[index].isTaxable = false;
                setFormData(prev => ({ ...prev, lines: newLines }));
                return;
            }

            const taxType = account.taxType;
            if (!taxType || taxType === 0) {
                alert(isRTL ? 'الحساب غير مرتبط بنوع ضريبة' : 'Account is not linked to any tax type');
                newLines[index].isTaxable = false;
                setFormData(prev => ({ ...prev, lines: newLines }));
                return;
            }

            // Find active tax setup for this tax type
            const voucherDate = new Date(formData.voucherDate || new Date());
            const activeTax = taxSetups.find(t =>
                t.taxType === (taxType === 1 ? 'Sales' : 'Purchases') &&
                t.isActive &&
                new Date(t.startDate) <= voucherDate &&
                new Date(t.endDate) >= voucherDate
            );

            if (!activeTax) {
                alert(isRTL ? `لا يوجد إعداد ضريبي نشط لهذا النوع في هذا التاريخ` : 'No active tax setup found for this type on this date');
                newLines[index].isTaxable = false;
                setFormData(prev => ({ ...prev, lines: newLines }));
                return;
            }

            // Calculate tax amount
            const taxRate = activeTax.taxRate;
            const taxAmount = amount * (taxRate / 100);

            if (taxAmount > 0) {
                // Add new tax line
                const taxLine: ExtendedPaymentVoucherLine = {
                    accCode: activeTax.accountId,
                    debit: Number(currentLine.debit) > 0 ? taxAmount : 0,
                    credit: Number(currentLine.credit) > 0 ? taxAmount : 0,
                    narration: `${isRTL ? 'ضريبة على' : 'Tax on'} ${narration}`,
                    costCenterId: costCenterId,
                    branchId: branchId,
                    isTaxable: false
                };

                newLines.splice(index + 1, 0, taxLine);
            }
        }

        setFormData(prev => ({ ...prev, lines: newLines }));
    };

    const addRow = () => {
        setFormData(prev => ({
            ...prev,
            lines: [...(prev.lines || []), { accCode: 0, debit: 0, credit: 0, narration: '', isTaxable: false }]
        }));
    };

    const removeRow = (index: number) => {
        if ((formData.lines?.length || 0) <= 2) {
            alert('يجب أن يحتوي السند على سطرين على الأقل');
            return;
        }
        const newLines = [...(formData.lines || [])];
        newLines.splice(index, 1);
        setFormData(prev => ({ ...prev, lines: newLines }));
    };

    // Calculations
    const totalDebit = formData.lines?.reduce((sum, l) => sum + (Number(l.debit) || 0), 0) || 0;
    const totalCredit = formData.lines?.reduce((sum, l) => sum + (Number(l.credit) || 0), 0) || 0;
    const imbalance = totalDebit - totalCredit;
    const isBalanced = Math.abs(imbalance) < 0.01;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Validation
        if (!formData.voucherDate) {
            setError('تاريخ السند مطلوب');
            return;
        }

        if (!formData.currencyId) {
            setError('العملة مطلوبة');
            return;
        }

        for (let i = 0; i < (formData.lines?.length || 0); i++) {
            const l = formData.lines![i];
            if ((Number(l.debit) || 0) === 0 && (Number(l.credit) || 0) === 0) {
                setError(`السطر رقم ${i + 1} يجب أن يحتوي على قيمة مدين أو دائن.`);
                return;
            }

            if (!l.accCode || l.accCode === 0) {
                setError(`السطر رقم ${i + 1}: يجب اختيار الحساب`);
                return;
            }

            // Branch validation
            const account = accounts.find(a => a.accCode === Number(l.accCode));
            if (account?.isBranchRequired && !l.branchId) {
                setError(`السطر رقم ${i + 1}: الفرع مطلوب بشكل إلزامي لهذا الحساب (${account.accName}).`);
                return;
            }
        }

        if (!isBalanced) {
            setError('السند غير متوازن! يرجى مراجعة المدين والدائن.');
            return;
        }

        if ((formData.lines?.length || 0) < 2) {
            setError('يجب إضافة سطرين على الأقل.');
            return;
        }

        setSaving(true);
        try {
            const payload: CreatePaymentVoucherData = {
                voucherDate: formData.voucherDate || new Date().toISOString().split('T')[0],
                voucherType: Number(formData.voucherType) || 0,
                description: formData.description || '',
                currencyId: Number(formData.currencyId),
                exchangeRate: Number(formData.exchangeRate) || 1,
                branchId: formData.branchId ? Number(formData.branchId) : undefined,
                periodId: formData.periodId ? Number(formData.periodId) : undefined,
                costCenterId: formData.costCenterId ? Number(formData.costCenterId) : undefined,
                lines: (formData.lines || []).map(l => ({
                    accCode: Number(l.accCode) || 0,
                    debit: Number(l.debit) || 0,
                    credit: Number(l.credit) || 0,
                    narration: l.narration || '',
                    costCenterId: l.costCenterId ? Number(l.costCenterId) : undefined,
                    branchId: l.branchId ? Number(l.branchId) : undefined,
                }))
            };

            console.log('Sending payload:', JSON.stringify(payload, null, 2));

            if (voucherId) {
                await paymentVouchersApi.update(voucherId, payload);
            } else {
                await paymentVouchersApi.create(payload);
            }
            onSave();
        } catch (err: any) {
            console.error('Error saving voucher:', err);
            setError(err.message || 'فشل حفظ السند. يرجى مراجعة البيانات.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">جاري التحميل...</div>;

    const voucherTypeOptions = [
        { value: 0, label: isRTL ? 'نقدي' : 'Cash' },
        { value: 1, label: isRTL ? 'بنكي' : 'Bank' },
        { value: 2, label: isRTL ? 'شيك' : 'Check' }
    ];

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
                <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-400/20 rounded-full -ml-24 -mb-24 blur-2xl"></div>

                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-white/15 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 transform hover:scale-105 transition-transform duration-300">
                                <DollarSign className="w-10 h-10 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-tight mb-1">
                                    {voucherId ? (isRTL ? 'تعديل سند صرف' : 'Edit Payment Voucher') : (isRTL ? 'إضافة سند صرف جديد' : 'New Payment Voucher')}
                                </h2>
                                <div className="flex items-center gap-3">
                                    <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold border border-white/10">
                                        {voucherId ? `#${voucherId}` : (isRTL ? 'مسودة' : 'Draft')}
                                    </span>
                                    <p className="text-sm font-medium opacity-80">
                                        {isRTL ? 'أدخل تفاصيل سند الصرف والعمليات المالية' : 'Enter payment voucher details and transactions'}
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
                        {/* Voucher Date */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                {isRTL ? 'تاريخ السند' : 'Voucher Date'}
                            </label>
                            <input
                                type="date"
                                value={formData.voucherDate || ''}
                                onChange={e => handleHeaderChange('voucherDate', e.target.value)}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            />
                        </div>

                        {/* Voucher Type */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-teal-500"></div>
                                {isRTL ? 'نوع السند' : 'Voucher Type'}
                            </label>
                            <select
                                value={formData.voucherType || 0}
                                onChange={e => handleHeaderChange('voucherType', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                {voucherTypeOptions.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Currency */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                {isRTL ? 'العملة' : 'Currency'}
                            </label>
                            <select
                                value={formData.currencyId || 1}
                                onChange={e => handleHeaderChange('currencyId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="">{isRTL ? 'اختر العملة...' : 'Select currency...'}</option>
                                {currencies.map(c => (
                                    <option key={c.id} value={c.id}>{c.currencyName}</option>
                                ))}
                            </select>
                        </div>

                        {/* Exchange Rate - READ ONLY */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                {isRTL ? 'سعر الصرف' : 'Exchange Rate'}
                            </label>
                            <input
                                type="number"
                                step="0.0001"
                                value={formData.exchangeRate || 1}
                                readOnly
                                disabled
                                className="w-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-600 dark:text-slate-400 font-bold cursor-not-allowed shadow-sm opacity-75"
                                title={isRTL ? 'سعر الصرف يُملأ تلقائياً من العملة المختارة' : 'Exchange rate is auto-filled from selected currency'}
                            />
                        </div>

                        {/* Period */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-violet-500"></div>
                                {isRTL ? 'الفترة المالية' : 'Period'}
                            </label>
                            <select
                                value={formData.periodId || ''}
                                onChange={e => handleHeaderChange('periodId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="">{isRTL ? 'اختر الفترة...' : 'Select period...'}</option>
                                {periods.map(p => (
                                    <option key={p.periodId} value={p.periodId}>{p.periodName}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="mb-8 space-y-2">
                        <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-500"></div>
                            {isRTL ? 'الوصف' : 'Description'}
                        </label>
                        <textarea
                            value={formData.description || ''}
                            onChange={e => handleHeaderChange('description', e.target.value)}
                            disabled={isViewMode}
                            placeholder={isRTL ? 'أدخل الوصف...' : 'Enter description...'}
                            rows={2}
                            className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-medium focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm resize-none"
                        />
                    </div>

                    {/* Details Grid Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden active:shadow-emerald-500/5 transition-all">
                        <div className={`grid grid-cols-[3rem_2fr_1fr_1fr_2fr_1.5fr_1.5fr_4rem_3.5rem] bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 p-4 sticky top-0 z-20 backdrop-blur-md`}>
                            <div className="text-center">#</div>
                            <div>{isRTL ? 'الحساب' : 'Account'}</div>
                            <div>{isRTL ? 'مدين' : 'Debit'}</div>
                            <div>{isRTL ? 'دائن' : 'Credit'}</div>
                            <div>{isRTL ? 'البيان' : 'Narration'}</div>
                            <div>{isRTL ? 'الفرع' : 'Branch'}</div>
                            <div>{isRTL ? 'مركز التكلفة' : 'Cost Center'}</div>
                            <div className="text-center">{isRTL ? 'خاضع للضريبة' : 'Taxable'}</div>
                            <div className="text-center">{isRTL ? 'حذف' : 'Del'}</div>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[40vh] overflow-y-auto custom-scrollbar">
                            {formData.lines?.map((row, index) => (
                                <div key={index} className="grid grid-cols-[3rem_2fr_1fr_1fr_2fr_1.5fr_1.5fr_4rem_3.5rem] items-center p-3 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/5 transition-colors group">
                                    <div className="text-center font-black text-slate-400 text-xs">{index + 1}</div>

                                    <div className="px-2">
                                        <select
                                            value={row.accCode || 0}
                                            onChange={e => handleDetailChange(index, 'accCode', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all disabled:opacity-50"
                                        >
                                            <option value="0">{isRTL ? 'اختر الحساب...' : 'Account...'}</option>
                                            {accounts.map(a => (
                                                <option key={a.accId} value={a.accCode}>
                                                    {a.accCode} - {a.accName} {a.isBranchRequired ? (isRTL ? ' (فرع مطلوب)' : ' (Branch Req)') : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="number"
                                            value={row.debit}
                                            onChange={e => handleDetailChange(index, 'debit', e.target.value)}
                                            onBlur={e => handleDetailChange(index, 'debit', parseFloat(e.target.value) || 0)}
                                            disabled={isViewMode}
                                            className={`w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-black text-emerald-600 dark:text-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none font-mono disabled:opacity-50 ${isRTL ? 'text-right' : 'text-left'}`}
                                        />
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="number"
                                            value={row.credit}
                                            onChange={e => handleDetailChange(index, 'credit', e.target.value)}
                                            onBlur={e => handleDetailChange(index, 'credit', parseFloat(e.target.value) || 0)}
                                            disabled={isViewMode}
                                            className={`w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-black text-rose-600 dark:text-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none font-mono disabled:opacity-50 ${isRTL ? 'text-right' : 'text-left'}`}
                                        />
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="text"
                                            value={row.narration || ''}
                                            onChange={e => handleDetailChange(index, 'narration', e.target.value)}
                                            disabled={isViewMode}
                                            placeholder={isRTL ? 'شرح السطر...' : 'Description...'}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none disabled:opacity-50"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <select
                                            value={row.branchId || ''}
                                            onChange={e => handleDetailChange(index, 'branchId', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all disabled:opacity-50"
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
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all disabled:opacity-50"
                                        >
                                            <option value="">{isRTL ? 'مركز تكلفة...' : 'Cost Center...'}</option>
                                            {costCenters.map(cc => (
                                                <option key={cc.costCenterId} value={cc.costCenterId}>{cc.costCenterName}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Tax Checkbox */}
                                    <div className="px-2 flex justify-center">
                                        <input
                                            type="checkbox"
                                            checked={row.isTaxable || false}
                                            onChange={e => handleTaxableChange(index, e.target.checked)}
                                            disabled={isViewMode}
                                            className="w-5 h-5 rounded border-2 border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    <div className="text-center">
                                        {!isViewMode && (
                                            <button
                                                onClick={() => removeRow(index)}
                                                className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all active:scale-90"
                                            >
                                                <Trash2 size={18} />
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
                                            {isRTL ? 'سند متوازن' : 'Balanced'}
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
                            * {isRTL ? 'يجب أن يكون السند متوازناً ليتم حفظه' : 'Voucher must be balanced before saving'}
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
                                className={`px-12 py-4 rounded-2xl font-black text-white flex items-center gap-3 transition-all shadow-2xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${isBalanced ? 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:shadow-emerald-500/40' : 'bg-slate-400'
                                    }`}
                            >
                                {saving ? (
                                    <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <Save size={22} strokeWidth={2.5} />
                                )}
                                {isRTL ? 'حفظ وإرسال السند' : 'Save & Submit Voucher'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
