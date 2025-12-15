import React, { useState, useEffect } from 'react';
import { X, Search, Filter, Calendar, User, FileText, Eye, Download, Clock, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuditLog {
  id: string;
  user_email: string;
  action: string;
  table_name: string;
  record_id: string;
  old_data: any;
  new_data: any;
  module: string;
  description: string;
  created_at: string;
}

interface AuditLogViewerProps {
  onClose: () => void;
}

export function AuditLogViewer({ onClose }: AuditLogViewerProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [filterTable, setFilterTable] = useState('all');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const logsPerPage = 15;

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch =
      log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.table_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = filterAction === 'all' || log.action === filterAction;
    const matchesTable = filterTable === 'all' || log.table_name === filterTable;

    return matchesSearch && matchesAction && matchesTable;
  });

  const totalPages = Math.ceil(filteredLogs.length / logsPerPage);
  const startIndex = (currentPage - 1) * logsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + logsPerPage);

  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      insert: 'bg-green-100 text-green-800 border-green-200',
      update: 'bg-blue-100 text-blue-800 border-blue-200',
      delete: 'bg-red-100 text-red-800 border-red-200',
      login: 'bg-purple-100 text-purple-800 border-purple-200',
      logout: 'bg-gray-100 text-gray-800 border-gray-200',
      view: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      export: 'bg-amber-100 text-amber-800 border-amber-200'
    };
    return colors[action] || 'bg-gray-100 text-gray-800';
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      insert: 'إضافة',
      update: 'تعديل',
      delete: 'حذف',
      login: 'تسجيل دخول',
      logout: 'تسجيل خروج',
      view: 'عرض',
      export: 'تصدير'
    };
    return labels[action] || action;
  };

  const getTableLabel = (tableName: string) => {
    const labels: Record<string, string> = {
      products: 'المنتجات',
      customers: 'العملاء',
      suppliers: 'الموردين',
      invoices: 'الفواتير',
      payments: 'المدفوعات',
      sales: 'المبيعات',
      purchases: 'المشتريات'
    };
    return labels[tableName] || tableName;
  };

  const formatDate = (dateString: string) => {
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
    const headers = 'الوقت,المستخدم,العملية,الجدول,الوصف\n';
    const rows = filteredLogs.map(log =>
      `${formatDate(log.created_at)},${log.user_email},${getActionLabel(log.action)},${getTableLabel(log.table_name)},${log.description}`
    ).join('\n');

    const csv = headers + rows;
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const uniqueTables = Array.from(new Set(logs.map(log => log.table_name).filter(Boolean)));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">سجل التدقيق الشامل</h3>
                <p className="text-sm opacity-90">تتبع جميع العمليات في النظام</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 border-b border-gray-200 space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="البحث في السجلات..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pr-12 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            <select
              value={filterAction}
              onChange={(e) => {
                setFilterAction(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">كل العمليات</option>
              <option value="insert">إضافة</option>
              <option value="update">تعديل</option>
              <option value="delete">حذف</option>
              <option value="login">تسجيل دخول</option>
              <option value="export">تصدير</option>
            </select>

            <select
              value={filterTable}
              onChange={(e) => {
                setFilterTable(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">كل الجداول</option>
              {uniqueTables.map(table => (
                <option key={table} value={table}>{getTableLabel(table)}</option>
              ))}
            </select>

            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-3 rounded-lg hover:shadow-lg transition-all"
            >
              <Download className="w-5 h-5" />
              <span>تصدير</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>إجمالي السجلات: {filteredLogs.length}</span>
            <span>آخر تحديث: الآن</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : paginatedLogs.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">لا توجد سجلات</p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedLogs.map((log) => (
                <div
                  key={log.id}
                  className="border-2 border-gray-200 rounded-xl p-4 hover:shadow-md transition-all cursor-pointer hover:border-purple-300"
                  onClick={() => setSelectedLog(log)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${getActionColor(log.action)}`}>
                          {getActionLabel(log.action)}
                        </span>
                        <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">
                          {getTableLabel(log.table_name)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 font-medium">{log.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {log.user_email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(log.created_at)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLog(log);
                      }}
                      className="p-2 hover:bg-purple-50 rounded-lg transition-colors"
                    >
                      <Eye className="w-5 h-5 text-purple-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                السابق
              </button>
              <span className="px-4 py-2 bg-purple-100 text-purple-800 rounded-lg font-medium">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                التالي
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-xl font-bold text-gray-900">تفاصيل السجل</h4>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">العملية</label>
                  <p className="mt-1">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${getActionColor(selectedLog.action)}`}>
                      {getActionLabel(selectedLog.action)}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">الجدول</label>
                  <p className="mt-1 font-medium">{getTableLabel(selectedLog.table_name)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">المستخدم</label>
                  <p className="mt-1 font-medium">{selectedLog.user_email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">الوقت</label>
                  <p className="mt-1 font-medium">{formatDate(selectedLog.created_at)}</p>
                </div>
              </div>

              {selectedLog.old_data && (
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-2 block">البيانات القديمة</label>
                  <pre className="bg-red-50 border border-red-200 rounded-lg p-4 text-xs overflow-x-auto">
                    {JSON.stringify(selectedLog.old_data, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.new_data && (
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-2 block">البيانات الجديدة</label>
                  <pre className="bg-green-50 border border-green-200 rounded-lg p-4 text-xs overflow-x-auto">
                    {JSON.stringify(selectedLog.new_data, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
