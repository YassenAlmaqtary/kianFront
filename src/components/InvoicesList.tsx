import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Eye, Calendar, User, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { InvoiceViewer } from './InvoiceViewer';
import { useAuth } from '../contexts/AuthContext';
import { branchesApi, erpCustomersApi, salesInvoiceApi, type Branch } from '../lib/api';

interface InvoicesListProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  type: 'sale' | 'purchase';
  onViewSaleInvoice?: (invoiceId: number) => void;
}

interface Invoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  customer_id?: string;
  supplier_id?: string;
  customer_name?: string;
  supplier_name?: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  payment_status: string;
  notes?: string;
  created_at: string;
  /** فواتير الخادم (ERP) — عرض التفاصيل عبر Supabase غير متاح */
  source?: 'erp' | 'supabase';
}

export function InvoicesList({ language, isDarkMode, type, onViewSaleInvoice }: InvoicesListProps) {
  const { selectedBranch } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  /** فواتير مشتريات — حالة الدفع (Supabase) */
  const [statusFilter, setStatusFilter] = useState<string>('all');
  /** فواتير مبيعات API — بدون المعامل = كل الحالات؛ 2 = مرحّلة فقط */
  const [erpStatusScope, setErpStatusScope] = useState<'all' | 'posted'>('all');
  /**
   * فواتير مبيعات — تصفية الفرع لـ GET /SalesInvoice:
   * `all` بدون branchId (الافتراضي) | `session` فرع الجلسة | `b:{id}` فرع من قائمة /Branches
   */
  const [erpBranchFilterKey, setErpBranchFilterKey] = useState<string>('all');
  const [branchesForFilter, setBranchesForFilter] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null);

  const loadPurchaseInvoices = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customers (name),
        suppliers (name)
      `)
      .eq('invoice_type', 'purchase')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const formattedInvoices = data.map((inv) => ({
        ...inv,
        customer_name: inv.customers?.name,
        supplier_name: inv.suppliers?.name,
        source: 'supabase' as const,
      }));
      setInvoices(formattedInvoices);
    } else {
      setInvoices([]);
    }
    setLoading(false);
  }, []);

  const resolveSalesInvoiceBranchId = useCallback((): number | undefined => {
    if (erpBranchFilterKey === 'all') return undefined;
    if (erpBranchFilterKey === 'session') {
      return selectedBranch?.branchId != null ? selectedBranch.branchId : undefined;
    }
    if (erpBranchFilterKey.startsWith('b:')) {
      const n = Number(erpBranchFilterKey.slice(2));
      return Number.isFinite(n) && n > 0 ? n : undefined;
    }
    return undefined;
  }, [erpBranchFilterKey, selectedBranch?.branchId]);

  const loadSalesInvoicesFromApi = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const params: { status?: number; branchId?: number } = {};
      if (erpStatusScope === 'posted') {
        params.status = 2;
      }
      const bid = resolveSalesInvoiceBranchId();
      if (bid != null) {
        params.branchId = bid;
      }

      const [list, customers] = await Promise.all([
        salesInvoiceApi.list(params),
        erpCustomersApi.getAll().catch(() => []),
      ]);

      const nameById = new Map<number, string>();
      for (const c of customers) {
        nameById.set(c.customerId, c.customerName || c.customerNameEn || String(c.customerId));
      }

      const mapped: Invoice[] = list.map((row) => ({
        id: String(row.invoiceId),
        invoice_number: row.invoiceNo,
        invoice_date: row.invoiceDate,
        customer_id: String(row.customerId),
        customer_name: nameById.get(row.customerId) ?? `#${row.customerId}`,
        subtotal: row.netAmount,
        discount_amount: 0,
        tax_amount: 0,
        total_amount: row.netAmount,
        payment_status: row.status === 2 ? 'posted' : `status_${row.status}`,
        notes: '',
        created_at: row.invoiceDate,
        source: 'erp',
      }));

      setInvoices(mapped);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'فشل تحميل الفواتير';
      setLoadError(msg);
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [erpStatusScope, resolveSalesInvoiceBranchId]);

  useEffect(() => {
    if (type !== 'sale') return;
    let cancelled = false;
    void branchesApi
      .getAll()
      .then((list) => {
        if (!cancelled) setBranchesForFilter(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (!cancelled) setBranchesForFilter([]);
      });
    return () => {
      cancelled = true;
    };
  }, [type]);

  const salesBranchSelectOptions = useMemo(() => {
    const map = new Map<number, Branch>();
    for (const b of branchesForFilter) {
      const id = b.branchId ?? b.id;
      if (Number.isFinite(id) && id > 0 && !map.has(id)) {
        map.set(id, b);
      }
    }
    return [...map.entries()].sort((a, b) =>
      (a[1].branchName || '').localeCompare(b[1].branchName || '', language === 'ar' ? 'ar' : 'en')
    );
  }, [branchesForFilter, language]);

  const filterInvoices = useCallback(() => {
    let filtered = [...invoices];

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (inv) =>
          inv.invoice_number.toLowerCase().includes(q) ||
          (inv.customer_name && inv.customer_name.toLowerCase().includes(q)) ||
          (inv.supplier_name && inv.supplier_name.toLowerCase().includes(q))
      );
    }

    if (type === 'purchase' && statusFilter !== 'all') {
      filtered = filtered.filter((inv) => inv.payment_status === statusFilter);
    }

    setFilteredInvoices(filtered);
  }, [invoices, searchTerm, statusFilter, type]);

  useEffect(() => {
    if (type === 'sale') {
      void loadSalesInvoicesFromApi();
    } else {
      void loadPurchaseInvoices();
    }
  }, [type, loadSalesInvoicesFromApi, loadPurchaseInvoices]);

  useEffect(() => {
    filterInvoices();
  }, [filterInvoices]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-emerald-100 text-emerald-700 border-emerald-300';
      case 'posted':
        return 'bg-teal-100 text-teal-800 border-teal-300';
      case 'unpaid':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'partial':
        return 'bg-amber-100 text-amber-700 border-amber-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    if (status.startsWith('status_')) {
      const n = status.slice('status_'.length);
      return language === 'ar' ? `حالة ${n}` : `Status ${n}`;
    }
    if (language === 'ar') {
      switch (status) {
        case 'paid':
          return 'مدفوع';
        case 'posted':
          return 'مرحّلة';
        case 'unpaid':
          return 'غير مدفوع';
        case 'partial':
          return 'مدفوع جزئياً';
        default:
          return status;
      }
    }
    switch (status) {
      case 'paid':
        return 'Paid';
      case 'posted':
        return 'Posted';
      case 'unpaid':
        return 'Unpaid';
      case 'partial':
        return 'Partial';
      default:
        return status;
    }
  };

  if (selectedInvoice) {
    return (
      <InvoiceViewer
        invoiceId={selectedInvoice}
        language={language}
        isDarkMode={isDarkMode}
        onClose={() => setSelectedInvoice(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-gray-900">
          {type === 'sale'
            ? (language === 'ar' ? '📋 فواتير المبيعات' : '📋 Sales Invoices')
            : (language === 'ar' ? '📋 فواتير المشتريات' : '📋 Purchase Invoices')
          }
        </h2>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-200">
        {loadError && type === 'sale' && (
          <div
            className="mb-4 rounded-xl border-2 border-red-200 bg-red-50 px-4 py-3 text-red-800 font-semibold"
            role="alert"
          >
            {loadError}
          </div>
        )}

        <div
          className={`grid grid-cols-1 gap-4 mb-6 ${type === 'sale' ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}
        >
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={language === 'ar' ? 'ابحث برقم الفاتورة أو اسم العميل...' : 'Search by invoice number or customer...'}
                className="w-full pr-10 pl-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none text-lg font-semibold"
              />
            </div>
          </div>

          {type === 'sale' ? (
            <>
              <div>
                <select
                  value={erpStatusScope}
                  onChange={(e) => setErpStatusScope(e.target.value as 'all' | 'posted')}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none text-lg font-semibold"
                  title={language === 'ar' ? 'بدون اختيار مرحّلة: جميع الحالات من الخادم' : 'All statuses from API unless Posted selected'}
                >
                  <option value="all">{language === 'ar' ? 'كل الحالات' : 'All statuses'}</option>
                  <option value="posted">{language === 'ar' ? 'المرحّلة فقط' : 'Posted only'}</option>
                </select>
              </div>
              <div>
                <select
                  value={erpBranchFilterKey}
                  onChange={(e) => setErpBranchFilterKey(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none text-lg font-semibold"
                  title={
                    language === 'ar'
                      ? 'قائمة الفروع من API الفروع؛ «جميع الفروع» لا يرسل branchId'
                      : 'Branches from /Branches API; «All» omits branchId'
                  }
                >
                  <option value="all">{language === 'ar' ? 'جميع الفروع' : 'All branches'}</option>
                  <option value="session">
                    {language === 'ar' ? 'فرع الجلسة الحالية' : 'Current session branch'}
                  </option>
                  {salesBranchSelectOptions.map(([branchId, b]) => (
                    <option key={branchId} value={`b:${branchId}`}>
                      {b.branchName || `#${branchId}`}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:outline-none text-lg font-semibold"
              >
                <option value="all">{language === 'ar' ? 'كل الحالات' : 'All Status'}</option>
                <option value="paid">{language === 'ar' ? 'مدفوع' : 'Paid'}</option>
                <option value="unpaid">{language === 'ar' ? 'غير مدفوع' : 'Unpaid'}</option>
                <option value="partial">{language === 'ar' ? 'مدفوع جزئياً' : 'Partial'}</option>
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <span className="text-4xl opacity-50">📄</span>
            </div>
            <p className="text-gray-500 font-semibold text-lg">
              {language === 'ar' ? 'لا توجد فواتير' : 'No invoices found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <th className="px-4 py-4 text-right text-sm font-black border-r border-white/20">
                    {language === 'ar' ? 'رقم الفاتورة' : 'Invoice #'}
                  </th>
                  <th className="px-4 py-4 text-right text-sm font-black border-r border-white/20">
                    {language === 'ar' ? 'التاريخ' : 'Date'}
                  </th>
                  <th className="px-4 py-4 text-right text-sm font-black border-r border-white/20">
                    {type === 'sale'
                      ? (language === 'ar' ? 'العميل' : 'Customer')
                      : (language === 'ar' ? 'المورد' : 'Supplier')
                    }
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-black border-r border-white/20">
                    {language === 'ar' ? 'الإجمالي' : 'Total'}
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-black border-r border-white/20">
                    {language === 'ar' ? 'طريقة الدفع' : 'Payment'}
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-black border-r border-white/20">
                    {language === 'ar' ? 'الحالة' : 'Status'}
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-black">
                    {language === 'ar' ? 'الإجراءات' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-gray-200 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-colors"
                  >
                    <td className="px-4 py-4 border-r border-gray-200">
                      <span className="font-black text-indigo-600 text-lg">{invoice.invoice_number}</span>
                    </td>
                    <td className="px-4 py-4 text-right border-r border-gray-200">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="font-semibold text-gray-700">
                          {new Date(invoice.invoice_date).toLocaleDateString('ar-SA')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right border-r border-gray-200">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <span className="font-bold text-gray-900">
                          {invoice.customer_name || invoice.supplier_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center border-r border-gray-200">
                      <span className="font-black text-emerald-600 text-lg">
                        {invoice.total_amount.toLocaleString()} ر.س
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center border-r border-gray-200">
                      {invoice.source === 'erp' ? (
                        <span className="text-sm font-semibold text-gray-400">—</span>
                      ) : (
                        <span className="text-sm font-semibold text-gray-600">
                          {invoice.payment_status === 'paid'
                            ? language === 'ar'
                              ? 'نقدي/بطاقة'
                              : 'Cash/Card'
                            : language === 'ar'
                              ? 'آجل'
                              : 'Credit'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center border-r border-gray-200">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-black border-2 ${getStatusColor(invoice.payment_status)}`}>
                        {getStatusText(invoice.payment_status)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          disabled={invoice.source === 'erp' && !onViewSaleInvoice}
                          onClick={() => {
                            if (invoice.source === 'erp') {
                              const idNum = Number(invoice.id);
                              if (onViewSaleInvoice && Number.isFinite(idNum) && idNum > 0) {
                                onViewSaleInvoice(idNum);
                              }
                              return;
                            }
                            setSelectedInvoice(invoice.id);
                          }}
                          title={
                            invoice.source === 'erp'
                              ? language === 'ar'
                                ? onViewSaleInvoice
                                  ? 'عرض تفاصيل فاتورة المبيعات'
                                  : 'عرض التفاصيل يتطلب ربطاً لاحقاً بخادم الفاتورة'
                                : onViewSaleInvoice
                                  ? 'View sales invoice details'
                                  : 'Detail view not linked to ERP yet'
                              : undefined
                          }
                          className={`px-3 py-2 rounded-lg font-bold transition-all shadow-lg flex items-center gap-2 ${
                            invoice.source === 'erp' && !onViewSaleInvoice
                              ? 'cursor-not-allowed opacity-45 bg-gray-400 text-white'
                              : 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:from-indigo-600 hover:to-purple-600'
                          }`}
                        >
                          <Eye className="w-4 h-4" />
                          {language === 'ar' ? 'عرض' : 'View'}
                        </button>
                        <button
                          type="button"
                          disabled={invoice.source === 'erp'}
                          onClick={() => invoice.source !== 'erp' && setSelectedInvoice(invoice.id)}
                          title={
                            invoice.source === 'erp'
                              ? language === 'ar'
                                ? 'غير متاح لفواتير الخادم'
                                : 'Not available for ERP invoices'
                              : language === 'ar'
                                ? 'تحميل PDF'
                                : 'Download PDF'
                          }
                          className={`px-3 py-2 rounded-lg font-bold transition-all shadow-lg flex items-center gap-2 ${
                            invoice.source === 'erp'
                              ? 'cursor-not-allowed opacity-45 bg-gray-400 text-white'
                              : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600'
                          }`}
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
