import React, { useState, useEffect } from 'react';
import {
    CheckCircle, Search, Filter, Eye, FileText, Calendar,
    CheckSquare, Square, XCircle
} from 'lucide-react';
import { journalEntriesApi, JournalEntryHeader, branchesApi, Branch, usersApi } from '../lib/api';
import { JournalEntryForm } from './JournalEntryForm';
import { toast } from './Toast';

interface PostJournalsManagementProps {
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
    onClose?: () => void;
}

export const PostJournalsManagement: React.FC<PostJournalsManagementProps> = ({
    language = 'ar',
    isDarkMode = true,
    onClose
}) => {
    const [entries, setEntries] = useState<JournalEntryHeader[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [selectedEntryId, setSelectedEntryId] = useState<number | null>(null);
    const [userMap, setUserMap] = useState<Record<string, string>>({});
    const [branches, setBranches] = useState<Branch[]>([]);

    // Filters
    const [fromDate, setFromDate] = useState<string>('');
    const [toDate, setToDate] = useState<string>('');
    const [selectedBranch, setSelectedBranch] = useState<number | 'all'>('all');

    // Selection
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    const isRTL = language === 'ar';

    useEffect(() => {
        fetchLookups();
        fetchUnpostedEntries();
    }, []);

    const fetchLookups = async () => {
        try {
            const [users, branchesData] = await Promise.all([
                usersApi.getAll(),
                branchesApi.getAll()
            ]);

            const map: Record<string, string> = {};
            users.forEach(u => {
                map[u.userId.toString()] = u.userName;
            });
            setUserMap(map);
            setBranches(branchesData);
        } catch (error) {
            console.error('Error fetching lookups:', error);
        }
    };

    const fetchUnpostedEntries = async () => {
        setLoading(true);
        try {
            // Using the new filtered API
            const data = await journalEntriesApi.getUnpostedWithFilter(
                fromDate || undefined,
                toDate || undefined,
                selectedBranch === 'all' ? undefined : selectedBranch
            );
            setEntries(data);
            setSelectedIds([]); // Clear selection on refresh
        } catch (error) {
            console.error('Error fetching unposted entries:', error);
            toast.error(isRTL ? 'فشل جلب القيود غير المرحّلة' : 'Failed to fetch unposted entries');
        } finally {
            setLoading(false);
        }
    };

    const handleApplyFilters = () => {
        fetchUnpostedEntries();
    };

    const toggleSelect = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredEntries.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredEntries.map(e => e.entryId));
        }
    };

    const handleBulkPost = async () => {
        if (selectedIds.length === 0) return;

        const confirmMsg = isRTL
            ? `هل أنت متأكد من ترحيل ${selectedIds.length} قيد؟`
            : `Are you sure you want to post ${selectedIds.length} entries?`;

        if (window.confirm(confirmMsg)) {
            setSubmitting(true);
            try {
                const result = await journalEntriesApi.bulkPost(selectedIds);

                if (result.successCount > 0) {
                    toast.success(isRTL
                        ? `تم ترحيل ${result.successCount} قيد بنجاح`
                        : `Successfully posted ${result.successCount} entries`);
                }

                if (result.failedCount > 0) {
                    const firstError = result.results?.find(r => !r.success)?.message;
                    toast.error(isRTL
                        ? `فشل ترحيل ${result.failedCount} قيد${firstError ? `: ${firstError}` : ''}`
                        : `Failed to post ${result.failedCount} entries${firstError ? `: ${firstError}` : ''}`);
                }

                fetchUnpostedEntries();
            } catch (error: any) {
                console.error('Error bulk posting:', error);
                toast.error(error.message || (isRTL ? 'حدث خطأ أثناء الترحيل المجمع' : 'Error during bulk posting'));
            } finally {
                setSubmitting(false);
            }
        }
    };

    const filteredEntries = entries.filter(entry =>
        entry.entryId.toString().includes(searchTerm) ||
        (userMap[entry.userId || ''] || entry.userId || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
            onClick={(e) => {
                if (e.target === e.currentTarget && onClose) onClose();
            }}
        >
            <div
                className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-10 text-white relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner border border-white/20">
                                <CheckCircle className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-none mb-1">
                                    {isRTL ? 'ترحيل القيود' : 'Post Journal Entries'}
                                </h2>
                                <p className="text-sm font-medium opacity-80">
                                    {isRTL ? 'مراجعة وترحيل القيود المالية إلى دفتر الأستاذ العام' : 'Review and post financial entries to General Ledger'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleBulkPost}
                                disabled={selectedIds.length === 0 || submitting}
                                className={`px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all duration-300 shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${selectedIds.length > 0 ? 'bg-white text-emerald-700 hover:bg-emerald-50' : 'bg-white/20 text-white/50 border border-white/10'
                                    }`}
                            >
                                {submitting ? (
                                    <div className="w-5 h-5 border-2 border-emerald-700/20 border-t-emerald-700 rounded-full animate-spin"></div>
                                ) : (
                                    <CheckCircle size={20} strokeWidth={3} />
                                )}
                                {isRTL ? `ترحيل المختار (${selectedIds.length})` : `Post Selected (${selectedIds.length})`}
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

                {/* Filters */}
                <div className="p-6 md:p-8 space-y-6">
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700/50 flex flex-wrap gap-4 items-end shadow-sm">
                        <div className="flex-1 min-w-[200px] space-y-2">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block px-1">
                                {isRTL ? 'من تاريخ' : 'From Date'}
                            </label>
                            <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-2.5 border border-slate-200 dark:border-slate-700 shadow-inner focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
                                <Calendar size={18} className="text-slate-400" />
                                <input
                                    type="date"
                                    value={fromDate}
                                    onChange={(e) => setFromDate(e.target.value)}
                                    className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full font-bold text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex-1 min-w-[200px] space-y-2">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block px-1">
                                {isRTL ? 'إلى تاريخ' : 'To Date'}
                            </label>
                            <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-2.5 border border-slate-200 dark:border-slate-700 shadow-inner focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
                                <Calendar size={18} className="text-slate-400" />
                                <input
                                    type="date"
                                    value={toDate}
                                    onChange={(e) => setToDate(e.target.value)}
                                    className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full font-bold text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex-1 min-w-[200px] space-y-2">
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block px-1">
                                {isRTL ? 'الفرع' : 'Branch'}
                            </label>
                            <select
                                value={selectedBranch}
                                onChange={(e) => setSelectedBranch(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white font-bold text-sm focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                            >
                                <option value="all">{isRTL ? 'جميع الفروع' : 'All Branches'}</option>
                                {branches.map(b => (
                                    <option key={b.branchId} value={b.branchId}>{b.branchName}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            onClick={handleApplyFilters}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20 active:scale-95 h-[46px]"
                        >
                            <Filter size={20} />
                            {isRTL ? 'تطبيق الفلترة' : 'Apply Filters'}
                        </button>
                    </div>

                    {/* Search & Actions Info */}
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700 w-full max-w-lg shadow-inner focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
                            <Search className="text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder={isRTL ? 'بحث سريع برقم القيد أو المستخدم...' : 'Quick search by entry ID or user...'}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full placeholder-slate-400 font-medium"
                            />
                        </div>

                        <div className="flex items-center gap-4 text-sm font-bold">
                            <div className="flex items-center gap-2 text-slate-500">
                                <span>{isRTL ? 'تم اختيار:' : 'Selected:'}</span>
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                                    {selectedIds.length} / {filteredEntries.length}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-6 md:px-8 pb-8 custom-scrollbar">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden active:shadow-emerald-500/10 transition-shadow">
                        {loading ? (
                            <div className="p-20 text-center">
                                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-500/20 border-t-emerald-500 mb-4"></div>
                                <p className="text-slate-500 font-bold">{isRTL ? 'جاري جلب القيود...' : 'Loading entries...'}</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto overflow-y-auto max-h-[500px]">
                                <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
                                        <tr>
                                            <th className="px-6 py-5 text-center w-12">
                                                <button
                                                    onClick={toggleSelectAll}
                                                    className="p-1 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md transition-all"
                                                >
                                                    {selectedIds.length === filteredEntries.length && filteredEntries.length > 0
                                                        ? <CheckSquare className="w-5 h-5 text-emerald-600" />
                                                        : <Square className="w-5 h-5 text-slate-400 hover:text-emerald-500" />
                                                    }
                                                </button>
                                            </th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'رقم القيد' : 'ID'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'التاريخ' : 'Date'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'إجمالي مدين' : 'Total Debit'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'إجمالي دائن' : 'Total Credit'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'المستخدم' : 'User'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider text-center">{isRTL ? 'إجراءات' : 'Actions'}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {filteredEntries.map((entry) => (
                                            <tr
                                                key={entry.entryId}
                                                className={`transition-colors group ${selectedIds.includes(entry.entryId) ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                                                onClick={() => toggleSelect(entry.entryId)}
                                            >
                                                <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                                                    <button
                                                        onClick={() => toggleSelect(entry.entryId)}
                                                        className="p-1 rounded-md transition-all"
                                                    >
                                                        {selectedIds.includes(entry.entryId)
                                                            ? <CheckSquare className="w-5 h-5 text-emerald-600" />
                                                            : <Square className="w-5 h-5 text-slate-300 group-hover:text-emerald-400" />
                                                        }
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="font-black text-emerald-700 dark:text-emerald-400">#{entry.entryId}</span>
                                                </td>
                                                <td className="px-6 py-4 font-bold text-slate-600 dark:text-slate-300">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={14} className="text-slate-400" />
                                                        {entry.entryDate?.split('T')[0]}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-black text-emerald-600 dark:text-emerald-400">
                                                    {entry.totalDebit?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="px-6 py-4 font-black text-rose-600 dark:text-rose-400">
                                                    {entry.totalCredit?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="px-6 py-4 uppercase">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-slate-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-black text-[10px] border border-emerald-200 dark:border-slate-700">
                                                            {(userMap[entry.userId || ''] || entry.userId || 'U')[0]}
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                                            {userMap[entry.userId || ''] || entry.userId}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                                                    <div className="flex justify-center">
                                                        <button
                                                            onClick={() => { setSelectedEntryId(entry.entryId); setShowForm(true); }}
                                                            className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-xl text-emerald-600 shadow-sm border border-slate-100 dark:border-slate-700 transition-all hover:scale-110 active:scale-95 group"
                                                            title={isRTL ? 'عرض القيد' : 'View Entry'}
                                                        >
                                                            <Eye size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredEntries.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="px-6 py-24 text-center">
                                                    <div className="flex flex-col items-center">
                                                        <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-full mb-4 shadow-inner">
                                                            <FileText size={48} className="text-slate-300 dark:text-slate-600" />
                                                        </div>
                                                        <h3 className="text-xl font-black text-slate-700 dark:text-slate-300 mb-1">
                                                            {isRTL ? 'لا توجد قيود غير مرحّلة' : 'No unposted entries'}
                                                        </h3>
                                                        <p className="text-slate-500 font-medium">
                                                            {isRTL ? 'جرب تغيير فلاتر التاريخ أو الفرع' : 'Try changing date or branch filters'}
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
                </div>

                {/* Footer Status */}
                <div className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-6 flex items-center justify-between">
                    <div className="flex items-center gap-6 text-sm font-bold">
                        <div className="flex items-center gap-2 text-slate-500">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <span>{isRTL ? 'إجمالي القيود:' : 'Total Entries:'} {entries.length}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-500">
                            <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                            <span>{isRTL ? 'إجمالي المبالغ:' : 'Total Amount:'} {entries.reduce((sum, e) => sum + (e.totalDebit || 0), 0).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>

            {showForm && (
                <JournalEntryForm
                    entryId={selectedEntryId}
                    isViewMode={true}
                    onClose={() => { setShowForm(false); setSelectedEntryId(null); }}
                    onSave={() => { setShowForm(false); fetchUnpostedEntries(); }}
                    language={language}
                    isDarkMode={isDarkMode}
                />
            )}
        </div>
    );
};
