import React, { useState, useEffect } from 'react';
import {
    FileText, Search, Printer, Download, RefreshCw,
    Building2, Calendar, Wallet, Filter, ChevronDown, ArrowRight, ArrowLeft
} from 'lucide-react';
import {
    generalLedgerApi, lookupsApi, branchesApi, costCentersApi,
    GeneralLedger, Branch, CostCenter, AccountLookupDto
} from '../lib/api';

interface GeneralLedgerReportProps {
    language: 'ar' | 'en';
}

const GeneralLedgerReport: React.FC<GeneralLedgerReportProps> = ({ language }) => {
    const [loading, setLoading] = useState(false);

    // Filters
    const [fromDate, setFromDate] = useState(new Date().toISOString().split('T')[0]);
    const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedAccount, setSelectedAccount] = useState<number | null>(null);
    const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
    const [selectedCostCenter, setSelectedCostCenter] = useState<number | null>(null);

    // Report Data
    const [openingBalance, setOpeningBalance] = useState(0);
    const [reportData, setReportData] = useState<GeneralLedger[]>([]);

    // Lookups
    const [accounts, setAccounts] = useState<AccountLookupDto[]>([]);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);

    useEffect(() => {
        loadLookups();
    }, []);

    const loadLookups = async () => {
        try {
            const [accData, branchData, ccData] = await Promise.all([
                lookupsApi.getAccounts(),
                branchesApi.getAll(),
                costCentersApi.getAll()
            ]);
            // Filter only leaf accounts if possible
            setAccounts(accData);
            setBranches(branchData);
            setCostCenters(ccData);
        } catch (error) {
            console.error('Error loading lookups:', error);
        }
    };

    const handleSearch = async () => {
        if (!selectedAccount) {
            alert(language === 'ar' ? 'الرجاء اختيار حساب' : 'Please select an account');
            return;
        }

        setLoading(true);
        try {
            const result = await generalLedgerApi.getLedger({
                accId: selectedAccount,
                fromDate,
                toDate,
                branchId: selectedBranch || undefined,
                costCenterId: selectedCostCenter || undefined
            });
            setOpeningBalance(result.openingBalance);
            setReportData(result.transactions);
        } catch (error) {
            console.error('Error fetching ledger:', error);
            alert(language === 'ar' ? 'خطأ في جلب البيانات' : 'Error fetching data');
        } finally {
            setLoading(false);
        }
    };

    // Calculate Running Balance starting from Opening Balance
    let currentRunningBalance = openingBalance;
    const processedData = reportData.map(row => {
        currentRunningBalance += (row.debit || 0) - (row.credit || 0);
        return { ...row, runningBalance: currentRunningBalance };
    });

    const periodTotals = processedData.reduce((acc, curr) => ({
        debit: acc.debit + (curr.debit || 0),
        credit: acc.credit + (curr.credit || 0)
    }), { debit: 0, credit: 0 });

    const netPeriodBalance = periodTotals.debit - periodTotals.credit;
    const finalBalance = openingBalance + netPeriodBalance;

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="max-w-7xl mx-auto space-y-6">

                {/* Header Card */}
                <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-white/20 relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 opacity-100 transition-all duration-500" />

                    <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />

                    <div className="relative z-10 p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-white/15 backdrop-blur-xl rounded-2xl shadow-inner border border-white/20 ring-1 ring-white/10">
                                <FileText className="w-8 h-8 text-white animate-pulse" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
                                    {language === 'ar' ? 'دفتر الأستاذ العام' : 'General Ledger Report'}
                                </h1>
                                <p className="text-blue-100/90 font-medium flex items-center gap-2 text-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    {language === 'ar'
                                        ? 'استعراض تفصيلي لحركة الحسابات والأرصدة'
                                        : 'Detailed review of account transactions and balances'}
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
                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                            <Filter className="w-5 h-5" />
                        </div>
                        <h2 className="text-lg font-bold text-gray-800">
                            {language === 'ar' ? 'خيارات التقرير' : 'Report Options'}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="col-span-1 lg:col-span-2 space-y-2">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Wallet className="w-4 h-4 text-slate-400" />
                                {language === 'ar' ? 'الحساب' : 'Account'}
                            </label>
                            <div className="relative group">
                                <select
                                    className="w-full appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-3.5 pr-10 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium cursor-pointer"
                                    value={selectedAccount || ''}
                                    onChange={(e) => setSelectedAccount(Number(e.target.value))}
                                >
                                    <option value="">{language === 'ar' ? '- اختر حساب -' : '- Select Account -'}</option>
                                    {accounts.map(acc => (
                                        <option key={acc.accId} value={acc.accId}>
                                            {acc.accCode} - {language === 'ar' ? acc.nameAr : acc.nameEn}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className={`absolute ${language === 'ar' ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-indigo-500 transition-colors`} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                {language === 'ar' ? 'من تاريخ' : 'From Date'}
                            </label>
                            <input
                                type="date"
                                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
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
                                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
                                value={toDate}
                                onChange={e => setToDate(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-slate-400" />
                                {language === 'ar' ? 'الفرع' : 'Branch'}
                            </label>
                            <div className="relative group">
                                <select
                                    className="w-full appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium cursor-pointer"
                                    value={selectedBranch || ''}
                                    onChange={e => setSelectedBranch(Number(e.target.value) || null)}
                                >
                                    <option value="">{language === 'ar' ? 'كل الفروع' : 'All Branches'}</option>
                                    {branches.map(b => (
                                        <option key={b.branchId} value={b.branchId}>{b.branchName}</option>
                                    ))}
                                </select>
                                <ChevronDown className={`absolute ${language === 'ar' ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-indigo-500 transition-colors`} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-slate-400" />
                                {language === 'ar' ? 'مركز التكلفة' : 'Cost Center'}
                            </label>
                            <div className="relative group">
                                <select
                                    className="w-full appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium cursor-pointer"
                                    value={selectedCostCenter || ''}
                                    onChange={e => setSelectedCostCenter(Number(e.target.value) || null)}
                                >
                                    <option value="">{language === 'ar' ? 'كل المراكز' : 'All Centers'}</option>
                                    {costCenters.map(c => (
                                        <option key={c.costCenterId} value={c.costCenterId}>{c.costCenterName}</option>
                                    ))}
                                </select>
                                <ChevronDown className={`absolute ${language === 'ar' ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-indigo-500 transition-colors`} />
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                        <button
                            onClick={handleSearch}
                            disabled={loading}
                            className={`
                                relative overflow-hidden group
                                flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-white shadow-lg shadow-indigo-200 transition-all duration-300
                                ${loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.02] hover:shadow-indigo-300'}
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
                                        {language === 'ar' ? 'تاريخ' : 'Date'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'رقم القيد' : 'Entry #'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed w-1/3">
                                        {language === 'ar' ? 'البيان' : 'Description'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'مدين' : 'Debit'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'دائن' : 'Credit'}
                                    </th>
                                    <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                        {language === 'ar' ? 'الرصيد' : 'Balance'}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-50">
                                {/* Opening Balance Row */}
                                {reportData.length > 0 && (
                                    <tr className="bg-amber-50/30 font-bold border-b border-amber-100/50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {new Date(fromDate).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-400">-</td>
                                        <td className="px-6 py-4 text-sm text-amber-800">
                                            {language === 'ar' ? 'رصيد أول المدة' : 'Opening Balance'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-600">-</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-600">-</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className={`
                                                inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold font-mono border
                                                ${openingBalance >= 0
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                    : 'bg-rose-50 text-rose-700 border-rose-100'}
                                            `}>
                                                {Math.abs(openingBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                <span className="text-[10px] opacity-75">{openingBalance >= 0 ? (language === 'ar' ? 'مدين' : 'DR') : (language === 'ar' ? 'دائن' : 'CR')}</span>
                                            </div>
                                        </td>
                                    </tr>
                                )}

                                {processedData.length > 0 ? (
                                    processedData.map((row) => (
                                        <tr key={row.ledgerID} className="group hover:bg-slate-50/80 transition-colors duration-200">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-600">
                                                {new Date(row.transactionDate).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 group-hover:bg-indigo-100 transition-colors">
                                                    #{row.entryID}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-700 leading-relaxed">
                                                {row.description}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-600">
                                                {row.debit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-600">
                                                {row.credit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className={`
                                                    inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold font-mono border
                                                    ${row.runningBalance >= 0
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                        : 'bg-rose-50 text-rose-700 border-rose-100'}
                                                `}>
                                                    {Math.abs(row.runningBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    <span className="text-[10px] opacity-75">{row.runningBalance >= 0 ? (language === 'ar' ? 'مدين' : 'DR') : (language === 'ar' ? 'دائن' : 'CR')}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : reportData.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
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
                            {reportData.length > 0 && (
                                <tfoot className="bg-slate-50/50">
                                    <tr>
                                        <td colSpan={3} className="px-6 py-6 text-center text-sm font-black text-slate-500 uppercase tracking-widest">
                                            {language === 'ar' ? 'الإجمالي النهائي' : 'Grand Total'}
                                        </td>
                                        <td className="px-6 py-6 text-sm font-black font-mono text-slate-800 border-t-2 border-slate-200">
                                            {periodTotals.debit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-6 text-sm font-black font-mono text-slate-800 border-t-2 border-slate-200">
                                            {periodTotals.credit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-6 border-t-2 border-slate-200">
                                            <div className={`
                                                inline-flex items-center gap-2 px-4 py-2 rounded-xl text-md font-black font-mono shadow-sm
                                                ${finalBalance >= 0
                                                    ? 'bg-emerald-600 text-white shadow-emerald-200'
                                                    : 'bg-rose-600 text-white shadow-rose-200'}
                                            `}>
                                                {Math.abs(finalBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                <span className="text-xs opacity-90">{finalBalance >= 0 ? (language === 'ar' ? 'مدين' : 'DR') : (language === 'ar' ? 'دائن' : 'CR')}</span>
                                            </div>
                                        </td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GeneralLedgerReport;
