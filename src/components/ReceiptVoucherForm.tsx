import React, { useState, useEffect } from 'react';
import {
    Save, X, Plus, Trash2, AlertTriangle, Inbox, CheckCircle
} from 'lucide-react';
import {
    receiptVouchersApi, paymentTypesApi, currenciesApi, branchesApi, accountsApi, costCentersApi, taxSetupsApi,
    Currency, Account, CostCenter, Branch, TaxSetup, PaymentType
} from '../lib/api';
import { toast } from './Toast';

interface Props {
    voucherId: number | null;
    isViewMode?: boolean;
    onClose: () => void;
    onSave: () => void;
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
}

interface FormLine {
    creditAccountId: number;
    costCenterId?: number;
    description?: string;
    amount: number;
    amountLc: number;
    isTaxable: boolean;
    taxSetupId?: number;
    branchId?: number;
}

export const ReceiptVoucherForm: React.FC<Props> = ({
    voucherId,
    isViewMode = false,
    onClose,
    onSave,
    language = 'ar',
    isDarkMode = true
}) => {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isRTL = language === 'ar';

    // Dropdown Data
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [taxSetups, setTaxSetups] = useState<TaxSetup[]>([]);
    const [paymentTypes, setPaymentTypes] = useState<PaymentType[]>([]);

    // Form State
    const [formData, setFormData] = useState({
        voucherNumber: '',
        voucherDate: new Date().toISOString().split('T')[0],
        description: '',
        payerName: '',
        paymentTypeId: 0,
        debitAccountId: 0,
        branchId: undefined as number | undefined,
        currencyId: 1,
        exchangeRate: 1,
        totalAmount: 0,
        totalAmountLc: 0,
        reference: '',
        isApproved: false,
        lines: [
            { creditAccountId: 0, amount: 0, amountLc: 0, description: '', isTaxable: false }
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

    useEffect(() => {
        if (formData.currencyId && currencies.length > 0) {
            const selectedCurrency = currencies.find(c => c.id === formData.currencyId);
            if (selectedCurrency && selectedCurrency.valuesCurr) {
                setFormData(prev => ({ ...prev, exchangeRate: selectedCurrency.valuesCurr }));
            }
        }
    }, [formData.currencyId, currencies]);

    useEffect(() => {
        if (formData.paymentTypeId && paymentTypes.length > 0) {
            const selectedType = paymentTypes.find(t => t.paymentTypeId === formData.paymentTypeId);
            if (selectedType && selectedType.defaultAccountId) {
                setFormData(prev => ({ ...prev, debitAccountId: Number(selectedType.defaultAccountId) }));
            }
        }
    }, [formData.paymentTypeId, paymentTypes]);

    useEffect(() => {
        const total = formData.lines.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
        const totalLc = total * (formData.exchangeRate || 1);
        setFormData(prev => ({ ...prev, totalAmount: total, totalAmountLc: totalLc }));
    }, [formData.lines, formData.exchangeRate]);

    const generateVoucherNumber = async () => {
        try {
            const { nextNumber } = await receiptVouchersApi.getNextNumber();
            setFormData(prev => ({ ...prev, voucherNumber: nextNumber }));
        } catch (err) {
            console.error('Error generating voucher number:', err);
            setError(isRTL ? 'فشل توليد رقم السند' : 'Failed to generate voucher number');
        }
    };

    const loadLookups = async () => {
        try {
            setLoading(true);
            const [currenciesData, branchesData, accountsData, costCentersData, taxSetupsData, paymentTypesData] = await Promise.all([
                currenciesApi.getAll(),
                branchesApi.getAll(),
                accountsApi.getLeafAccounts(),
                costCentersApi.getAll(),
                taxSetupsApi.getAll(),
                paymentTypesApi.getAll()
            ]);
            setCurrencies(currenciesData);
            setBranches(branchesData);
            setAccounts(accountsData);
            setCostCenters(costCentersData);
            setTaxSetups(taxSetupsData);

            // التأكد من أن payment types مصفوفة
            if (Array.isArray(paymentTypesData)) {
                console.log('✅ ReceiptVoucherForm - Payment Types loaded successfully:', paymentTypesData.length, 'items');
                console.log('📋 Payment Types data:', paymentTypesData);
                setPaymentTypes(paymentTypesData);
                if (paymentTypesData.length === 0) {
                    console.warn('⚠️ ReceiptVoucherForm - Payment Types array is empty! Make sure you have added payment methods from Payment Methods Management.');
                    toast.loadError(isRTL ? 'لا توجد طرق دفع - يرجى إضافة طرق دفع من إدارة طرق الدفع' : 'No payment types - Please add payment methods from Payment Methods Management');
                }
            } else {
                console.error('❌ ReceiptVoucherForm - Payment Types API returned non-array data:', paymentTypesData);
                console.error('Type:', typeof paymentTypesData);
                setPaymentTypes([]);
            }
        } catch (err: any) {
            console.error('Error loading lookups:', err);
            const errorMsg = err?.message || (isRTL ? 'فشل تحميل البيانات المرجعية' : 'Failed to load reference data');
            setError(errorMsg);
            toast.loadError(isRTL ? 'فشل تحميل البيانات المرجعية' : 'Failed to load reference data');
        } finally {
            setLoading(false);
        }
    };

    const loadVoucher = async (id: number) => {
        setLoading(true);
        try {
            const v = await receiptVouchersApi.getById(id);
            setFormData({
                voucherNumber: v.voucherNumber || '',
                voucherDate: v.voucherDate?.split('T')[0] || '',
                description: v.description || '',
                payerName: v.payerName || '',
                paymentTypeId: v.paymentTypeId || 0,
                debitAccountId: v.debitAccountId || 0,
                branchId: v.branchId,
                currencyId: v.currencyId,
                exchangeRate: v.exchangeRate || 1,
                totalAmount: v.totalAmount,
                totalAmountLc: v.totalAmountLc,
                reference: v.reference || '',
                isApproved: v.isApproved || false,
                lines: v.lines.map(l => ({
                    creditAccountId: l.creditAccountId || 0,
                    amount: l.amount || 0,
                    amountLc: l.amountLc || 0,
                    description: l.description || '',
                    costCenterId: l.costCenterId,
                    branchId: l.branchId,
                    isTaxable: l.isTaxable || false,
                    taxSetupId: l.taxSetupId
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

        if (field === 'amount') {
            newLines[index].amountLc = (Number(value) || 0) * (formData.exchangeRate || 1);
        }

        setFormData(prev => ({ ...prev, lines: newLines }));
    };

    const handleTaxableChange = (index: number, isTaxable: boolean) => {
        const newLines = [...formData.lines];
        newLines[index] = { ...newLines[index], isTaxable };

        if (isTaxable) {
            const currentLine = newLines[index];
            const creditAccountId = Number(currentLine.creditAccountId);
            const amount = Number(currentLine.amount) || 0;
            const costCenterId = currentLine.costCenterId;
            const branchId = currentLine.branchId;
            const description = currentLine.description || '';

            if (creditAccountId === 0 || amount === 0) {
                alert(isRTL ? 'يجب اختيار الحساب وإدخال المبلغ قبل تفعيل الضريبة' : 'Please select account and enter amount before enabling tax');
                newLines[index].isTaxable = false;
                setFormData(prev => ({ ...prev, lines: newLines }));
                return;
            }

            const account = accounts.find(a => a.accId === creditAccountId);
            if (!account) {
                alert(isRTL ? 'الحساب غير موجود' : 'Account not found');
                newLines[index].isTaxable = false;
                setFormData(prev => ({ ...prev, lines: newLines }));
                return;
            }

            const taxType = account.taxType;
            if (!taxType) {
                alert(isRTL ? 'الحساب غير مرتبط بنوع ضريبة' : 'Account is not linked to any tax type');
                newLines[index].isTaxable = false;
                setFormData(prev => ({ ...prev, lines: newLines }));
                return;
            }

            const voucherDate = new Date(formData.voucherDate || new Date());
            const activeTax = taxSetups.find(t =>
                t.taxType === (taxType as 'Sales' | 'Purchases') &&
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

            const taxRate = activeTax.taxRate;
            const taxAmount = amount * (taxRate / 100);

            if (taxAmount > 0) {
                const taxLine: FormLine = {
                    creditAccountId: activeTax.accountId,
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
            lines: [...prev.lines, { creditAccountId: 0, amount: 0, amountLc: 0, description: '', isTaxable: false }]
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

    const handleApprove = async () => {
        if (!voucherId) return;
        if (!window.confirm(isRTL ? 'هل أنت متأكد من اعتماد هذا السند؟ سيتم ترحيل قيد محاسبي تلقائياً.' : 'Are you sure you want to approve this voucher? A journal entry will be generated automatically.')) return;

        setSaving(true);
        try {
            await receiptVouchersApi.approve(voucherId);
            onSave();
            onClose();
        } catch (err: any) {
            console.error('Error approving voucher:', err);
            setError(err.message || 'فشل اعتماد السند');
        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!formData.voucherNumber) {
            setError(isRTL ? 'رقم السند مطلوب' : 'Voucher number is required');
            return;
        }
        if (!formData.voucherDate) {
            setError(isRTL ? 'تاريخ السند مطلوب' : 'Voucher date is required');
            return;
        }
        if (!formData.payerName) {
            setError(isRTL ? 'اسم الدافع مطلوب' : 'Payer name is required');
            return;
        }
        if (!formData.debitAccountId || formData.debitAccountId === 0) {
            setError(isRTL ? 'الحساب المدين مطلوب' : 'Debit account is required');
            return;
        }
        if (!formData.paymentTypeId || formData.paymentTypeId === 0) {
            setError(isRTL ? 'نوع القبض مطلوب - يرجى اختيار طريقة الدفع' : 'Payment type is required - Please select a payment method');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                voucherNumber: formData.voucherNumber,
                voucherDate: formData.voucherDate,
                description: formData.description || '',
                payerName: formData.payerName,
                paymentTypeId: Number(formData.paymentTypeId),
                debitAccountId: Number(formData.debitAccountId),
                branchId: formData.branchId ? Number(formData.branchId) : undefined,
                currencyId: Number(formData.currencyId),
                exchangeRate: Number(formData.exchangeRate) || 1,
                totalAmount: Number(formData.totalAmount),
                totalAmountLc: Number(formData.totalAmountLc),
                reference: formData.reference || undefined,
                lines: formData.lines.map(l => ({
                    creditAccountId: Number(l.creditAccountId),
                    costCenterId: l.costCenterId ? Number(l.costCenterId) : undefined,
                    description: l.description || '',
                    amount: Number(l.amount),
                    amountLc: Number(l.amountLc),
                    isTaxable: Boolean(l.isTaxable),
                    taxSetupId: l.taxSetupId ? Number(l.taxSetupId) : undefined,
                    branchId: l.branchId ? Number(l.branchId) : undefined
                }))
            };

            if (voucherId) {
                await receiptVouchersApi.update(voucherId, payload);
                toast.updateSuccess(isRTL ? 'سند القبض' : 'Receipt Voucher');
            } else {
                await receiptVouchersApi.create(payload);
                toast.addSuccess(isRTL ? 'سند القبض' : 'Receipt Voucher');
            }
            setSuccess(true);
            setTimeout(() => {
                onSave();
                onClose();
            }, 1500);
        } catch (err: any) {
            console.error('Error saving voucher:', err);
            setError(err.message || 'فشل حفظ السند');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">جاري التحميل...</div>;

    if (success) {
        return (
            <div className={`fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[70] flex items-center justify-center p-4 ${isDarkMode ? 'dark' : ''}`}>
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 flex flex-col items-center gap-6 shadow-2xl animate-in zoom-in duration-300">
                    <div className="w-24 h-24 bg-blue-100 dark:bg-blue-500/20 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                        <CheckCircle size={64} strokeWidth={2.5} />
                    </div>
                    <div className="text-center">
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                            {isRTL ? 'تم الحفظ بنجاح' : 'Saved Successfully'}
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">
                            {isRTL ? 'تمت عملية حفظ سند القبض بنجاح التام' : 'Receipt voucher has been saved successfully'}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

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
                <div className="bg-gradient-to-r from-blue-600 via-indigo-700 to-violet-800 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400/20 rounded-full -ml-24 -mb-24 blur-2xl"></div>

                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-white/15 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 transform hover:scale-105 transition-transform duration-300">
                                <Inbox className="w-10 h-10 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-tight mb-1">
                                    {voucherId ? (isRTL ? 'تعديل سند قبض' : 'Edit Receipt Voucher') : (isRTL ? 'إضافة سند قبض جديد' : 'New Receipt Voucher')}
                                </h2>
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${formData.isApproved ? 'bg-blue-500/20 border-blue-500/40 text-blue-200' : 'bg-white/20 border-white/10 text-white'}`}>
                                        {formData.voucherNumber || (isRTL ? 'مسودة' : 'Draft')}
                                    </span>
                                    {formData.isApproved && (
                                        <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-500 text-white rounded-full text-[10px] font-black uppercase tracking-tighter">
                                            <CheckCircle className="w-3 h-3" />
                                            {isRTL ? 'معتمد ومرحل' : 'Approved & Posted'}
                                        </span>
                                    )}
                                    <p className="text-sm font-medium opacity-80">
                                        {isRTL ? 'سند قبض مالي - ترحيل المحاسبة' : 'Financial Receipt Voucher - Accounting Posting'}
                                    </p>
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
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                {isRTL ? 'تاريخ السند *' : 'Voucher Date *'}
                            </label>
                            <input
                                type="date"
                                value={formData.voucherDate}
                                onChange={e => handleHeaderChange('voucherDate', e.target.value)}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            />
                        </div>

                        {/* Payment Type */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                {isRTL ? 'نوع القبض *' : 'Receipt Type *'}
                            </label>
                            <select
                                value={formData.paymentTypeId}
                                onChange={e => handleHeaderChange('paymentTypeId', parseInt(e.target.value))}
                                disabled={isViewMode || loading}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="0">{loading ? (isRTL ? 'جاري التحميل...' : 'Loading...') : (isRTL ? 'اختر النوع...' : 'Select type...')}</option>
                                {!loading && paymentTypes.length === 0 ? (
                                    <option value="0" disabled style={{ color: 'red' }}>
                                        {isRTL ? '⚠️ لا توجد طرق دفع متاحة - يرجى إضافة طرق دفع من إدارة طرق الدفع' : '⚠️ No payment types available - Please add payment methods from Payment Methods Management'}
                                    </option>
                                ) : (
                                    paymentTypes.map(t => {
                                        if (!t || !t.paymentTypeId) {
                                            console.warn('Invalid payment type:', t);
                                            return null;
                                        }
                                        return (
                                            <option key={t.paymentTypeId} value={t.paymentTypeId}>
                                                {t.paymentTypeName || `Payment Type ${t.paymentTypeId}`}
                                            </option>
                                        );
                                    }).filter(Boolean)
                                )}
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
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="">{isRTL ? 'اختر العملة...' : 'Select currency...'}</option>
                                {currencies.map(c => (
                                    <option key={c.id} value={c.id}>{c.currencyName}</option>
                                ))}
                            </select>
                        </div>

                        {/* Exchange Rate */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-violet-500"></div>
                                {isRTL ? 'سعر الصرف' : 'Exchange Rate'}
                            </label>
                            <input
                                type="number"
                                step="0.0001"
                                value={formData.exchangeRate}
                                readOnly
                                disabled
                                className="w-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-600 dark:text-slate-400 font-bold cursor-not-allowed shadow-sm opacity-75"
                            />
                        </div>
                    </div>

                    {/* Second Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {/* Payer Name */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500"></div>
                                {isRTL ? 'اسم الدافع (منه) *' : 'Payer Name (From) *'}
                            </label>
                            <input
                                type="text"
                                value={formData.payerName}
                                onChange={e => handleHeaderChange('payerName', e.target.value)}
                                disabled={isViewMode}
                                placeholder={isRTL ? 'أدخل اسم الشخص/الجهة...' : 'Enter payer name...'}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            />
                        </div>

                        {/* Debit Account (صندوق/بنك) */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
                                {isRTL ? 'حساب القبض إلى (صندوق/بنك) *' : 'Debit Account (Cash/Bank) *'}
                            </label>
                            <select
                                value={formData.debitAccountId}
                                onChange={e => handleHeaderChange('debitAccountId', parseInt(e.target.value))}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
                            >
                                <option value="0">{isRTL ? 'اختر الحساب...' : 'Select account...'}</option>
                                {accounts.map(a => (
                                    <option key={a.accId} value={a.accId}>
                                        {a.accCode} - {a.accName}
                                    </option>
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
                                onChange={e => handleHeaderChange('branchId', e.target.value ? parseInt(e.target.value) : undefined)}
                                disabled={isViewMode}
                                className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-bold focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none disabled:opacity-60 shadow-sm"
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
                            {isRTL ? 'الوصف العام' : 'General Description'}
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={e => handleHeaderChange('description', e.target.value)}
                            disabled={isViewMode}
                            placeholder={isRTL ? 'أدخل الوصف...' : 'Enter description...'}
                            rows={2}
                            className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 text-slate-900 dark:text-white font-medium focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none disabled:opacity-60 shadow-sm resize-none"
                        />
                    </div>

                    {/* Lines Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                        <div className="grid grid-cols-[3rem_2.5fr_1fr_2fr_1.5fr_1.5fr_4rem_3.5rem] bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 p-4">
                            <div className="text-center">#</div>
                            <div>{isRTL ? 'الحساب الدائن *' : 'Credit Account *'}</div>
                            <div>{isRTL ? 'المبلغ *' : 'Amount *'}</div>
                            <div>{isRTL ? 'البيان' : 'Description'}</div>
                            <div>{isRTL ? 'الفرع' : 'Branch'}</div>
                            <div>{isRTL ? 'مركز التكلفة' : 'Cost Center'}</div>
                            <div className="text-center">{isRTL ? 'ضريبة' : 'Tax'}</div>
                            <div className="text-center">{isRTL ? 'حذف' : 'Del'}</div>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[35vh] overflow-y-auto custom-scrollbar">
                            {formData.lines.map((row, index) => (
                                <div key={index} className="grid grid-cols-[3rem_2.5fr_1fr_2fr_1.5fr_1.5fr_4rem_3.5rem] items-center p-3 hover:bg-blue-50/50 dark:hover:bg-blue-500/5 transition-colors">
                                    <div className="text-center font-black text-slate-400 text-xs">{index + 1}</div>

                                    <div className="px-2">
                                        <select
                                            value={row.creditAccountId}
                                            onChange={e => handleDetailChange(index, 'creditAccountId', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none disabled:opacity-50"
                                        >
                                            <option value="0">{isRTL ? 'اختر الحساب...' : 'Account...'}</option>
                                            {accounts.map(a => (
                                                <option key={a.accId} value={a.accId}>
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
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-black text-blue-600 dark:text-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none font-mono disabled:opacity-50 text-right"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <input
                                            type="text"
                                            value={row.description || ''}
                                            onChange={e => handleDetailChange(index, 'description', e.target.value)}
                                            disabled={isViewMode}
                                            placeholder={isRTL ? 'شرح...' : 'Description...'}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none disabled:opacity-50"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <select
                                            value={row.branchId || ''}
                                            onChange={e => handleDetailChange(index, 'branchId', e.target.value ? parseInt(e.target.value) : undefined)}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none disabled:opacity-50"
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
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none disabled:opacity-50"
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
                                            className="w-5 h-5 rounded border-2 border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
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
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'إجمالي المقبوض' : 'Total Received'}</p>
                                    <p className="text-2xl font-black text-blue-400 font-mono">{formData.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className="w-px h-10 bg-slate-800"></div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'بالعملة المحلية' : 'In Local Currency'}</p>
                                    <p className="text-2xl font-black text-indigo-400 font-mono">{formData.totalAmountLc.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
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
                <div className="p-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center z-10">
                    <div className="hidden md:block">
                        <p className="text-xs font-bold text-slate-400 italic">
                            * {isRTL ? 'يُرجى التأكد من صحة الحسابات والمبالغ قبل الاعتماد النهائي' : 'Please verify accounts and amounts before final approval'}
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={onClose}
                            disabled={saving}
                            className="px-10 py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-black hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
                        >
                            {isRTL ? 'إغلاق' : 'Close'}
                        </button>

                        {voucherId && !formData.isApproved && (
                            <button
                                onClick={handleApprove}
                                disabled={saving}
                                className="px-10 py-4 rounded-2xl border-2 border-blue-500/50 text-blue-600 dark:text-blue-400 font-black hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-all flex items-center gap-3 disabled:opacity-50"
                            >
                                <CheckCircle size={20} />
                                {isRTL ? 'اعتماد وترحيل' : 'Approve & Post'}
                            </button>
                        )}

                        {!formData.isApproved && (
                            <button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="px-12 py-4 rounded-2xl font-black text-white flex items-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-700 hover:shadow-blue-500/40 transition-all shadow-2xl active:scale-95 disabled:opacity-50"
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
