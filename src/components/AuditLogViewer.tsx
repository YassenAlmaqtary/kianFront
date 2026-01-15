import { useState, useEffect } from 'react';
import { X, Search, User, Eye, Download, Clock, Shield, FileText } from 'lucide-react';
import { systemAuditLogApi, SystemAuditLogDto, PagedResponse } from '../lib/api';

interface AuditLogViewerProps {
  onClose: () => void;
  language?: 'ar' | 'en';
  isDarkMode?: boolean;
}

export function AuditLogViewer({ onClose, language = 'ar', isDarkMode = false }: AuditLogViewerProps) {
  const [logs, setLogs] = useState<SystemAuditLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [filterTable, setFilterTable] = useState('all');
  const [selectedLog, setSelectedLog] = useState<SystemAuditLogDto | null>(null);
  const [pagination, setPagination] = useState<PagedResponse<SystemAuditLogDto> | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const logsPerPage = 10;

  useEffect(() => {
    loadLogs();
  }, [currentPage, filterAction, filterTable]);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      loadLogs();
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const actionParam = filterAction === 'all' ? undefined : filterAction;
      const tableParam = filterTable === 'all' ? undefined : filterTable;

      const pagedResponse = await systemAuditLogApi.getPaged(
        currentPage,
        logsPerPage,
        searchTerm,
        tableParam,
        actionParam
      );

      setLogs(pagedResponse.items);
      setPagination(pagedResponse);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalCount = pagination?.totalCount || 0;
  const totalPages = pagination?.totalPages || 0;

  const getActionColor = (action: string | undefined) => {
    if (!action) return 'bg-gray-100 text-gray-800';
    const upperAction = action.toUpperCase();
    const colors: Record<string, string> = {
      INSERT: 'bg-green-100 text-green-800 border-green-200',
      UPDATE: 'bg-blue-100 text-blue-800 border-blue-200',
      DELETE: 'bg-red-100 text-red-800 border-red-200',
      SOFT_DELETE: 'bg-orange-100 text-orange-800 border-orange-200',
      APPROVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      CANCEL: 'bg-slate-100 text-slate-800 border-slate-200',
      LOGIN: 'bg-purple-100 text-purple-800 border-purple-200',
      LOGOUT: 'bg-gray-100 text-gray-800 border-gray-200',
      PRINT: 'bg-amber-100 text-amber-800 border-amber-200',
      EXPORT: 'bg-cyan-100 text-cyan-800 border-cyan-200'
    };
    return colors[upperAction] || 'bg-gray-100 text-gray-800';
  };

  const getActionLabel = (action: string | undefined) => {
    if (!action) return 'غير معرف';
    const upperAction = action.toUpperCase();
    const labels: Record<string, string> = {
      INSERT: 'إضافة',
      UPDATE: 'تعديل',
      DELETE: 'حذف نهائي',
      SOFT_DELETE: 'حذف مؤقت',
      APPROVE: 'تعميد',
      CANCEL: 'إلغاء',
      LOGIN: 'تسجيل دخول',
      LOGOUT: 'تسجيل خروج',
      PRINT: 'طباعة',
      EXPORT: 'تصدير'
    };
    return labels[upperAction] || action;
  };

  const getTableLabel = (tableName: string | undefined) => {
    if (!tableName) return 'نظام';
    const lowerName = tableName.toLowerCase();
    const labels: Record<string, string> = {
      journal_entries_header: 'القيود اليومية',
      journalentries_details: 'تفاصيل القيود',
      accounts: 'الحسابات',
      costcenters: 'مراكز التكلفة',
      branches: 'الفروع',
      companies: 'الشركات',
      currencies: 'العملات',
      users: 'المستخدمين',
      products: 'المنتجات',
      customers: 'العملاء',
      suppliers: 'الموردين',
      invoices: 'الفواتير',
      payments: 'المدفوعات',
      paymentvouchers: 'سندات الصرف',
      receiptvouchers: 'سندات القبض'
    };
    return labels[lowerName] || tableName;
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const exportToCSV = () => {
    const headers = 'الوقت,المستخدم,العملية,الجدول,رقم السجل\n';
    const rows = logs.map(log =>
      `${formatDate(log.performedAt)},${log.performedByUserName || '-'},${getActionLabel(log.actionType)},${log.tableDisplayName || getTableLabel(log.tableName)},${log.recordId}`
    ).join('\n');

    const csv = headers + rows;
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const uniqueTables = [
    'Journal_Entries_Header',
    'JournalEntries_Details',
    'Accounts',
    'CostCenters',
    'Branches',
    'Companies',
    'Currencies',
    'Users',
    'PaymentVouchers',
    'ReceiptVouchers'
  ];

  const renderDataValue = (value: string | undefined) => {
    if (!value) return '-';
    try {
      const parsed = JSON.parse(value);
      return (
        <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto border border-gray-100 max-h-40">
          {JSON.stringify(parsed, null, 2)}
        </pre>
      );
    } catch {
      return value;
    }
  };

  return (
    <div className={`fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 ${isDarkMode ? 'dark' : ''}`}>
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] w-full max-w-7xl max-h-[92vh] flex flex-col border border-white/20 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 p-8 text-white relative overflow-hidden">
          {/* Animated Background Shapes */}
          <div className="absolute top-0 right-0 -u-translate-y-1/2 u-translate-x-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 u-translate-y-1/2 -u-translate-x-1/2 w-64 h-64 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-6">
              <div className="p-4 bg-white/15 backdrop-blur-xl rounded-[1.5rem] shadow-inner border border-white/20 ring-1 ring-white/10">
                <Shield className="w-8 h-8 text-white animate-pulse" />
              </div>
              <div>
                <h3 className="text-3xl font-bold tracking-tight mb-1">
                  {language === 'ar' ? 'سجل التدقيق الشامل' : 'Comprehensive Audit Trail'}
                </h3>
                <div className="flex items-center gap-2 text-indigo-100/80">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <p className="text-sm font-medium">
                    {language === 'ar'
                      ? 'تتتبع جميع العمليات والتغييرات في النظام بدقة'
                      : 'Track all operations and changes in the system accurately'}
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 hover:bg-white/15 rounded-2xl transition-all duration-300 hover:rotate-90 ring-1 ring-white/10"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-6">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="flex-1 min-w-[400px]">
              <div className="relative group">
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors w-5 h-5" />
                <input
                  type="text"
                  placeholder={language === 'ar' ? "البحث في السجلات (رقم السجل، القيم، اسم الجهاز)..." : "Search logs (Record ID, Values, Device)..."}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pr-12 pl-4 py-4 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none text-slate-700 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <select
                  value={filterAction}
                  onChange={(e) => {
                    setFilterAction(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-6 py-2 bg-transparent border-none focus:ring-0 text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <option value="all">كل العمليات</option>
                  <option value="INSERT">إضافة</option>
                  <option value="UPDATE">تعديل</option>
                  <option value="DELETE">حذف نهائي</option>
                  <option value="SOFT_DELETE">حذف مؤقت</option>
                  <option value="APPROVE">تعميد</option>
                  <option value="LOGIN">تسجيل دخول</option>
                  <option value="PRINT">طباعة</option>
                  <option value="EXPORT">تصدير</option>
                </select>
                <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 self-center" />
                <select
                  value={filterTable}
                  onChange={(e) => {
                    setFilterTable(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-6 py-2 bg-transparent border-none focus:ring-0 text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <option value="all">كل الجداول</option>
                  {uniqueTables.map(table => (
                    <option key={table} value={table}>{getTableLabel(table)}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={exportToCSV}
                className="flex items-center gap-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-6 py-3.5 rounded-2xl border-2 border-slate-100 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-300 font-bold shadow-sm"
              >
                <Download className="w-5 h-5" />
                <span>تصدير CSV</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-4">
              <div className="bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-xl border border-indigo-100 dark:border-indigo-800">
                <span className="text-sm font-bold text-indigo-700 dark:text-indigo-400">إجمالي السجلات: {totalCount}</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-sm font-bold text-slate-600 dark:text-slate-400 tracking-wide uppercase">آخر تحديث: {new Date().toLocaleTimeString('ar-SA')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30 dark:bg-slate-900/30">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-indigo-100 rounded-full" />
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin" />
              </div>
              <p className="mt-4 text-slate-500 font-medium">
                {language === 'ar' ? 'جاري تحميل السجلات...' : 'Loading logs...'}
              </p>
            </div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-full mb-6">
                <Shield className="w-16 h-16 text-slate-300 dark:text-slate-600" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                {language === 'ar' ? 'لا توجد سجلات مطابقة' : 'No matching records'}
              </h4>
              <p className="text-slate-500 max-w-sm">
                {language === 'ar'
                  ? 'لم نجد أي عمليات تطابق معايير البحث الحالية.'
                  : 'We could not find any operations matching the current search criteria.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {logs.map((log) => (
                <div
                  key={log.auditId}
                  className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl p-6 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 cursor-pointer group hover:border-indigo-200 dark:hover:border-indigo-500/30"
                  onClick={() => setSelectedLog(log)}
                >
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <span className={`px-4 py-1.5 rounded-xl text-xs font-bold border-2 transition-colors ${getActionColor(log.actionType)}`}>
                          {getActionLabel(log.actionType)}
                        </span>
                        <span className="px-4 py-1.5 bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200/50 dark:border-slate-600/50">
                          {log.tableDisplayName || getTableLabel(log.tableName)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <User className="w-4 h-4 text-indigo-500" />
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{log.performedByUserName || 'نظام'}</span>
                        <span className="text-slate-300 mx-1">•</span>
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-medium text-slate-500">{formatDate(log.performedAt)}</span>
                      </div>

                      <p className="text-slate-600 dark:text-slate-400 font-medium text-sm leading-relaxed mb-4">
                        قام المستخدم <span className="font-bold text-slate-900 dark:text-white"> {log.performedByUserName || 'النظام'}</span>
                        بإجراء عملية <span className="font-bold text-indigo-600 dark:text-indigo-400">{getActionLabel(log.actionType)}</span>
                        على السجل رقم <span className="font-bold text-slate-900 dark:text-white">#{log.recordId}</span>
                        في <span className="font-bold text-slate-900 dark:text-white">{log.tableDisplayName || getTableLabel(log.tableName)}</span>
                        {log.tableDisplayName && <span className="text-[10px] text-slate-400 font-mono mr-1">({log.tableName})</span>}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-700/50">
                        {log.performedFromDevice && (
                          <span className="flex items-center gap-2">
                            🖥️ <span className="font-medium text-slate-500">{log.performedFromDevice}</span>
                          </span>
                        )}
                        {log.performedFromIP && (
                          <span className="flex items-center gap-2">
                            🌐 <span className="font-medium text-slate-500">{log.performedFromIP}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      className="p-4 bg-slate-50 dark:bg-slate-800 rounded-[1.25rem] group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 transition-all duration-300 border border-slate-100 dark:border-slate-700 group-hover:border-indigo-200 dark:group-hover:border-indigo-800"
                    >
                      <Eye className="w-6 h-6 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="border-t border-slate-100 dark:border-slate-800 p-6 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-2 px-6 py-3 bg-slate-100 dark:bg-slate-800 rounded-2xl hover:bg-indigo-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-slate-600 dark:text-slate-300"
              >
                <span>السابق</span>
              </button>

              <div className="flex items-center gap-2">
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  let pageNum = currentPage;
                  if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;

                  if (pageNum > 0 && pageNum <= totalPages) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-12 h-12 rounded-2xl font-bold transition-all duration-300 ${currentPage === pageNum
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 ring-4 ring-indigo-500/20'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                  return null;
                })}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 px-6 py-3 bg-slate-100 dark:bg-slate-800 rounded-2xl hover:bg-indigo-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-slate-600 dark:text-slate-300"
              >
                <span>التالي</span>
              </button>

              <span className="text-sm font-bold text-slate-400 ml-4">
                صفحة {currentPage} من {totalPages}
              </span>
            </div>
          </div>
        )}
      </div>

      {selectedLog && (
        <div
          className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col border border-white/20"
            onClick={e => e.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-6">
                  <div className={`p-5 rounded-[1.75rem] border-2 ${getActionColor(selectedLog.actionType)} bg-white/10 backdrop-blur-md shadow-2xl`}>
                    <Clock className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-3xl font-bold tracking-tight mb-2">تفاصيل العملية التدقيقية</h4>
                    <div className="flex items-center gap-3 text-slate-400">
                      <span className="px-3 py-1 bg-white/5 rounded-lg text-xs font-bold ring-1 ring-white/10 uppercase tracking-wider leading-relaxed">LOG ID #{selectedLog.auditId}</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-sm font-medium">{formatDate(selectedLog.performedAt)}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="p-4 hover:bg-white/10 rounded-2xl transition-all duration-300 hover:scale-110 active:scale-95 border border-white/5"
                >
                  <X className="w-7 h-7" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10">
              <div className="grid grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div className="group">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3 block">نوع العملية</label>
                    <div className="flex items-center gap-3">
                      <span className={`px-5 py-2.5 rounded-2xl text-sm font-black border-2 shadow-sm ${getActionColor(selectedLog.actionType)}`}>
                        {getActionLabel(selectedLog.actionType)}
                      </span>
                    </div>
                  </div>

                  <div className="group">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3 block">المستخدم المسؤول</label>
                    <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black">{selectedLog.performedByUserName?.charAt(0).toUpperCase() || 'S'}</div>
                      <div>
                        <p className="font-black text-slate-900 dark:text-white leading-none mb-1">{selectedLog.performedByUserName || 'نظام'}</p>
                        <p className="text-xs text-slate-500 font-bold">معرف المستخدم: {selectedLog.performedByUserId}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="group">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3 block">الجدول المتأثر</label>
                    <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                      <FileText className="w-5 h-5 text-indigo-500" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white leading-none mb-1">{selectedLog.tableDisplayName || getTableLabel(selectedLog.tableName)}</p>
                        <p className="text-[10px] text-slate-500 font-mono tracking-wider">{selectedLog.tableName}</p>
                      </div>
                    </div>
                  </div>

                  <div className="group">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-3 block">بيانات الاتصال</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-400 font-black uppercase mb-1">IP Address</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{selectedLog.performedFromIP || '-'}</p>
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-400 font-black uppercase mb-1">Device Name</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate">{selectedLog.performedFromDevice || '-'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-slate-900 rounded-[2rem] border border-slate-800 shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-3 opacity-20 pointer-events-none uppercase tracking-tighter font-black text-6xl text-white/5">RECORD ID</div>
                  <label className="text-xs font-black text-indigo-400 uppercase tracking-[0.2em] mb-4 block relative z-10">معرف السجل</label>
                  <p className="text-2xl font-black text-white tracking-widest relative z-10">#{selectedLog.recordId}</p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block">البيانات السابقة</label>
                    <div className="min-h-[150px]">
                      {renderDataValue(selectedLog.oldValues)}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-indigo-500/80 uppercase tracking-[0.2em] block">البيانات الجديدة</label>
                    <div className="min-h-[150px]">
                      {renderDataValue(selectedLog.newValues)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
