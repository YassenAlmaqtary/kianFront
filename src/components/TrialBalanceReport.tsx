import React, { useState, useEffect } from 'react';
import {
    FileText, Search, Printer, Download, RefreshCw,
    Building2, Calendar, Filter, ChevronDown, ArrowRight, ArrowLeft
} from 'lucide-react';
import {
    generalLedgerApi, branchesApi,
    TrialBalanceDto, Branch
} from '../lib/api';

interface TrialBalanceReportProps {
    language: 'ar' | 'en';
}

const TrialBalanceReport: React.FC<TrialBalanceReportProps> = ({ language }) => {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<TrialBalanceDto[]>([]);

    // Filters
    const [fromDate, setFromDate] = useState(new Date().toISOString().split('T')[0]);
    const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
    const [hideZero, setHideZero] = useState(true);
    const [movementOnly, setMovementOnly] = useState(false);

    // Lookups
    const [branches, setBranches] = useState<Branch[]>([]);

    useEffect(() => {
        loadLookups();
    }, []);

    const loadLookups = async () => {
        try {
            const branchData = await branchesApi.getAll();
            setBranches(branchData);
        } catch (error) {
            console.error('Error loading lookups:', error);
        }
    };

    const handleSearch = async () => {
        setLoading(true);
        try {
            const result = await generalLedgerApi.getTrialBalance({
                fromDate,
                toDate,
                branchId: selectedBranch || undefined
            });
            setData(result);
        } catch (error) {
            console.error('Error fetching trial balance:', error);
            alert(language === 'ar' ? 'خطأ في جلب البيانات' : 'Error fetching data');
        } finally {
            setLoading(false);
        }
    };

    // Apply Client-side Filtering
    const filteredData = data.filter(row => {
        const hasMovement = (row.totalDebit || 0) !== 0 || (row.totalCredit || 0) !== 0;
        const isZero = (row.netBalance || 0) === 0 && !hasMovement;

        if (hideZero && isZero) return false;
        if (movementOnly && !hasMovement) return false;

        return true;
    });

    // Calculate Grand Totals
    const totals = filteredData.reduce((acc, curr) => ({
        opening: acc.opening + (curr.openingBalance || 0),
        debit: acc.debit + (curr.totalDebit || 0),
        credit: acc.credit + (curr.totalCredit || 0),
        balance: acc.balance + (curr.netBalance || 0)
    }), { opening: 0, debit: 0, credit: 0, balance: 0 });

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="max-w-7xl mx-auto space-y-6">

                {/* Header Card */}
                <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-white/20 relative group">
                    {/* Unique Gradient for Trial Balance (Purple/Pink theme to distinguish? Or keep same? Keeping same for consistency is usually better, but let's vary slightly to distinguish reports or stick to brand. Let's stick to the main Blue/Indigo brand unique to Kian but maybe a slight variation or exact match. I'll use a slight variation to Violet/Fuchsia for distinction if desired, but user said "same way", so exact aesthetic consistency is safer. I will use the same Indigo/Violet gradient.) */}
                    <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-700 opacity-100 transition-all duration-500" />

                    {/* Decorative Shapes */}
                    <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />

                    <div className="relative z-10 p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-white/15 backdrop-blur-xl rounded-2xl shadow-inner border border-white/20 ring-1 ring-white/10">
                                <FileText className="w-8 h-8 text-white animate-pulse" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
                                    {language === 'ar' ? 'ميزان المراجعة' : 'Trial Balance Report'}
                                </h1>
                                <p className="text-purple-100/90 font-medium flex items-center gap-2 text-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                    {language === 'ar'
                                        ? 'ملخص الأرصدة المدينة والدائنة لجميع الحسابات'
                                        : 'Summary of debit and credit balances for all accounts'}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 w-full md:w-auto">
                            <button className="flex-1 md:flex-none items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-xl text-white font-semibold transition-all duration-300">
                                <Printer className="w-5 h-5" />
                                <span>{language === 'ar' ? 'طباعة' : 'Print'}</span>
                            </button>
                            <button className="flex-1 md:flex-none items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-xl text-white font-semibold transition-all duration-300">
                                <Download className="w-5 h-5" />
                                <span>{language === 'ar' ? 'تصدير' : 'Export'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filters Section */}
                <div className="bg-white rounded-[2rem] shadow-lg border border-slate-100 p-6 md:p-8 transition-all duration-300 hover:shadow-xl">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                            <Filter className="w-5 h-5" />
                        </div>
                        <h2 className="text-lg font-bold text-gray-800">
                            {language === 'ar' ? 'خيارات التقرير' : 'Report Options'}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Branch */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-slate-400" />
                                {language === 'ar' ? 'الفرع' : 'Branch'}
                            </label>
                            <div className="relative group">
                                <select
                                    className="w-full appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all font-medium cursor-pointer"
                                    value={selectedBranch || ''}
                                    onChange={e => setSelectedBranch(Number(e.target.value) || null)}
                                >
                                    <option value="">{language === 'ar' ? 'كل الفروع' : 'All Branches'}</option>
                                    {branches.map(b => (
                                        <option key={b.branchId} value={b.branchId}>{b.branchName}</option>
                                    ))}
                                </select>
                                <ChevronDown className={`absolute ${language === 'ar' ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-purple-500 transition-colors`} />
                            </div>
                        </div>

                        {/* Date Range */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                {language === 'ar' ? 'من تاريخ' : 'From Date'}
                            </label>
                            <input
                                type="date"
                                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all font-medium"
                                value={fromDate}
                                onChange={e => setFromDate(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                {language === 'ar' ? 'إلى تاريخ' : 'To Date'}
                            </label>
                            <input
                                type="date"
                                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all font-medium"
                                value={toDate}
                                onChange={e => setToDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <label className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                            <input
                                type="checkbox"
                                checked={hideZero}
                                onChange={(e) => setHideZero(e.target.checked)}
                                className="w-5 h-5 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm font-bold text-slate-700">
                                {language === 'ar' ? 'إخفاء الحسابات الصفرية' : 'Hide Zero Balances'}
                            </span>
                        </label>
                        <label className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                            <input
                                type="checkbox"
                                checked={movementOnly}
                                onChange={(e) => setMovementOnly(e.target.checked)}
                                className="w-5 h-5 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm font-bold text-slate-700">
                                {language === 'ar' ? 'الحسابات ذات الحركة فقط' : 'Accounts with Movement Only'}
                            </span>
                        </label>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                        <button
                            onClick={handleSearch}
                            disabled={loading}
                            className={`
                                relative overflow-hidden group
                                flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-white shadow-lg shadow-purple-200 transition-all duration-300
                                ${loading ? 'bg-purple-400 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 hover:scale-[1.02] hover:shadow-purple-300'}
                            `}
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                            <span className="relative">{language === 'ar' ? 'عرض التقرير' : 'View Report'}</span>
                            {!loading && (language === 'ar' ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />)}
                        </button>
                    </div>
                </div>

                {/* Results Table */}
                <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead>
                                <tr className="bg-slate-50/80">
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'رقم الحساب' : 'Account Code'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed w-1/4">
                                        {language === 'ar' ? 'اسم الحساب' : 'Account Name'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'رصيد افتتاحي' : 'Opening Bal'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'حركة مدين' : 'Period Debit'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'حركة دائن' : 'Period Credit'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'الرصيد الختامي' : 'Ending Bal'}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-50">
                                {filteredData.length > 0 ? (
                                    filteredData.map((row) => (
                                        <tr key={row.accCode} className="group hover:bg-slate-50/80 transition-colors duration-200">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 text-purple-700 group-hover:bg-purple-100 transition-colors">
                                                    {row.accCode}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-700 leading-relaxed">
                                                {language === 'ar' ? row.accName : (row.accName2 || row.accName)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-500">
                                                {row.openingBalance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-600">
                                                {row.totalDebit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-600">
                                                {row.totalCredit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className={`
                                                    inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold font-mono border
                                                    ${row.netBalance >= 0
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                        : 'bg-rose-50 text-rose-700 border-rose-100'}
                                                `}>
                                                    {Math.abs(row.netBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    <span className="text-[10px] opacity-75">{row.netBalance >= 0 ? (language === 'ar' ? 'مدين' : 'DR') : (language === 'ar' ? 'دائن' : 'CR')}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="p-4 bg-slate-50 rounded-full mb-4">
                                                    <Search className="w-8 h-8 text-slate-300" />
                                                </div>
                                                <p className="text-slate-500 font-medium">
                                                    {language === 'ar' ? 'لا توجد بيانات متاحة' : 'No data available'}
                                                </p>
                                                <p className="text-slate-400 text-sm mt-1">
                                                    {language === 'ar' ? 'حاول تغيير معايير البحث' : 'Try changing the filters'}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            <tfoot className="bg-slate-50/50">
                                <tr>
                                    <td colSpan={2} className="px-6 py-6 text-center text-sm font-black text-slate-500 uppercase tracking-widest">
                                        {language === 'ar' ? 'الإجمالي النهائي' : 'Grand Total'}
                                    </td>
                                    <td className="px-6 py-6 text-sm font-black font-mono text-slate-500 border-t-2 border-slate-200">
                                        {totals.opening.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-6 text-sm font-black font-mono text-slate-800 border-t-2 border-slate-200">
                                        {totals.debit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-6 text-sm font-black font-mono text-slate-800 border-t-2 border-slate-200">
                                        {totals.credit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-6 border-t-2 border-slate-200">
                                        <div className={`
                                            inline-flex items-center gap-2 px-4 py-2 rounded-xl text-md font-black font-mono shadow-sm
                                            ${totals.balance >= 0
                                                ? 'bg-emerald-600 text-white shadow-emerald-200'
                                                : 'bg-rose-600 text-white shadow-rose-200'}
                                        `}>
                                            {Math.abs(totals.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            <span className="text-xs opacity-90">{totals.balance >= 0 ? (language === 'ar' ? 'مدين' : 'DR') : (language === 'ar' ? 'دائن' : 'CR')}</span>
                                        </div>
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrialBalanceReport;
