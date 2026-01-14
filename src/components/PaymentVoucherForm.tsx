import React, { useState, useEffect } from 'react';
import {
    Save, X, Plus, Trash2, AlertTriangle, DollarSign, CheckCircle
} from 'lucide-react';
import {
    paymentVouchersApi, currenciesApi, branchesApi, accountsApi, costCentersApi, taxSetupsApi,
    CreatePaymentVoucherData,
    Currency, Account, CostCenter, Branch, TaxSetup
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

interface FormLine {
    debitAccountId: number;
    costCenterId?: number;
    description?: string;
    amount: number;
    amountLc: number;
    isTaxable: boolean;
    taxSetupId?: number;
    branchId?: number;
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
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [taxSetups, setTaxSetups] = useState<TaxSetup[]>([]);

    // Form State
    const [formData, setFormData] = useState({
        voucherNumber: '',
        voucherDate: new Date().toISOString().split('T')[0],
        description: '',
        beneficiaryName: '',
        paymentTypeId: 0, // 0=Cash, 1=Bank, 2=Check
        creditAccountId: 0,
        branchId: undefined as number | undefined,
        currencyId: 1,
        exchangeRate: 1,
        totalAmount: 0,
        totalAmountLc: 0,
        reference: '',
        lines: [
            { debitAccountId: 0, amount: 0, amountLc: 0, description: '', isTaxable: false },
            { debitAccountId: 0, amount: 0, amountLc: 0, description: '', isTaxable: false }
        ] as FormLine[]
    });

    useEffect(() => {
        loadLookups();
        if (voucherId) {
            loadVoucher(voucherId);
        } else {
            generateVoucherNumber();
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

    // Auto-calculate total
    useEffect(() => {
        const total = formData.lines.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
        const totalLc = total * (formData.exchangeRate || 1);
        setFormData(prev => ({ ...prev, totalAmount: total, totalAmountLc: totalLc }));
    }, [formData.lines, formData.exchangeRate]);

    const generateVoucherNumber = async () => {
        try {
            const allVouchers = await paymentVouchersApi.getAll();

            if (!allVouchers || allVouchers.length === 0) {
                setFormData(prev => ({ ...prev, voucherNumber: 'PV-00001' }));
                return;
            }

            // Extract all numeric parts from voucher numbers
            const numbers = allVouchers
                .map(v => {
                    if (!v.voucherNumber) return 0;
                    const match = v.voucherNumber.match(/PV-(\d+)/);
                    return match ? parseInt(match[1], 10) : 0;
                })
                .filter(num => !isNaN(num) && num > 0);

            // Get the maximum number, or 0 if no valid numbers found
            const maxNumber = numbers.length > 0 ? Math.max(...numbers) : 0;
            const nextNumber = maxNumber + 1;

            setFormData(prev => ({
                ...prev,
                voucherNumber: `PV-${String(nextNumber).padStart(5, '0')}`
            }));
        } catch (err) {
            console.error('Error generating voucher number:', err);
            // Fallback: generate a random number to avoid duplicates
            const randomNum = Math.floor(Math.random() * 90000) + 10000;
            setFormData(prev => ({ ...prev, voucherNumber: `PV-${randomNum}` }));
        }
    };

    const loadLookups = async () => {
        try {
            const [currenciesData, branchesData, accountsData, costCentersData, taxSetupsData] = await Promise.all([
                currenciesApi.getAll(),
                branchesApi.getAll(),
                accountsApi.getLeafAccounts(),
                costCentersApi.getAll(),
                taxSetupsApi.getAll()
            ]);
            setCurrencies(currenciesData);
            setBranches(branchesData);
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
            // Note: Need to map from backend structure to form structure
            setFormData({
                voucherNumber: voucher.voucherNumber || '',
                voucherDate: voucher.voucherDate?.split('T')[0] || '',
                description: voucher.description || '',
                beneficiaryName: '',
                paymentTypeId: voucher.voucherType || 0,
                creditAccountId: 0,
                branchId: voucher.branchId,
                currencyId: voucher.currencyId,
                exchangeRate: voucher.exchangeRate,
                totalAmount: voucher.totalAmount,
                totalAmountLc: voucher.totalAmount * voucher.exchangeRate,
                reference: '',
                lines: voucher.lines.map(l => ({
                    debitAccountId: l.accCode || 0,
                    amount: l.debit || 0,
                    amountLc: (l.debit || 0) * voucher.exchangeRate,
                    description: l.narration || '',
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

    const handleHeaderChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleDetailChange = (index: number, field: string, value: any) => {
        const newLines = [...formData.lines];
        newLines[index] = { ...newLines[index], [field]: value };

        // Auto-calc amountLc when amount changes
        if (field === 'amount') {
            newLines[index].amountLc = Number(value) * (formData.exchangeRate || 1);
        }

        setFormData(prev => ({ ...prev, lines: newLines }));
    };

    const handleTaxableChange = (index: number, isTaxable: boolean) => {
        const newLines = [...formData.lines];
        newLines[index] = { ...newLines[index], isTaxable };

        if (isTaxable) {
            const currentLine = newLines[index];
            const debitAccountId = Number(currentLine.debitAccountId);
            const amount = Number(currentLine.amount) || 0;
            const costCenterId = currentLine.costCenterId;
            const branchId = currentLine.branchId;
            const description = currentLine.description || '';

            if (debitAccountId === 0 || amount === 0) {
                alert(isRTL ? 'يجب اختيار الحساب وإدخال المبلغ قبل تفعيل الضريبة' : 'Please select account and enter amount before enabling tax');
                newLines[index].isTaxable = false;
                setFormData(prev => ({ ...prev, lines: newLines }));
                return;
            }

            // Find account details
            const account = accounts.find(a => a.accCode === debitAccountId);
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

            // Find active tax setup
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

            // Calculate tax
            const taxRate = activeTax.taxRate;
            const taxAmount = amount * (taxRate / 100);

            if (taxAmount > 0) {
                const taxLine: FormLine = {
                    debitAccountId: activeTax.accountId,
                    amount: taxAmount,
                    amountLc: taxAmount * (formData.exchangeRate || 1),
                    description: `${isRTL ? 'ضريبة على' : 'Tax on'} ${description}`,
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
            lines: [...prev.lines, { debitAccountId: 0, amount: 0, amountLc: 0, description: '', isTaxable: false }]
        }));
    };

    const removeRow = (index: number) => {
        if (formData.lines.length <= 1) {
            alert('يجب أن يحتوي السند على سطر واحد على الأقل');
            return;
        }
        const newLines = [...formData.lines];
        newLines.splice(index, 1);
        setFormData(prev => ({ ...prev, lines: newLines }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Validation
        if (!formData.voucherNumber) {
            setError('رقم السند مطلوب');
            return;
        }
        if (!formData.voucherDate) {
            setError('تاريخ السند مطلوب');
            return;
        }
        if (!formData.beneficiaryName) {
            setError('اسم المستفيد مطلوب');
            return;
        }
        if (!formData.creditAccountId || formData.creditAccountId === 0) {
            setError('الحساب الدائن (حساب الصندوق/البنك) مطلوب');
            return;
        }
        if (!formData.currencyId) {
            setError('العملة مطلوبة');
            return;
        }
        if (formData.lines.length === 0) {
            setError('يجب إضافة سطر واحد على الأقل');
            return;
        }

        for (let i = 0; i < formData.lines.length; i++) {
            const l = formData.lines[i];
            if (!l.debitAccountId || l.debitAccountId === 0) {
                setError(`السطر رقم ${i + 1}: يجب اختيار الحساب المدين`);
                return;
            }
            if (!l.amount || l.amount === 0) {
                setError(`السطر رقم ${i + 1}: يجب إدخال المبلغ`);
                return;
            }

            // Branch validation
            const account = accounts.find(a => a.accCode === Number(l.debitAccountId));
            if (account?.isBranchRequired && !l.branchId) {
                setError(`السطر رقم ${i + 1}: الفرع مطلوب بشكل إلزامي لهذا الحساب (${account.accName})`);
                return;
            }
        }

        setSaving(true);
        try {
            const payload: CreatePaymentVoucherData = {
                voucherNumber: formData.voucherNumber,
                voucherDate: formData.voucherDate,
                description: formData.description || '',
                beneficiaryName: formData.beneficiaryName,
                paymentTypeId: Number(formData.paymentTypeId),
                creditAccountId: Number(formData.creditAccountId),
                branchId: formData.branchId ? Number(formData.branchId) : undefined,
                currencyId: Number(formData.currencyId),
                exchangeRate: Number(formData.exchangeRate) || 1,
                totalAmount: Number(formData.totalAmount),
                totalAmountLc: Number(formData.totalAmountLc),
                reference: formData.reference || undefined,
                lines: formData.lines.map(l => ({
                    debitAccountId: Number(l.debitAccountId),
                    costCenterId: l.costCenterId ? Number(l.costCenterId) : undefined,
                    description: l.description || '',
                    amount: Number(l.amount),
                    amountLc: Number(l.amountLc),
                    isTaxable: Boolean(l.isTaxable),
                    taxSetupId: l.taxSetupId ? Number(l.taxSetupId) : undefined,
                    branchId: l.branchId ? Number(l.branchId) : undefined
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
            const errorMsg = err.response?.data?.message || err.message || 'فشل حفظ السند';
            setError(errorMsg);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">جاري التحميل...</div>;

    const paymentTypeOptions = [
        { value: 0, label: isRTL ? 'نقدي' : 'Cash', icon: DollarSign },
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
                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-400/20 rounded-full -ml-24 -mb-24 blur-2xl"></div>

                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-white/15 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20">
                                <DollarSign className="w-10 h-10 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-tight mb-1">
                                    {voucherId ? (isRTL ? 'تعديل سند صرف' : 'Edit Payment Voucher') : (isRTL ? 'إضافة سند صرف جديد' : 'New Payment Voucher')}
                                </h2>
                                <div className="flex items-center gap-3">
                                    <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold border border-white/10">
                                        {formData.voucherNumber || (isRTL ? 'مسودة' : 'Draft')}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-2xl transition-all duration-300 group">
                            <X className="w-8 h-8 text-white/80 group-hover:text-white group-hover:rotate-90 transition-all" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50 dark:bg-slate-950/20">
                    {error && (
                        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-600 dark:text-rose-400 font-bold">
                            <AlertTriangle className="flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* Header Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {/* Voucher Date */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                {isRTL ? 'تاريخ السند *' : 'Voucher Date *'}
                            </label>
                            <input
                                type="date"
                                value={formData.voucherDate}
                                onChange={e => handleHeaderChange('voucherDate', e.target.value)}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            />
                        </div>

                        {/* Payment Type */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-teal-500"></div>
                                {isRTL ? 'نوع الدفع *' : 'Payment Type *'}
                            </label>
                            <select
                                value={formData.paymentTypeId}
                                onChange={e => handleHeaderChange('paymentTypeId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                {paymentTypeOptions.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Currency */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                {isRTL ? 'العملة *' : 'Currency *'}
                            </label>
                            <select
                                value={formData.currencyId}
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
                                value={formData.exchangeRate}
                                readOnly
                                disabled
                                className="w-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-600 dark:text-slate-400 font-bold cursor-not-allowed shadow-sm opacity-75"
                                title={isRTL ? 'سعر الصرف يُملأ تلقائياً من العملة' : 'Auto-filled from currency'}
                            />
                        </div>
                    </div>

                    {/* Second Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {/* Beneficiary Name */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-violet-500"></div>
                                {isRTL ? 'اسم المستفيد *' : 'Beneficiary Name *'}
                            </label>
                            <input
                                type="text"
                                value={formData.beneficiaryName}
                                onChange={e => handleHeaderChange('beneficiaryName', e.target.value)}
                                disabled={isViewMode}
                                placeholder={isRTL ? 'أدخل اسم المستفيد...' : 'Enter beneficiary name...'}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            />
                        </div>

                        {/* Credit Account (صندوق/بنك) */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
                                {isRTL ? 'حساب الصرف من (صندوق/بنك) *' : 'Credit Account (Cash/Bank) *'}
                            </label>
                            <select
                                value={formData.creditAccountId}
                                onChange={e => handleHeaderChange('creditAccountId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="0">{isRTL ? 'اختر الحساب...' : 'Select account...'}</option>
                                {accounts.map(a => (
                                    <option key={a.accId} value={a.accCode}>
                                        {a.accCode} - {a.accName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Branch */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500"></div>
                                {isRTL ? 'الفرع' : 'Branch'}
                            </label>
                            <select
                                value={formData.branchId || ''}
                                onChange={e => handleHeaderChange('branchId', e.target.value ? parseInt(e.target.value) : undefined)}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="">{isRTL ? 'اختر الفرع...' : 'Select branch...'}</option>
                                {branches.map(b => (
                                    <option key={b.branchId} value={b.branchId}>{b.branchName}</option>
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
                            value={formData.description}
                            onChange={e => handleHeaderChange('description', e.target.value)}
                            disabled={isViewMode}
                            placeholder={isRTL ? 'أدخل الوصف...' : 'Enter description...'}
                            rows={2}
                            className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-medium focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none disabled:opacity-60 shadow-sm resize-none"
                        />
                    </div>

                    {/* Lines Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                        <div className="grid grid-cols-[3rem_2.5fr_1fr_2fr_1.5fr_1.5fr_4rem_3.5rem] bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 p-4">
                            <div className="text-center">#</div>
                            <div>{isRTL ? 'الحساب المدين *' : 'Debit Account *'}</div>
                            <div>{isRTL ? 'المبلغ *' : 'Amount *'}</div>
                            <div>{isRTL ? 'البيان' : 'Description'}</div>
                            <div>{isRTL ? 'الفرع' : 'Branch'}</div>
                            <div>{isRTL ? 'مركز التكلفة' : 'Cost Center'}</div>
                            <div className="text-center">{isRTL ? 'خاضع للضريبة' : 'Taxable'}</div>
                            <div className="text-center">{isRTL ? 'حذف' : 'Del'}</div>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[35vh] overflow-y-auto custom-scrollbar">
                            {formData.lines.map((row, index) => (
                                <div key={index} className="grid grid-cols-[3rem_2.5fr_1fr_2fr_1.5fr_1.5fr_4rem_3.5rem] items-center p-3 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/5 transition-colors">
                                    <div className="text-center font-black text-slate-400 text-xs">{index + 1}</div>

                                    <div className="px-2">
                                        <select
                                            value={row.debitAccountId}
                                            onChange={e => handleDetailChange(index, 'debitAccountId', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none disabled:opacity-50"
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
                                            value={row.amount}
                                            onChange={e => handleDetailChange(index, 'amount', parseFloat(e.target.value) || 0)}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-black text-emerald-600 dark:text-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none font-mono disabled:opacity-50 text-right"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="text"
                                            value={row.description || ''}
                                            onChange={e => handleDetailChange(index, 'description', e.target.value)}
                                            disabled={isViewMode}
                                            placeholder={isRTL ? 'شرح...' : 'Description...'}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none disabled:opacity-50"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <select
                                            value={row.branchId || ''}
                                            onChange={e => handleDetailChange(index, 'branchId', e.target.value ? parseInt(e.target.value) : undefined)}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none disabled:opacity-50"
                                        >
                                            <option value="">{isRTL ? 'فرع...' : 'Branch...'}</option>
                                            {branches.map(b => (
                                                <option key={b.branchId} value={b.branchId}>{b.branchName}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="px-2">
                                        <select
                                            value={row.costCenterId || ''}
                                            onChange={e => handleDetailChange(index, 'costCenterId', e.target.value ? parseInt(e.target.value) : undefined)}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none disabled:opacity-50"
                                        >
                                            <option value="">{isRTL ? 'مركز...' : 'Cost Center...'}</option>
                                            {costCenters.map(cc => (
                                                <option key={cc.costCenterId} value={cc.costCenterId}>{cc.costCenterName}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="px-2 flex justify-center">
                                        <input
                                            type="checkbox"
                                            checked={row.isTaxable}
                                            onChange={e => handleTaxableChange(index, e.target.checked)}
                                            disabled={isViewMode}
                                            className="w-5 h-5 rounded border-2 border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-2 focus:ring-emerald-500 cursor-pointer disabled:opacity-50"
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

                        {/* Footer */}
                        <div className="p-6 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-6 border-t border-slate-800">
                            <div className="flex items-center gap-10">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'إجمالي المبلغ' : 'Total Amount'}</p>
                                    <p className="text-2xl font-black text-emerald-400 font-mono">{formData.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className="w-px h-10 bg-slate-800"></div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'بالعملة المحلية' : 'In Local Currency'}</p>
                                    <p className="text-2xl font-black text-teal-400 font-mono">{formData.totalAmountLc.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                            </div>

                            {!isViewMode && (
                                <button
                                    onClick={addRow}
                                    className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black flex items-center gap-3 transition-all active:scale-95 border border-white/10 group"
                                >
                                    <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                                    {isRTL ? 'إضافة سطر' : 'Add Line'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
                    <div className="hidden md:block">
                        <p className="text-xs font-bold text-slate-400 italic">
                            * {isRTL ? 'الحقول المطلوبة' : 'Required fields'}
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
                                disabled={saving}
                                className="px-12 py-4 rounded-2xl font-black text-white flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-700 hover:shadow-emerald-500/40 transition-all shadow-2xl active:scale-95 disabled:opacity-50"
                            >
                                {saving ? (
                                    <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <Save size={22} strokeWidth={2.5} />
                                )}
                                {isRTL ? 'حفظ السند' : 'Save Voucher'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
