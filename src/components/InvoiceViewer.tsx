import React, { useState, useEffect } from 'react';
import { X, Printer, Download, ArrowLeft, Phone, Mail, MapPin, Building2, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { generateQRCodeImage } from '../utils/zatcaQRCode';

interface InvoiceViewerProps {
  invoiceId: string;
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose: () => void;
}

interface InvoiceData {
  id: string;
  invoice_number: string;
  invoice_date: string;
  customer_id?: string;
  supplier_id?: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  payment_status: string;
  notes?: string;
  invoice_type: 'sale' | 'purchase';
  customer?: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    tax_number?: string;
  };
  supplier?: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    tax_number?: string;
  };
  items: Array<{
    product_id: string;
    product_name?: string;
    quantity: number;
    unit_price: number;
    discount_rate: number;
    tax_rate: number;
    total: number;
  }>;
}

export function InvoiceViewer({ invoiceId, language, isDarkMode, onClose }: InvoiceViewerProps) {
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [qrCode, setQrCode] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvoice();
  }, [invoiceId]);

  const loadInvoice = async () => {
    setLoading(true);

    try {
      const { data: invoiceData, error: invoiceError } = await supabase
        .from('invoices')
        .select('*')
        .eq('id', invoiceId)
        .single();

      if (invoiceError) {
        console.error('Error loading invoice:', invoiceError);
        setLoading(false);
        return;
      }

      if (!invoiceData) {
        setLoading(false);
        return;
      }

      let customerData = null;
      let supplierData = null;

      if (invoiceData.customer_id) {
        const { data } = await supabase
          .from('customers')
          .select('name, phone, email, address, tax_number')
          .eq('id', invoiceData.customer_id)
          .maybeSingle();
        customerData = data;
      }

      if (invoiceData.supplier_id) {
        const { data } = await supabase
          .from('suppliers')
          .select('name, phone, email, address, tax_number')
          .eq('id', invoiceData.supplier_id)
          .maybeSingle();
        supplierData = data;
      }

      const { data: items } = await supabase
        .from('invoice_items')
        .select(`
          product_id,
          quantity,
          unit_price,
          discount_rate,
          tax_rate,
          total,
          products (name)
        `)
        .eq('invoice_id', invoiceId);

      const invoiceWithDetails = {
        ...invoiceData,
        customer: customerData,
        supplier: supplierData,
        items: (items || []).map(item => ({
          product_id: item.product_id,
          product_name: item.products?.name,
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount_rate: item.discount_rate,
          tax_rate: item.tax_rate,
          total: item.total,
        })),
      };

      setInvoice(invoiceWithDetails);

      const qrCodeData = await generateQRCodeImage(
        'KAYAN Modern Creative',
        '310122393500003',
        invoiceData.invoice_date,
        invoiceData.total_amount.toString(),
        invoiceData.tax_amount.toString()
      );
      setQrCode(qrCodeData);

    } catch (error) {
      console.error('Error loading invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    document.title = `Invoice_${invoice?.invoice_number || 'N/A'}`;
    window.print();
  };

  const handleDownloadPDF = () => {
    handlePrint();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50">
        <div className="bg-white rounded-3xl p-12 shadow-2xl">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xl font-bold text-gray-700">
              {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50">
        <div className="bg-white rounded-3xl p-10 shadow-2xl text-center max-w-md">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <p className="text-red-600 font-bold text-2xl mb-6">
            {language === 'ar' ? 'لم يتم العثور على الفاتورة' : 'Invoice not found'}
          </p>
          <button
            onClick={onClose}
            className="px-8 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl font-bold hover:from-gray-700 hover:to-gray-800 transition-all shadow-lg"
          >
            {language === 'ar' ? 'رجوع' : 'Back'}
          </button>
        </div>
      </div>
    );
  }

  const customer = invoice.customer || invoice.supplier;

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #invoice-print-area, #invoice-print-area * {
            visibility: visible;
          }
          #invoice-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 210mm;
            padding: 0;
          }
          .no-print {
            display: none !important;
          }
        }

        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
      `}</style>

      <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-start justify-center z-50 p-4 overflow-y-auto no-print">
        <div className="bg-white w-full max-w-[1100px] my-4 rounded-2xl shadow-2xl flex flex-col">
          <div className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 animate-gradient p-5 text-white flex items-center justify-between rounded-t-2xl no-print">
            <div className="flex items-center gap-4">
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-all hover:scale-110"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h3 className="text-2xl font-black">
                  {invoice.type === 'sale'
                    ? (language === 'ar' ? 'فاتورة مبيعات' : 'Sales Invoice')
                    : (language === 'ar' ? 'فاتورة مشتريات' : 'Purchase Invoice')}
                </h3>
                <p className="text-sm opacity-90 font-medium">#{invoice.invoice_number}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDownloadPDF}
                className="px-5 py-2.5 bg-white/20 hover:bg-white/30 rounded-xl font-bold transition-all flex items-center gap-2 hover:scale-105"
              >
                <Download className="w-5 h-5" />
                {language === 'ar' ? 'تحميل PDF' : 'Download PDF'}
              </button>
              <button
                onClick={handlePrint}
                className="px-5 py-2.5 bg-white/20 hover:bg-white/30 rounded-xl font-bold transition-all flex items-center gap-2 hover:scale-105"
              >
                <Printer className="w-5 h-5" />
                {language === 'ar' ? 'طباعة' : 'Print'}
              </button>
              <button onClick={onClose} className="p-2.5 hover:bg-white/20 rounded-xl transition-all hover:scale-110">
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-8 bg-gradient-to-br from-gray-50 to-white">
            <div id="invoice-print-area" className="bg-white max-w-[210mm] mx-auto shadow-2xl rounded-2xl overflow-hidden">
              <div className="relative bg-white min-h-[297mm]">

                {/* Top Decorative Border */}
                <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-500"></div>

                {/* Watermark */}
                <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                  <div className="text-9xl font-black text-gray-400 rotate-[-45deg]">KAYAN</div>
                </div>

                <div className="relative z-10">

                  {/* Elite Header */}
                  <div className="relative bg-gradient-to-br from-slate-50 via-white to-blue-50 px-12 pt-16 pb-12">
                    <div className="grid grid-cols-3 gap-10 items-start">

                      {/* Logo Section */}
                      <div className="flex justify-start">
                        <div className="bg-white rounded-3xl p-8 shadow-2xl border-4 border-blue-100 transform hover:scale-105 transition-transform">
                          <img
                            src="/dashboard-preview-2.png"
                            alt="KAYAN Logo"
                            className="w-36 h-36 object-contain"
                          />
                        </div>
                      </div>

                      {/* Company Branding */}
                      <div className="text-center space-y-4">
                        <div className="inline-block">
                          <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-600 tracking-wider mb-2">
                            KAYAN
                          </h1>
                          <div className="h-1.5 bg-gradient-to-r from-transparent via-blue-600 to-transparent rounded-full"></div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xl font-bold text-gray-700 tracking-wide">
                            Modern Creative
                          </p>
                          <p className="text-base text-gray-600 font-semibold" dir="rtl">
                            شركة كيان الإبداعية الحديثة
                          </p>
                        </div>
                      </div>

                      {/* Invoice Badge */}
                      <div className="flex justify-end">
                        <div className="bg-gradient-to-br from-blue-600 to-cyan-600 text-white rounded-2xl p-7 shadow-2xl border-4 border-blue-200 min-w-[200px]">
                          <div className="space-y-4">
                            <div className="text-center">
                              <div className="inline-block bg-white/20 rounded-lg px-4 py-2 mb-3">
                                <FileText className="w-6 h-6 mx-auto" />
                              </div>
                              <p className="text-xs font-bold tracking-widest uppercase opacity-90 mb-2">
                                {language === 'ar' ? 'فاتورة' : 'Invoice'}
                              </p>
                              <h2 className="text-3xl font-black tracking-tight">
                                #{invoice.invoice_number}
                              </h2>
                            </div>
                            <div className="h-px bg-white/30"></div>
                            <div className="text-center">
                              <p className="text-xs font-bold tracking-widest uppercase opacity-90 mb-2">
                                {language === 'ar' ? 'التاريخ' : 'Date'}
                              </p>
                              <p className="text-lg font-bold">
                                {new Date(invoice.invoice_date).toLocaleDateString('en-GB', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-12 py-10">

                    {/* Client & Company Info Cards */}
                    <div className="mb-10 grid grid-cols-2 gap-8">

                      {/* Bill To Card */}
                      <div className="bg-gradient-to-br from-blue-50 via-white to-cyan-50 rounded-2xl p-7 shadow-xl border-2 border-blue-200 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 rounded-bl-full opacity-20"></div>
                        <div className="relative">
                          <div className="flex items-center gap-3 mb-5">
                            <div className="bg-blue-600 p-2.5 rounded-xl">
                              <Building2 className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-blue-700 font-black text-sm uppercase tracking-widest">
                              {language === 'ar' ? 'الفاتورة إلى' : 'Bill To'}
                            </h3>
                          </div>
                          <div className="space-y-3">
                            <p className="text-2xl font-black text-gray-900">{customer?.name || 'Company Name'}</p>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <p className="text-gray-700 font-medium">{customer?.address || '123 Address Street, City'}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                <p className="text-gray-800 font-semibold">{customer?.phone || '+966 50 000 0000'}</p>
                              </div>
                              {customer?.email && (
                                <div className="flex items-center gap-2">
                                  <Mail className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                  <p className="text-gray-800 font-semibold">{customer.email}</p>
                                </div>
                              )}
                            </div>
                            {customer?.tax_number && (
                              <div className="mt-4 pt-4 border-t-2 border-blue-100">
                                <p className="text-xs text-gray-600">
                                  <span className="font-bold text-gray-800">VAT #:</span> {customer.tax_number}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Company Info Card */}
                      <div className="bg-gradient-to-br from-cyan-50 via-white to-teal-50 rounded-2xl p-7 shadow-xl border-2 border-cyan-200 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-200 rounded-br-full opacity-20"></div>
                        <div className="relative">
                          <div className="flex items-center gap-3 mb-5">
                            <div className="bg-cyan-600 p-2.5 rounded-xl">
                              <Building2 className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-cyan-700 font-black text-sm uppercase tracking-widest">
                              {language === 'ar' ? 'تفاصيل الشركة' : 'Company Details'}
                            </h3>
                          </div>
                          <div className="space-y-3">
                            <p className="text-2xl font-black text-gray-900">KAYAN</p>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-cyan-600 mt-0.5 flex-shrink-0" />
                                <p className="text-gray-700 font-medium">Jeddah, Saudi Arabia</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-cyan-600 flex-shrink-0" />
                                <p className="text-gray-800 font-semibold">+966 50 123 4567</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-cyan-600 flex-shrink-0" />
                                <p className="text-gray-800 font-semibold">info@kayan.com.sa</p>
                              </div>
                            </div>
                            <div className="mt-4 pt-4 border-t-2 border-cyan-100">
                              <p className="text-xs text-gray-600">
                                <span className="font-bold text-gray-800">VAT #:</span> 310122393500003
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Premium Items Table */}
                    <div className="mb-10">
                      <div className="overflow-hidden shadow-2xl rounded-2xl border-4 border-blue-100">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-600 text-white">
                              <th className="py-5 px-4 text-center font-black text-xs uppercase tracking-widest">#</th>
                              <th className="py-5 px-4 text-left font-black text-xs uppercase tracking-widest">
                                {language === 'ar' ? 'البيان' : 'Description'}
                              </th>
                              <th className="py-5 px-3 text-center font-black text-xs uppercase tracking-widest whitespace-nowrap">
                                {language === 'ar' ? 'السعر قبل الضريبة' : 'Price Before Tax'}
                              </th>
                              <th className="py-5 px-3 text-center font-black text-xs uppercase tracking-widest">
                                {language === 'ar' ? 'الكمية' : 'Qty'}
                              </th>
                              <th className="py-5 px-3 text-center font-black text-xs uppercase tracking-widest whitespace-nowrap">
                                {language === 'ar' ? 'السعر شامل الضريبة' : 'Price Inc. Tax'}
                              </th>
                              <th className="py-5 px-3 text-center font-black text-xs uppercase tracking-widest">
                                {language === 'ar' ? 'الضريبة' : 'Tax'}
                              </th>
                              <th className="py-5 px-4 text-right font-black text-xs uppercase tracking-widest">
                                {language === 'ar' ? 'الإجمالي' : 'Total'}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white">
                            {invoice.items.map((item, index) => {
                              const priceBeforeTax = item.unit_price || 0;
                              const taxRate = item.tax_rate || 0;
                              const priceWithTax = priceBeforeTax * (1 + taxRate / 100);
                              const taxAmount = (item.total || 0) * (taxRate / (100 + taxRate));

                              return (
                                <tr
                                  key={index}
                                  className={`border-b-2 border-gray-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 transition-all ${
                                    index % 2 === 0 ? 'bg-slate-50/50' : 'bg-white'
                                  }`}
                                >
                                  <td className="py-5 px-4 text-center">
                                    <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-600 text-white text-sm font-black rounded-xl shadow-lg">
                                      {index + 1}
                                    </div>
                                  </td>
                                  <td className="py-5 px-4">
                                    <div className="font-bold text-gray-900 text-base mb-1">
                                      {item.product_name || 'Service Name'}
                                    </div>
                                    {item.product_id && (
                                      <div className="text-xs text-gray-500 font-semibold">
                                        SKU: {item.product_id}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-5 px-3 text-center">
                                    <div className="font-bold text-gray-800 text-base" dir="rtl">
                                      ﷼{priceBeforeTax.toFixed(2)}
                                    </div>
                                  </td>
                                  <td className="py-5 px-3 text-center">
                                    <span className="inline-block bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-black px-4 py-2 rounded-xl shadow-lg text-base">
                                      {item.quantity?.toFixed(0) || '0'}
                                    </span>
                                  </td>
                                  <td className="py-5 px-3 text-center">
                                    <div className="font-bold text-gray-800 text-base" dir="rtl">
                                      ﷼{priceWithTax.toFixed(2)}
                                    </div>
                                  </td>
                                  <td className="py-5 px-3 text-center">
                                    <div className="font-bold text-cyan-700 text-base" dir="rtl">
                                      ﷼{taxAmount.toFixed(2)}
                                    </div>
                                  </td>
                                  <td className="py-5 px-4 text-right">
                                    <div className="font-black text-blue-900 text-lg" dir="rtl">
                                      ﷼{(item.total || 0).toFixed(2)}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Summary Section */}
                    <div className="grid grid-cols-5 gap-8 mb-10">

                      {/* Left: Notes & QR Code */}
                      <div className="col-span-3 space-y-6">

                        {/* Notes */}
                        {invoice.notes && (
                          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-l-8 border-amber-500 rounded-r-2xl p-6 shadow-xl">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="bg-amber-500 p-2 rounded-lg">
                                <AlertCircle className="w-5 h-5 text-white" />
                              </div>
                              <h3 className="text-amber-800 font-black text-base uppercase tracking-wide">
                                {language === 'ar' ? 'ملاحظات' : 'Notes'}
                              </h3>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed font-medium">{invoice.notes}</p>
                          </div>
                        )}

                        {/* Terms */}
                        <div className="bg-gradient-to-br from-gray-50 to-slate-100 border-2 border-gray-200 rounded-2xl p-6 shadow-lg">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="bg-gray-700 p-2 rounded-lg">
                              <FileText className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-gray-800 font-black text-base uppercase tracking-wide">
                              {language === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'}
                            </h3>
                          </div>
                          <ul className="text-xs text-gray-700 space-y-2.5 leading-relaxed">
                            <li className="flex items-start gap-3">
                              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span className="font-semibold">
                                {language === 'ar'
                                  ? 'يرجى سداد المبلغ خلال 30 يوماً من تاريخ الفاتورة'
                                  : 'Payment due within 30 days from invoice date'}
                              </span>
                            </li>
                            <li className="flex items-start gap-3">
                              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span className="font-semibold">
                                {language === 'ar'
                                  ? 'جميع الأسعار شاملة ضريبة القيمة المضافة'
                                  : 'All prices are inclusive of VAT'}
                              </span>
                            </li>
                            <li className="flex items-start gap-3">
                              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span className="font-semibold">
                                {language === 'ar'
                                  ? 'لا يمكن استرجاع المبالغ بعد الدفع'
                                  : 'No refunds after payment is processed'}
                              </span>
                            </li>
                          </ul>
                        </div>

                        {/* QR Code */}
                        {qrCode && (
                          <div className="bg-white border-4 border-blue-200 rounded-2xl p-6 shadow-xl text-center">
                            <img src={qrCode} alt="QR Code" className="w-40 h-40 mx-auto mb-3" />
                            <p className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                              {language === 'ar' ? 'رمز الاستجابة السريعة' : 'ZATCA QR Code'}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right: Totals */}
                      <div className="col-span-2">
                        <div className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-2xl p-7 shadow-2xl border-4 border-blue-200">
                          <div className="space-y-4">

                            {/* Subtotal */}
                            <div className="flex justify-between items-center py-4 border-b-2 border-gray-300">
                              <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                                {language === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}
                              </span>
                              <span className="text-xl font-black text-gray-900" dir="rtl">
                                ﷼{(invoice.subtotal || 0).toFixed(2)}
                              </span>
                            </div>

                            {/* Discount */}
                            {(invoice.discount_amount || 0) > 0 && (
                              <div className="flex justify-between items-center py-4 border-b-2 border-gray-300">
                                <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                                  {language === 'ar' ? 'الخصم' : 'Discount'}
                                </span>
                                <span className="text-xl font-black text-red-600" dir="rtl">
                                  ﷼{(invoice.discount_amount || 0).toFixed(2)}-
                                </span>
                              </div>
                            )}

                            {/* VAT */}
                            <div className="flex justify-between items-center py-4 border-b-2 border-gray-300">
                              <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                                {language === 'ar' ? 'ضريبة القيمة المضافة' : 'VAT'} (15%)
                              </span>
                              <span className="text-xl font-black text-cyan-700" dir="rtl">
                                ﷼{(invoice.tax_amount || 0).toFixed(2)}
                              </span>
                            </div>

                            {/* Total */}
                            <div className="bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-600 rounded-2xl py-6 px-6 mt-6 shadow-2xl">
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="text-xs font-bold text-white/80 uppercase tracking-widest mb-1">
                                    {language === 'ar' ? 'الإجمالي الكلي' : 'Grand Total'}
                                  </p>
                                  <p className="text-sm font-bold text-white uppercase tracking-widest">
                                    {language === 'ar' ? 'المبلغ المستحق' : 'Amount Due'}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <div className="text-4xl font-black text-white" dir="rtl">
                                    ﷼{(invoice.total_amount || 0).toFixed(2)}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Payment Status Badge */}
                            <div className="text-center pt-4">
                              <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg ${
                                invoice.payment_status === 'paid'
                                  ? 'bg-green-100 text-green-800 border-2 border-green-300'
                                  : invoice.payment_status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800 border-2 border-yellow-300'
                                  : 'bg-red-100 text-red-800 border-2 border-red-300'
                              }`}>
                                {invoice.payment_status === 'paid' && <CheckCircle className="w-5 h-5" />}
                                {invoice.payment_status === 'pending' && <AlertCircle className="w-5 h-5" />}
                                <span className="uppercase tracking-wider">
                                  {invoice.payment_status === 'paid' && (language === 'ar' ? 'مدفوع' : 'Paid')}
                                  {invoice.payment_status === 'pending' && (language === 'ar' ? 'معلق' : 'Pending')}
                                  {invoice.payment_status === 'overdue' && (language === 'ar' ? 'متأخر' : 'Overdue')}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Premium Footer */}
                  <div className="bg-gradient-to-r from-slate-800 via-gray-900 to-slate-800 px-12 py-8 mt-8">
                    <div className="text-center space-y-3">
                      <p className="text-white font-bold text-lg tracking-wide">
                        {language === 'ar' ? 'شكراً لتعاملكم معنا!' : 'Thank You For Your Business!'}
                      </p>
                      <div className="flex items-center justify-center gap-6 text-sm text-gray-300">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          <span className="font-semibold">+966 50 123 4567</span>
                        </div>
                        <div className="w-px h-4 bg-gray-600"></div>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          <span className="font-semibold">info@kayan.com.sa</span>
                        </div>
                        <div className="w-px h-4 bg-gray-600"></div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span className="font-semibold">Jeddah, Saudi Arabia</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 font-medium pt-2">
                        {language === 'ar'
                          ? 'هذه فاتورة إلكترونية معتمدة من هيئة الزكاة والضريبة والجمارك'
                          : 'This is a ZATCA-approved electronic invoice'}
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
