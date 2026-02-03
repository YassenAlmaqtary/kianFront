import React, { useState, useEffect } from 'react';
import {
    RotateCcw, Search, Eye, Calendar, XCircle, AlertTriangle
} from 'lucide-react';
import { journalEntriesApi, JournalEntryHeader, usersApi } from '../lib/api';
import { JournalEntryForm } from './JournalEntryForm';
import { toast } from './Toast';

interface UnpostJournalsManagementProps {
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
    onClose?: () => void;
}

export const UnpostJournalsManagement: React.FC<UnpostJournalsManagementProps> = ({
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

    const isRTL = language === 'ar';

    useEffect(() => {
        fetchLookups();
        fetchPostedEntries();
    }, []);

    const fetchLookups = async () => {
        try {
            const users = await usersApi.getAll();
            const map: Record<string, string> = {};
            users.forEach(u => {
                map[u.userId.toString()] = u.userName;
            });
            setUserMap(map);
        } catch (error) {
            console.error('Error fetching lookups:', error);
        }
    };

    const fetchPostedEntries = async () => {
        setLoading(true);
        try {
            const data = await journalEntriesApi.getPosted();
            // In unpost screen, we only show entries that ARE posted
            setEntries(data.filter(e => e.datePosted));
        } catch (error) {
            console.error('Error fetching posted entries:', error);
            toast.error(isRTL ? 'فشل جلب القيود المرحلة' : 'Failed to fetch posted entries');
        } finally {
            setLoading(false);
        }
    };

    const handleUnpost = async (id: number) => {
        if (window.confirm(isRTL ? 'هل أنت متأكد من إلغاء ترحيل هذا القيد؟ سيتحول إلى مسودة.' : 'Are you sure you want to unpost this entry? It will revert to draft.')) {
            setSubmitting(true);
            try {
                // Assuming we use the current user or a system user for unposting
                await journalEntriesApi.unpost(id);
                toast.success(isRTL ? 'تم إلغاء الترحيل بنجاح' : 'Unposted successfully');
                fetchPostedEntries();
            } catch (error: any) {
                console.error('Error unposting:', error);
                toast.error(error.message || (isRTL ? 'حدث خطأ أثناء إلغاء الترحيل' : 'Error during unposting'));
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
                <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-10 text-white relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner border border-white/20">
                                <RotateCcw className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-none mb-1">
                                    {isRTL ? 'إلغاء ترحيل القيود' : 'Unpost Journal Entries'}
                                </h2>
                                <p className="text-sm font-medium opacity-80">
                                    {isRTL ? 'إعادة القيود المرحلة إلى حالة المسودة لإجراء التعديلات' : 'Revert posted entries to draft status for modifications'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="hidden md:flex flex-col items-end px-4 border-r border-white/20">
                                <span className="text-xs font-bold opacity-70 uppercase tracking-widest">{isRTL ? 'تنبيه' : 'Warning'}</span>
                                <span className="text-sm font-black">{isRTL ? 'قد يؤثر على التقارير' : 'May affect reports'}</span>
                            </div>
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

                {/* Search */}
                <div className="p-6 md:p-8 space-y-6">
                    <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700 w-full max-w-lg shadow-inner focus-within:ring-2 focus-within:ring-amber-500 transition-all">
                        <Search className="text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder={isRTL ? 'بحث برقم القيد أو المستخدم...' : 'Search by entry ID or user...'}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full placeholder-slate-400 font-medium"
                        />
                    </div>

                    <div className="flex items-start gap-4 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-200 dark:border-amber-800/50">
                        <div className="p-2 bg-amber-100 dark:bg-amber-900/40 rounded-xl">
                            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div>
                            <h4 className="text-sm font-black text-amber-800 dark:text-amber-300 mb-1">{isRTL ? 'تنبيه هام' : 'Important Notice'}</h4>
                            <p className="text-xs font-bold text-amber-700/80 dark:text-amber-400/80 leading-relaxed">
                                {isRTL
                                    ? 'إلغاء الترحيل سيحول الحالة إلى  مسودة  مما يتيح التعديل أو الحذف،  ولكن سيتم إزالة أثر القيد من دفتر الأس  تاذ والميزانية حتى يتم ترحيله مرة أخرى بس كل هذا عاده تحت الفحص '
                                    : 'Unposting will revert the status to "Draft", allowing edits or deletion, but the entry effect will be removed from General Ledger and Balance Sheet until re-posted.'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-6 md:px-8 pb-8 custom-scrollbar">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-shadow">
                        {loading ? (
                            <div className="p-20 text-center">
                                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-500/20 border-t-amber-500 mb-4"></div>
                                <p className="text-slate-500 font-bold">{isRTL ? 'جاري جلب القيود...' : 'Loading entries...'}</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
                                        <tr>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'رقم القيد' : 'ID'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'التاريخ' : 'Date'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'تاريخ الترحيل' : 'Post Date'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'المبلغ' : 'Amount'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'المستخدم' : 'User'}</th>
                                            <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider text-center">{isRTL ? 'إجراءات' : 'Actions'}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {filteredEntries.map((entry) => (
                                            <tr key={entry.entryId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group text-sm">
                                                <td className="px-6 py-4">
                                                    <span className="font-black text-amber-700 dark:text-amber-400">#{entry.entryId}</span>
                                                </td>
                                                <td className="px-6 py-4 font-bold text-slate-600 dark:text-slate-300">
                                                    {entry.entryDate?.split('T')[0]}
                                                </td>
                                                <td className="px-6 py-4 font-bold text-slate-400">
                                                    {entry.datePosted?.split('T')[0]}
                                                </td>
                                                <td className="px-6 py-4 font-black text-slate-700 dark:text-slate-200">
                                                    {entry.totalDebit?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-7 h-7 rounded-full bg-amber-100 dark:bg-slate-800 flex items-center justify-center text-amber-700 dark:text-amber-400 font-black text-[10px]">
                                                            {(userMap[entry.userId || ''] || entry.userId || 'U')[0]}
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                                            {userMap[entry.userId || ''] || entry.userId}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex justify-center gap-2">
                                                        <button
                                                            onClick={() => { setSelectedEntryId(entry.entryId); setShowForm(true); }}
                                                            className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-xl text-amber-600 shadow-sm border border-slate-100 dark:border-slate-700 transition-all hover:scale-110 active:scale-95"
                                                            title={isRTL ? 'عرض القيد' : 'View Entry'}
                                                        >
                                                            <Eye size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleUnpost(entry.entryId)}
                                                            disabled={submitting}
                                                            className="p-2 hover:bg-amber-500 hover:text-white rounded-xl text-amber-500 shadow-sm border border-amber-100 dark:border-amber-900 transition-all hover:scale-110 active:scale-95"
                                                            title={isRTL ? 'إلغاء الترحيل' : 'Unpost Entry'}
                                                        >
                                                            <RotateCcw size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredEntries.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-24 text-center">
                                                    <div className="flex flex-col items-center">
                                                        <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-full mb-4">
                                                            <Calendar size={48} className="text-slate-300 dark:text-slate-600" />
                                                        </div>
                                                        <h3 className="text-xl font-black text-slate-700 dark:text-slate-300 mb-1">
                                                            {isRTL ? 'لا توجد قيود مرحّلة حالياً' : 'No posted entries found'}
                                                        </h3>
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
            </div>

            {showForm && (
                <JournalEntryForm
                    entryId={selectedEntryId}
                    isViewMode={true}
                    onClose={() => { setShowForm(false); setSelectedEntryId(null); }}
                    language={language}
                    isDarkMode={isDarkMode}
                />
            )}
        </div>
    );
};
