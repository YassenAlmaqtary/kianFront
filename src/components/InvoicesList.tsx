import React, { useState, useEffect } from 'react';
import { Search, Eye, Printer, Download, Calendar, DollarSign, User, Filter, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { InvoiceViewer } from './InvoiceViewer';

interface InvoicesListProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  type: 'sale' | 'purchase';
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
}

export function InvoicesList({ language, isDarkMode, type }: InvoicesListProps) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null);

  useEffect(() => {
    loadInvoices();
  }, [type]);

  useEffect(() => {
    filterInvoices();
  }, [searchTerm, statusFilter, invoices]);

  const loadInvoices = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customers (name),
        suppliers (name)
      `)
      .eq('invoice_type', type)
      .order('created_at', { ascending: false });

    if (!error && data) {
      const formattedInvoices = data.map(inv => ({
        ...inv,
        customer_name: inv.customers?.name,
        supplier_name: inv.suppliers?.name
      }));
      setInvoices(formattedInvoices);
    }

    setLoading(false);
  };

  const filterInvoices = () => {
    let filtered = [...invoices];

    if (searchTerm) {
      filtered = filtered.filter(inv =>
        inv.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inv.customer_name && inv.customer_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (inv.supplier_name && inv.supplier_name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(inv => inv.payment_status === statusFilter);
    }

    setFilteredInvoices(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-emerald-100 text-emerald-700 border-emerald-300';
      case 'unpaid': return 'bg-red-100 text-red-700 border-red-300';
      case 'partial': return 'bg-amber-100 text-amber-700 border-amber-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    if (language === 'ar') {
      switch (status) {
        case 'paid': return 'مدفوع';
        case 'unpaid': return 'غير مدفوع';
        case 'partial': return 'مدفوع جزئياً';
        default: return status;
      }
    } else {
      switch (status) {
        case 'paid': return 'Paid';
        case 'unpaid': return 'Unpaid';
        case 'partial': return 'Partial';
        default: return status;
      }
    }
  };

  const getPaymentMethodText = (method: string) => {
    if (language === 'ar') {
      switch (method) {
        case 'cash': return 'نقدي';
        case 'card': return 'بطاقة';
        case 'bank_transfer': return 'تحويل بنكي';
        case 'credit': return 'آجل';
        default: return method;
      }
    } else {
      switch (method) {
        case 'cash': return 'Cash';
        case 'card': return 'Card';
        case 'bank_transfer': return 'Bank Transfer';
        case 'credit': return 'Credit';
        default: return method;
      }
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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
                      <span className="text-sm font-semibold text-gray-600">
                        {invoice.payment_status === 'paid' ? (language === 'ar' ? 'نقدي/بطاقة' : 'Cash/Card') : (language === 'ar' ? 'آجل' : 'Credit')}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center border-r border-gray-200">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-black border-2 ${getStatusColor(invoice.payment_status)}`}>
                        {getStatusText(invoice.payment_status)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedInvoice(invoice.id)}
                          className="px-3 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg font-bold hover:from-indigo-600 hover:to-purple-600 transition-all shadow-lg flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          {language === 'ar' ? 'عرض' : 'View'}
                        </button>
                        <button
                          onClick={() => setSelectedInvoice(invoice.id)}
                          className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg font-bold hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg flex items-center gap-2"
                          title={language === 'ar' ? 'تحميل PDF' : 'Download PDF'}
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
