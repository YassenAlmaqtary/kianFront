import React from 'react';
import { Search, Eye, Edit, Trash2, CheckCircle, FileText, Calendar, RotateCcw } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import type { JournalEntryHeader } from '../../types/journalEntries';

interface JournalEntriesTableProps {
  language: 'ar' | 'en';
  entries: JournalEntryHeader[];
  loading: boolean;
  searchTerm: string;
  onSearchChange: (v: string) => void;
  filterType: 'all' | 'posted' | 'unposted';
  onFilterTypeChange: (v: 'all' | 'posted' | 'unposted') => void;
  userMap: Record<string, string>;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onPost: (id: number) => void;
  onReverse: (id: number) => void;
}

export function JournalEntriesTable({
  language,
  entries,
  loading,
  searchTerm,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  userMap,
  onView,
  onEdit,
  onDelete,
  onPost,
  onReverse,
}: JournalEntriesTableProps) {
  const isRTL = language === 'ar';

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700/50 flex flex-wrap gap-4 items-center justify-between shadow-sm">
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700 w-full max-w-lg shadow-inner focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
          <Search className="text-slate-400" size={20} />
          <input
            type="text"
            placeholder={isRTL ? 'بحث برقم القيد، التاريخ، أو المستخدم...' : 'Search by entry ID, date, or user...'}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full placeholder-slate-400 font-medium"
          />
        </div>
        <div className="flex gap-2 bg-slate-200/50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
          <button onClick={() => onFilterTypeChange('all')} className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'all' ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-md' : 'text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400'}`}>
            {isRTL ? 'الكل' : 'All'}
          </button>
          <button onClick={() => onFilterTypeChange('posted')} className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'posted' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-500 hover:text-emerald-500'}`}>
            {isRTL ? 'مرحل' : 'Posted'}
          </button>
          <button onClick={() => onFilterTypeChange('unposted')} className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'unposted' ? 'bg-amber-500 text-white shadow-md' : 'text-slate-500 hover:text-amber-500'}`}>
            {isRTL ? 'غير مرحل' : 'Unposted'}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-20 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500/20 border-t-indigo-500 mb-4" />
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
                {entries.map((entry) => (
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
                          {(userMap[entry.userId ?? ''] ?? entry.userId ?? 'U')[0].toString().toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                          {userMap[entry.userId ?? ''] ?? entry.userId}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => onView(entry.entryId)} className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-indigo-500 transition-all active:scale-90" title={isRTL ? 'عرض التفاصيل' : 'View Details'}>
                          <Eye size={20} />
                        </button>
                        {!entry.datePosted && (
                          <>
                            <PermissionGate moduleKey="journal-entries" permissionKey={PERMISSIONS.EDIT}>
                              <button onClick={() => onEdit(entry.entryId)} className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-emerald-500 transition-all active:scale-90" title={isRTL ? 'تعديل' : 'Edit'}>
                                <Edit size={20} />
                              </button>
                            </PermissionGate>
                            <PermissionGate moduleKey="journal-entries" permissionKey={PERMISSIONS.DELETE}>
                              <button onClick={() => onDelete(entry.entryId)} className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-rose-500 transition-all active:scale-90" title={isRTL ? 'حذف' : 'Delete'}>
                                <Trash2 size={20} />
                              </button>
                            </PermissionGate>
                            <PermissionGate moduleKey="post-journals" permissionKey={PERMISSIONS.POST}>
                              <button onClick={() => onPost(entry.entryId)} className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-indigo-600 transition-all active:scale-90" title={isRTL ? 'ترحيل' : 'Post'}>
                                <CheckCircle size={20} />
                              </button>
                            </PermissionGate>
                          </>
                        )}
                        {entry.datePosted && (
                          <PermissionGate moduleKey="reverse-entry" permissionKey={PERMISSIONS.EDIT}>
                            <button onClick={() => onReverse(entry.entryId)} className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-amber-500 transition-all active:scale-90" title={isRTL ? 'عكس القيد' : 'Reverse Entry'}>
                              <RotateCcw size={20} />
                            </button>
                          </PermissionGate>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {entries.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full mb-3">
                          <FileText size={40} className="text-slate-300 dark:text-slate-600" />
                        </div>
                        <p className="text-slate-500 font-bold text-lg">{isRTL ? 'لا توجد قيود للعرض' : 'No journal entries found'}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-2 pt-2 text-sm">
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-bold">
          <span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'}</span>
          <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400">{entries.length}</span>
        </div>
        <div className="text-slate-400 italic">{isRTL ? 'آخر تحديث: ' : 'Last updated: '} {new Date().toLocaleTimeString()}</div>
      </div>
    </div>
  );
}
