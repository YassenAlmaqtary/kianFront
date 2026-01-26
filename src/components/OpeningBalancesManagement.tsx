import React, { useState, useEffect } from 'react';
import {
    Plus, Search, Eye, Edit, Trash2, CheckCircle, XCircle, LayoutGrid, Calendar, Landmark
} from 'lucide-react';
import { openingBalancesApi, OpeningBalanceDto } from '../lib/api';
import { OpeningBalanceForm } from './OpeningBalanceForm';
import { toast } from './Toast';

interface OpeningBalancesManagementProps {
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
    onClose?: () => void;
}

export const OpeningBalancesManagement: React.FC<OpeningBalancesManagementProps> = ({
    language = 'ar',
    isDarkMode = true,
    onClose
}) => {
    const [balances, setBalances] = useState<OpeningBalanceDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState<'all' | 'draft' | 'posted'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [selectedOpeningId, setSelectedOpeningId] = useState<number | null>(null);
    const [isViewMode, setIsViewMode] = useState(false);

    const isRTL = language === 'ar';

    useEffect(() => {
        fetchBalances();
    }, [filterType]);

    const fetchBalances = async () => {
        setLoading(true);
        try {
            let data = await openingBalancesApi.getAll();

            // Filter based on status
            if (filterType === 'posted') {
                data = data.filter(b => b.isPosted === true);
            } else if (filterType === 'draft') {
                data = data.filter(b => b.isPosted === false);
            }

            setBalances(data);
        } catch (error) {
            console.error('Error fetching opening balances:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm(isRTL ? 'هل أنت متأكد من حذف هذا الرصيد؟' : 'Are you sure you want to delete this balance?')) {
            try {
                await openingBalancesApi.delete(id);
                toast.deleteSuccess(isRTL ? 'الرصيد الافتتاحي' : 'Opening Balance');
                fetchBalances();
            } catch (error) {
                console.error('Error deleting opening balance:', error);
                alert(isRTL ? 'خطأ في حذف الرصيد' : 'Error deleting balance');
            }
        }
    };

    const handlePost = async (id: number) => {
        if (window.confirm(isRTL ? 'هل أنت متأكد من اعتماد هذا الرصيد؟ لا يمكن تعديله بعد الاعتماد وسيتم إنشاء القيود المحاسبية.' : 'Are you sure you want to post this balance? It cannot be edited after posting and journal entries will be created.')) {
            try {
                await openingBalancesApi.post(id);
                fetchBalances();
            } catch (error: any) {
                console.error('Error posting opening balance:', error);
                alert(error.response?.data?.message || (isRTL ? 'خطأ في اعتماد الرصيد' : 'Error posting balance'));
            }
        }
    };

    const filteredBalances = balances.filter(balance =>
        balance.openingId.toString().includes(searchTerm) ||
        balance.periodName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        balance.branchName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        balance.openingDate?.includes(searchTerm) ||
        balance.createdByName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadge = (isPosted: boolean) => {
        if (isPosted) {
            return (
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-black px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-900/50 w-fit">
                    <CheckCircle size={14} />
                    {isRTL ? 'معتمد' : 'Posted'}
                </span>
            );
        }
        return (
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-black px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 w-fit">
                <Edit size={14} />
                {isRTL ? 'مسودة' : 'Draft'}
            </span>
        );
    };

    return (
        <div
            className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300 ${isDarkMode ? 'dark' : ''}`}
            onClick={(e) => {
                if (e.target === e.currentTarget && onClose) onClose();
            }}
        >
            <div
                className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Premium Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner border border-white/20">
                                <LayoutGrid className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-none mb-1">
                                    {isRTL ? 'الأرصدة الافتتاحية' : 'Opening Balances'}
                                </h2>
                                <p className="text-sm font-medium opacity-80">
                                    {isRTL ? 'إدارة الأرصدة الافتتاحية للحسابات، العملاء، الموردين والمخزون' : 'Manage opening balances for accounts, customers, suppliers and inventory'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => { setSelectedOpeningId(null); setIsViewMode(false); setShowForm(true); }}
                                className="bg-white text-blue-700 hover:bg-blue-50 px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all duration-300 shadow-lg hover:shadow-xl active:scale-95"
                            >
                                <Plus size={20} strokeWidth={3} />
                                {isRTL ? 'رصيد جديد' : 'New Balance'}
                            </button>
                            {onClose && (
                                <button
                                    onClick={onClose}
                                    className="p-3 hover:bg-white/10 rounded-2xl transition-all duration-300 group"
                                >
                                    <XCircle className="w-7 h-7 text-white/80 group-hover:text-white" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
                    <div className="space-y-6">
                        {/* Search & Filters */}
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700/50 flex flex-wrap gap-4 items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700 w-full max-w-lg shadow-inner focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                                <Search className="text-slate-400 group-focus-within:text-blue-500" size={20} />
                                <input
                                    type="text"
                                    placeholder={isRTL ? 'بحث برقم الرصيد، السنة، أو الفرع...' : 'Search by ID, year, or branch...'}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full placeholder-slate-400 font-medium"
                                />
                            </div>

                            <div className="flex gap-2 bg-slate-200/50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
                                <button
                                    onClick={() => setFilterType('all')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'all' ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-md' : 'text-slate-500 hover:text-blue-600 dark:hover:text-blue-400'}`}
                                >
                                    {isRTL ? 'الكل' : 'All'}
                                </button>
                                <button
                                    onClick={() => setFilterType('draft')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'draft' ? 'bg-slate-500 text-white shadow-md' : 'text-slate-500 hover:text-slate-600'}`}
                                >
                                    {isRTL ? 'مسودة' : 'Draft'}
                                </button>
                                <button
                                    onClick={() => setFilterType('posted')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'posted' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-500 hover:text-emerald-500'}`}
                                >
                                    {isRTL ? 'معتمد' : 'Posted'}
                                </button>
                            </div>
                        </div>

                        {/* List */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden active:shadow-blue-500/10 transition-shadow">
                            {loading ? (
                                <div className="p-20 text-center">
                                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500/20 border-t-blue-500 mb-4"></div>
                                    <p className="text-slate-500 font-bold">{isRTL ? 'جاري التحميل...' : 'Loading balances...'}</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                                        <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                                            <tr>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'رقم الرصيد' : 'ID'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'التاريخ' : 'Date'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'السنة المالية' : 'Fiscal Year'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'الفرع' : 'Branch'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'الحالة' : 'Status'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'المستخدم' : 'User'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'الإجراءات' : 'Actions'}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {filteredBalances.map((balance) => (
                                                <tr key={balance.openingId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <span className="font-bold text-blue-600 dark:text-blue-400">#{balance.openingId}</span>
                                                    </td>
                                                    <td className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300">
                                                        <div className="flex items-center gap-2">
                                                            <Calendar size={14} className="text-slate-400" />
                                                            {balance.openingDate?.split('T')[0]}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full font-bold border border-blue-200 dark:border-blue-900/50 text-xs">
                                                            {balance.year || balance.fiscalYearId}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                                                        <div className="flex items-center gap-2">
                                                            <Landmark size={14} className="text-slate-400" />
                                                            {balance.branchName || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(balance.isPosted)}
                                                    </td>
                                                    <td className="px-6 py-4 uppercase">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-slate-800 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-xs border border-blue-200 dark:border-slate-700">
                                                                {(balance.createdByName || 'U')[0].toUpperCase()}
                                                            </div>
                                                            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                                                {balance.createdByName || (isRTL ? 'غير معروف' : 'Unknown')}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => { setSelectedOpeningId(balance.openingId); setIsViewMode(true); setShowForm(true); }}
                                                                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-blue-500 transition-all active:scale-90"
                                                                title={isRTL ? 'عرض التفاصيل' : 'View Details'}
                                                            >
                                                                <Eye size={20} />
                                                            </button>
                                                            {!balance.isPosted && (
                                                                <>
                                                                    <button
                                                                        onClick={() => { setSelectedOpeningId(balance.openingId); setIsViewMode(false); setShowForm(true); }}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-indigo-500 transition-all active:scale-90"
                                                                        title={isRTL ? 'تعديل' : 'Edit'}
                                                                    >
                                                                        <Edit size={20} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(balance.openingId)}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-rose-500 transition-all active:scale-90"
                                                                        title={isRTL ? 'حذف' : 'Delete'}
                                                                    >
                                                                        <Trash2 size={20} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handlePost(balance.openingId)}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-emerald-600 transition-all active:scale-90"
                                                                        title={isRTL ? 'اعتماد' : 'Post'}
                                                                    >
                                                                        <CheckCircle size={20} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {filteredBalances.length === 0 && (
                                                <tr>
                                                    <td colSpan={7} className="px-6 py-20 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full mb-3">
                                                                <LayoutGrid size={40} className="text-slate-300 dark:text-slate-600" />
                                                            </div>
                                                            <p className="text-slate-500 font-bold text-lg">
                                                                {isRTL ? 'لا توجد أرصدة افتتاحية' : 'No opening balances found'}
                                                            </p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Summary */}
                        <div className="flex items-center justify-between px-2 pt-2 text-sm">
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-bold">
                                <span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'}</span>
                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400">
                                    {filteredBalances.length}
                                </span>
                            </div>
                            <div className="text-slate-400 italic">
                                {isRTL ? 'آخر تحديث: ' : 'Last updated: '} {new Date().toLocaleTimeString()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showForm && (
                <OpeningBalanceForm
                    openingId={selectedOpeningId}
                    isViewMode={isViewMode}
                    onClose={() => { setShowForm(false); setSelectedOpeningId(null); }}
                    onSave={() => { setShowForm(false); fetchBalances(); }}
                    language={language}
                    isDarkMode={isDarkMode}
                />
            )}
        </div>
    );
};
