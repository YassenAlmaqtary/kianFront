import React, { useState, useEffect } from 'react';
import {
    Plus, Search, Filter, Download, Printer, Eye, Edit, Trash2,
    CheckCircle, XCircle, RotateCcw, ArrowRight, FileText, Calendar
} from 'lucide-react';
import { journalEntriesApi, JournalEntryHeader, usersApi, ApiUser } from '../lib/api';
import { JournalEntryForm } from './JournalEntryForm';
import { toast } from './Toast';

interface JournalEntriesManagementProps {
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
    onClose?: () => void;
}

export const JournalEntriesManagement: React.FC<JournalEntriesManagementProps> = ({
    language = 'ar',
    isDarkMode = true,
    onClose
}) => {
    const [entries, setEntries] = useState<JournalEntryHeader[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState<'all' | 'posted' | 'unposted'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [selectedEntryId, setSelectedEntryId] = useState<number | null>(null);
    const [isViewMode, setIsViewMode] = useState(false);
    const [userMap, setUserMap] = useState<Record<string, string>>({});

    const isRTL = language === 'ar';

    useEffect(() => {
        fetchLookups();
        fetchEntries();
    }, [filterType]);

    const fetchLookups = async () => {
        try {
            const users = await usersApi.getAll();
            const map: Record<string, string> = {};
            users.forEach(u => {
                map[u.userId.toString()] = u.userName;
            });
            setUserMap(map);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchEntries = async () => {
        setLoading(true);
        try {
            let data: JournalEntryHeader[] = [];
            if (filterType === 'posted') {
                data = await journalEntriesApi.getPosted();
            } else if (filterType === 'unposted') {
                data = await journalEntriesApi.getUnposted();
            } else {
                data = await journalEntriesApi.getAll();
            }
            setEntries(data);
        } catch (error) {
            console.error('Error fetching journal entries:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm(isRTL ? 'هل أنت متأكد من حذف هذا القيد؟' : 'Are you sure you want to delete this entry?')) {
            try {
                await journalEntriesApi.delete(id);
                toast.deleteSuccess(isRTL ? 'القيد' : 'Entry');
                fetchEntries();
            } catch (error) {
                console.error('Error deleting entry:', error);
            }
        }
    };

    const handlePost = async (id: number) => {
        if (window.confirm(isRTL ? 'هل أنت متأكد من ترحيل هذا القيد؟ لا يمكن تعديله بعد الترحيل.' : 'Are you sure you want to post this entry? It cannot be edited after posting.')) {
            try {
                await journalEntriesApi.post(id, 'Current User');
                fetchEntries();
            } catch (error) {
                console.error('Error posting entry:', error);
            }
        }
    };

    const handleReverse = async (id: number) => {
        if (window.confirm(isRTL ? 'هل أنت متأكد من عكس هذا القيد؟ سيتم إنشاء قيد عكسي جديد.' : 'Are you sure you want to reverse this entry? A new reversing entry will be created.')) {
            try {
                await journalEntriesApi.reverse(id, 'Current User');
                fetchEntries();
            } catch (error) {
                console.error('Error reversing entry:', error);
            }
        }
    };

    const filteredEntries = entries.filter(entry =>
        entry.entryId.toString().includes(searchTerm) ||
        entry.entryDate?.includes(searchTerm) ||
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
                {/* Standard Premium Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-violet-700 p-12 text-white relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner border border-white/20">
                                <FileText className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-none mb-1">
                                    {isRTL ? 'القيود اليومية' : 'Journal Entries'}
                                </h2>
                                <p className="text-sm font-medium opacity-80">
                                    {isRTL ? 'إدارة القيود المالية والعمليات المحاسبية' : 'Manage financial records and accounting entries'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => { setSelectedEntryId(null); setIsViewMode(false); setShowForm(true); }}
                                className="bg-white text-indigo-700 hover:bg-indigo-50 px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all duration-300 shadow-lg hover:shadow-xl active:scale-95"
                            >
                                <Plus size={20} strokeWidth={3} />
                                {isRTL ? 'قيد جديد' : 'New Entry'}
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
                        {/* Search & Filters Container */}
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700/50 flex flex-wrap gap-4 items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700 w-full max-w-lg shadow-inner focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
                                <Search className="text-slate-400 group-focus-within:text-indigo-500" size={20} />
                                <input
                                    type="text"
                                    placeholder={isRTL ? 'بحث برقم القيد، التاريخ، أو المستخدم...' : 'Search by entry ID, date, or user...'}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full placeholder-slate-400 font-medium"
                                />
                            </div>

                            <div className="flex gap-2 bg-slate-200/50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
                                <button
                                    onClick={() => setFilterType('all')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'all' ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-md' : 'text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
                                >
                                    {isRTL ? 'الكل' : 'All'}
                                </button>
                                <button
                                    onClick={() => setFilterType('posted')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'posted' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' : 'text-slate-500 hover:text-emerald-500'}`}
                                >
                                    {isRTL ? 'مرحل' : 'Posted'}
                                </button>
                                <button
                                    onClick={() => setFilterType('unposted')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'unposted' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'text-slate-500 hover:text-amber-500'}`}
                                >
                                    {isRTL ? 'غير مرحل' : 'Unposted'}
                                </button>
                            </div>
                        </div>

                        {/* List - Standard Modern Table */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden active:shadow-indigo-500/10 transition-shadow">
                            {loading ? (
                                <div className="p-20 text-center">
                                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500/20 border-t-indigo-500 mb-4"></div>
                                    <p className="text-slate-500 font-bold">{isRTL ? 'جاري التحميل...' : 'Loading entries...'}</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto overflow-y-auto">
                                    <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                                        <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                                            <tr>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'رقم القيد' : 'ID'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'التاريخ' : 'Date'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'النوع' : 'Type'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'إجمالي مدين' : 'Total Debit'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'إجمالي دائن' : 'Total Credit'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'الحالة' : 'Status'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'المستخدم' : 'User'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'الإجراءات' : 'Actions'}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {filteredEntries.map((entry) => (
                                                <tr key={entry.entryId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <span className="font-bold text-indigo-600 dark:text-indigo-400">#{entry.entryId}</span>
                                                    </td>
                                                    <td className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300">
                                                        <div className="flex items-center gap-2">
                                                            <Calendar size={14} className="text-slate-400" />
                                                            {entry.entryDate?.split('T')[0]}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        {entry.isReversingEntry ? (
                                                            <span className="px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full font-bold border border-amber-200 dark:border-amber-900/50">
                                                                {isRTL ? 'قيد عكسي' : 'Reverse Entry'}
                                                            </span>
                                                        ) : (
                                                            <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full font-bold border border-indigo-200 dark:border-indigo-900/50">
                                                                {isRTL ? 'قيد عام' : 'General Entry'}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="font-black text-emerald-600 dark:text-emerald-400">{entry.totalDebit?.toLocaleString()}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="font-black text-rose-600 dark:text-rose-400">{entry.totalCredit?.toLocaleString()}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {entry.datePosted ? (
                                                            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-black px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-900/50 w-fit">
                                                                <CheckCircle size={14} />
                                                                {isRTL ? 'مرحل' : 'Posted'}
                                                            </span>
                                                        ) : (
                                                            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-black px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 w-fit">
                                                                <FileText size={14} />
                                                                {isRTL ? 'مسودة' : 'Draft'}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-slate-800 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold text-xs border border-indigo-200 dark:border-slate-700">
                                                                {(userMap[entry.userId || ''] || entry.userId || 'U')[0].toUpperCase()}
                                                            </div>
                                                            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                                                {userMap[entry.userId || ''] || entry.userId}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => { setSelectedEntryId(entry.entryId); setIsViewMode(true); setShowForm(true); }}
                                                                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-indigo-500 transition-all active:scale-90"
                                                                title={isRTL ? 'عرض التفاصيل' : 'View Details'}
                                                            >
                                                                <Eye size={20} />
                                                            </button>
                                                            {!entry.datePosted && (
                                                                <>
                                                                    <button
                                                                        onClick={() => { setSelectedEntryId(entry.entryId); setIsViewMode(false); setShowForm(true); }}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-emerald-500 transition-all active:scale-90"
                                                                        title={isRTL ? 'تعديل' : 'Edit'}
                                                                    >
                                                                        <Edit size={20} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(entry.entryId)}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-rose-500 transition-all active:scale-90"
                                                                        title={isRTL ? 'حذف' : 'Delete'}
                                                                    >
                                                                        <Trash2 size={20} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handlePost(entry.entryId)}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-indigo-600 transition-all active:scale-90"
                                                                        title={isRTL ? 'ترحيل' : 'Post'}
                                                                    >
                                                                        <CheckCircle size={20} />
                                                                    </button>
                                                                </>
                                                            )}
                                                            {entry.datePosted && (
                                                                <button
                                                                    onClick={() => handleReverse(entry.entryId)}
                                                                    className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-amber-500 transition-all active:scale-90"
                                                                    title={isRTL ? 'عكس القيد' : 'Reverse Entry'}
                                                                >
                                                                    <RotateCcw size={20} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {filteredEntries.length === 0 && (
                                                <tr>
                                                    <td colSpan={8} className="px-6 py-20 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full mb-3">
                                                                <FileText size={40} className="text-slate-300 dark:text-slate-600" />
                                                            </div>
                                                            <p className="text-slate-500 font-bold text-lg">
                                                                {isRTL ? 'لا توجد قيود للعرض' : 'No journal entries found'}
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

                        {/* Footer Summary */}
                        <div className="flex items-center justify-between px-2 pt-2 text-sm">
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-bold">
                                <span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'}</span>
                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400">
                                    {filteredEntries.length}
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
                <JournalEntryForm
                    entryId={selectedEntryId}
                    isViewMode={isViewMode}
                    onClose={() => { setShowForm(false); setSelectedEntryId(null); }}
                    onSave={() => { setShowForm(false); fetchEntries(); }}
                    language={language}
                    isDarkMode={isDarkMode}
                />
            )}
        </div>
    );
};
