import React, { useState, useEffect } from 'react';
import {
    Save, X, Plus, Trash2, Calculator, ArrowRightLeft, CheckCircle, AlertTriangle
} from 'lucide-react';
import {
    journalEntriesApi, journalTypesApi, branchesApi, accountingPeriodsApi, accountsApi, costCentersApi,
    referenceTypesApi, // Import Reference Types API
    JournalEntryHeader, JournalEntryDetail, CreateJournalEntryData,
    JournalType, Account, CostCenter, AccountingPeriod, Branch, ReferenceType
} from '../lib/api';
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

    // Form State
    const [formData, setFormData] = useState<Partial<CreateJournalEntryData>>({
        entryDate: new Date().toISOString().split('T')[0],
        userId: user?.id || '', // Initialize with current user ID
        details: [
            { accCode: 0, debit: 0, credit: 0, description: '' },
            { accCode: 0, debit: 0, credit: 0, description: '' }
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
        newDetails[index] = { ...newDetails[index], [field]: value };

        // Auto-clear the opposite field if value > 0 (UX enhancement)
        // Only do this if the value is a valid number > 0
        const numValue = parseFloat(value);
        if (!isNaN(numValue) && numValue > 0) {
            if (field === 'debit') newDetails[index].credit = 0;
            if (field === 'credit') newDetails[index].debit = 0;
        }

        setFormData(prev => ({ ...prev, details: newDetails }));
    };

    const addRow = () => {
        setFormData(prev => ({
            ...prev,
            details: [...(prev.details || []), { accCode: 0, debit: 0, credit: 0, description: '' }]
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
        if (!formData.entryId && !entryId) {
            setError('يرجى إدخال رقم القيد');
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
            } else {
                await journalEntriesApi.create(payload);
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
                                    <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold border border-white/10">
                                        {entryId ? `#${entryId}` : (isRTL ? 'مسودة' : 'Draft')}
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
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden active:shadow-indigo-500/5 transition-all">
                        <div className={`grid grid-cols-[3rem_2fr_1fr_1fr_2fr_1.5fr_1.5fr_3.5rem] bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 p-4 sticky top-0 z-20 backdrop-blur-md`}>
                            <div className="text-center">#</div>
                            <div>{isRTL ? 'الحساب' : 'Account'}</div>
                            <div>{isRTL ? 'مدين' : 'Debit'}</div>
                            <div>{isRTL ? 'دائن' : 'Credit'}</div>
                            <div>{isRTL ? 'البيان' : 'Narration'}</div>
                            <div>{isRTL ? 'الفرع' : 'Branch'}</div>
                            <div>{isRTL ? 'مركز التكلفة' : 'Cost Center'}</div>
                            <div className="text-center">{isRTL ? 'حذف' : 'Del'}</div>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[40vh] overflow-y-auto custom-scrollbar">
                            {formData.details?.map((row, index) => (
                                <div key={index} className="grid grid-cols-[3rem_2fr_1fr_1fr_2fr_1.5fr_1.5fr_3.5rem] items-center p-3 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/5 transition-colors group">
                                    <div className="text-center font-black text-slate-400 text-xs">{index + 1}</div>

                                    <div className="px-2">
                                        <select
                                            value={row.accCode || ''}
                                            onChange={e => handleDetailChange(index, 'accCode', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all disabled:opacity-50"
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
                                            value={row.description || ''}
                                            onChange={e => handleDetailChange(index, 'description', e.target.value)}
                                            disabled={isViewMode}
                                            placeholder={isRTL ? 'شرح السطر...' : 'Description...'}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none disabled:opacity-50"
                                        />
                                    </div>

                                    <div className="px-2">
                                        <select
                                            value={row.branchId || ''}
                                            onChange={e => handleDetailChange(index, 'branchId', parseInt(e.target.value))}
                                            disabled={isViewMode}
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all disabled:opacity-50"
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
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all disabled:opacity-50"
                                        >
                                            <option value="">{isRTL ? 'مركز تكلفة...' : 'Cost Center...'}</option>
                                            {costCenters.map(cc => (
                                                <option key={cc.costCenterId} value={cc.costCenterId}>{cc.costCenterName}</option>
                                            ))}
                                        </select>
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
