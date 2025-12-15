import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Printer, Save, Search, FileDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { generateQRCodeImage } from '../utils/zatcaQRCode';

interface InvoiceA4Props {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  type: 'sale' | 'purchase';
  onClose: () => void;
  onSave: () => void;
}

interface InvoiceItem {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  discount: number;
  tax_rate: number;
  total: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address?: string;
  tax_number?: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  selling_price: number;
  cost_price: number;
  current_stock: number;
}

export function InvoiceA4({ language, isDarkMode, type, onClose, onSave }: InvoiceA4Props) {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentStatus, setPaymentStatus] = useState('unpaid');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [qrCode, setQrCode] = useState<string>('');

  useEffect(() => {
    fetchCustomers();
    fetchProducts();
    generateInvoiceNumber();
  }, []);

  const fetchCustomers = async () => {
    const { data, error } = await supabase
      .from(type === 'sale' ? 'customers' : 'suppliers')
      .select('*')
      .order('name');
    if (data) setCustomers(data);
  };

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('name');
    if (data) setProducts(data);
  };

  const generateInvoiceNumber = async () => {
    const prefix = type === 'sale' ? 'INV' : 'PINV';
    const { data } = await supabase
      .from('invoices')
      .select('invoice_number')
      .like('invoice_number', `${prefix}%`)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      const lastNumber = parseInt(data.invoice_number.replace(prefix + '-', ''));
      setInvoiceNumber(`${prefix}-${String(lastNumber + 1).padStart(4, '0')}`);
    } else {
      setInvoiceNumber(`${prefix}-0001`);
    }
  };

  const addItem = (product: Product) => {
    const existing = items.find(item => item.product_id === product.id);
    if (existing) {
      updateItem(existing.id, 'quantity', existing.quantity + 1);
    } else {
      const newItem: InvoiceItem = {
        id: crypto.randomUUID(),
        product_id: product.id,
        product_name: product.name,
        quantity: 1,
        unit_price: type === 'sale' ? product.selling_price : product.cost_price,
        discount: 0,
        tax_rate: 15,
        total: 0
      };
      newItem.total = calculateItemTotal(newItem);
      setItems([...items, newItem]);
    }
    setShowProductSearch(false);
    setProductSearchTerm('');
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        updated.total = calculateItemTotal(updated);
        return updated;
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const calculateItemTotal = (item: InvoiceItem): number => {
    const subtotal = item.quantity * item.unit_price;
    const afterDiscount = subtotal - item.discount;
    const tax = afterDiscount * (item.tax_rate / 100);
    return afterDiscount + tax;
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
    const totalDiscount = items.reduce((sum, item) => sum + item.discount, 0);
    const subtotalAfterDiscount = subtotal - totalDiscount;
    const totalTax = items.reduce((sum, item) => {
      const afterDiscount = (item.quantity * item.unit_price) - item.discount;
      return sum + (afterDiscount * (item.tax_rate / 100));
    }, 0);
    const total = subtotalAfterDiscount + totalTax;

    return { subtotal, totalDiscount, totalTax, total };
  };

  const showMessage = (message: string, isSuccess: boolean) => {
    const messageDiv = document.createElement('div');
    messageDiv.className = `fixed top-4 right-4 z-[100] p-4 rounded-lg shadow-2xl border-2 flex items-center gap-3 animate-slide-in ${
      isSuccess
        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 border-emerald-400 text-white'
        : 'bg-gradient-to-r from-red-500 to-rose-600 border-red-400 text-white'
    }`;
    messageDiv.innerHTML = `
      <span class="text-2xl">${isSuccess ? '✅' : '❌'}</span>
      <span class="font-bold text-lg">${message}</span>
    `;
    document.body.appendChild(messageDiv);
    setTimeout(() => {
      messageDiv.remove();
    }, 3000);
  };

  const handleSave = async () => {
    if (!selectedCustomer) {
      showMessage(
        language === 'ar' ? '⚠️ يرجى اختيار عميل أولاً' : '⚠️ Please select a customer first',
        false
      );
      return;
    }

    if (items.length === 0) {
      showMessage(
        language === 'ar' ? '⚠️ يرجى إضافة منتج واحد على الأقل' : '⚠️ Please add at least one product',
        false
      );
      return;
    }

    setSaving(true);
    try {
      const totals = calculateTotals();
      const customerIdField = type === 'sale' ? 'customer_id' : 'supplier_id';

      const invoiceData: any = {
        invoice_number: invoiceNumber,
        invoice_date: invoiceDate,
        [customerIdField]: selectedCustomer.id,
        invoice_type: type,
        subtotal: totals.subtotal,
        discount_amount: totals.totalDiscount,
        tax_amount: totals.totalTax,
        total_amount: totals.total,
        payment_status: paymentStatus,
        paid_amount: paymentStatus === 'paid' ? totals.total : 0,
        notes: notes,
        qr_code: qrCode
      };

      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert([invoiceData])
        .select()
        .single();

      if (invoiceError) {
        console.error('Invoice error:', invoiceError);
        throw invoiceError;
      }

      const invoiceItems = items.map(item => ({
        invoice_id: invoice.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount_rate: item.discount,
        tax_rate: item.tax_rate,
        total: item.total
      }));

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(invoiceItems);

      if (itemsError) {
        console.error('Invoice items error:', itemsError);
        throw itemsError;
      }

      showMessage(
        language === 'ar'
          ? `✨ تم حفظ الفاتورة ${invoiceNumber} بنجاح!`
          : `✨ Invoice ${invoiceNumber} saved successfully!`,
        true
      );

      setTimeout(() => {
        onSave();
      }, 1500);
    } catch (error: any) {
      console.error('Error saving invoice:', error);
      showMessage(
        language === 'ar'
          ? `❌ فشل حفظ الفاتورة: ${error.message || 'خطأ غير معروف'}`
          : `❌ Failed to save invoice: ${error.message || 'Unknown error'}`,
        false
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const generateQRCode = async () => {
    if (!selectedCustomer || items.length === 0) return;

    const totals = calculateTotals();
    const qrData = await generateQRCodeImage({
      sellerName: 'شركة كيان الإبداعية الحديثة',
      vatNumber: '314348457400003',
      timestamp: new Date().toISOString(),
      totalWithVAT: totals.total,
      vatAmount: totals.totalTax
    });

    setQrCode(qrData);
  };

  useEffect(() => {
    if (selectedCustomer && items.length > 0) {
      generateQRCode();
    }
  }, [items, selectedCustomer]);

  const handleDownloadPDF = () => {
    const printArea = document.getElementById('invoice-print-area');
    if (!printArea) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html dir="rtl">
        <head>
          <meta charset="UTF-8">
          <title>Invoice ${invoiceNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; }
            @page { size: A4; margin: 15mm; }
          </style>
          ${document.head.querySelector('style')?.outerHTML || ''}
        </head>
        <body>
          ${printArea.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      setTimeout(() => printWindow.close(), 100);
    }, 500);
  };

  const totals = calculateTotals();
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
    c.phone?.includes(customerSearchTerm)
  );
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(productSearchTerm.toLowerCase())
  );

  return (
    <>
      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        .luxury-border {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4facfe 75%, #667eea 100%);
          background-size: 200% 200%;
          animation: shimmer 3s linear infinite;
        }
        .premium-shadow {
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
        }
        .glass-effect {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }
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
            padding: 15mm;
          }
          .no-print {
            display: none !important;
          }
          .luxury-border {
            animation: none;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
        }
      `}</style>

      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto no-print">
        <div className="bg-white w-full max-w-[1000px] my-4 rounded-lg shadow-2xl flex flex-col">
          <div className={`bg-gradient-to-r ${type === 'sale' ? 'from-emerald-500 to-teal-600' : 'from-amber-500 to-orange-600'} p-4 text-white flex items-center justify-between no-print`}>
            <h3 className="text-xl font-bold">
              {type === 'sale'
                ? (language === 'ar' ? 'فاتورة مبيعات' : 'Sales Invoice')
                : (language === 'ar' ? 'فاتورة مشتريات' : 'Purchase Invoice')}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadPDF}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg font-bold transition-colors flex items-center gap-2"
              >
                <FileDown className="w-4 h-4" />
                {language === 'ar' ? 'تحميل PDF' : 'Download PDF'}
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg font-bold transition-colors flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                {language === 'ar' ? 'طباعة' : 'Print'}
              </button>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <div id="invoice-print-area" className="bg-white max-w-[210mm] mx-auto">
              <div className="p-8">
                {/* Header Section - Luxury Premium Design */}
                <div className="relative overflow-hidden rounded-2xl mb-8 premium-shadow">
                  <div className="luxury-border p-[3px]">
                    <div className="bg-white rounded-2xl p-8">
                      <div className="flex items-start gap-8 mb-6">
                        {/* Logo - Luxury Frame */}
                        <div className="relative flex-shrink-0">
                          <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-cyan-400 to-purple-400 rounded-2xl blur-2xl opacity-30"></div>
                          <img
                            src="/شعار طيف بدون الاسم .png"
                            alt="KAYAN Logo"
                            className="relative w-32 h-32 object-contain drop-shadow-2xl"
                          />
                        </div>

                        {/* Company Info - Premium Typography */}
                        <div className="flex-1">
                          <div className="mb-4">
                            <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent leading-tight mb-2" style={{ fontFamily: 'Arial, sans-serif' }}>
                              شركة كيان الإبداعية الحديثة
                            </h1>
                            <h2 className="text-2xl font-bold text-gray-700 mb-3" style={{ fontFamily: 'Arial, sans-serif', letterSpacing: '0.5px' }}>
                              KAYAN Modern Creative Company
                            </h2>
                            <div className="h-1.5 w-40 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full shadow-lg"></div>
                          </div>

                          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                            <div className="flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-3 border border-indigo-100">
                              <span className="text-2xl">📍</span>
                              <div className="flex-1">
                                <p className="font-bold text-gray-800 text-xs leading-relaxed">المملكة العربية السعودية - جدة</p>
                                <p className="font-semibold text-gray-600 text-xs">Saudi Arabia - Jeddah</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-3 border border-blue-100">
                              <span className="text-2xl">📞</span>
                              <div className="flex-1">
                                <p className="font-semibold text-gray-600 text-xs">هاتف / Phone</p>
                                <p className="font-black text-gray-900" dir="ltr">+966 50 713 2413</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-3 border border-pink-100">
                              <span className="text-2xl">✉️</span>
                              <div className="flex-1">
                                <p className="font-semibold text-gray-600 text-xs">بريد / Email</p>
                                <p className="font-bold text-gray-900 text-xs" dir="ltr">info@kayan.com.sa</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-3 border border-amber-100">
                              <span className="text-2xl">🔢</span>
                              <div className="flex-1">
                                <p className="font-semibold text-gray-600 text-xs">الرقم الضريبي / Tax ID</p>
                                <p className="font-black text-transparent bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text">314348457400003</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Invoice Info Box - Luxury Card */}
                        <div className="text-center">
                          <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-30"></div>
                            <div className={`relative inline-block px-8 py-5 rounded-2xl shadow-2xl border-2 border-white ${type === 'sale' ? 'bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500' : 'bg-gradient-to-br from-amber-500 via-orange-500 to-red-500'} text-white`}>
                              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
                              <div className="relative">
                                <p className="text-xs font-bold mb-1.5 opacity-95 tracking-wide">
                                  {type === 'sale' ? 'فاتورة مبيعات' : 'فاتورة مشتريات'}
                                </p>
                                <p className="text-xs font-semibold mb-3 opacity-90 tracking-wider">
                                  {type === 'sale' ? 'SALES INVOICE' : 'PURCHASE INVOICE'}
                                </p>
                                <div className="bg-white/20 rounded-xl px-4 py-2 backdrop-blur-sm">
                                  <p className="text-3xl font-black tracking-wide">{invoiceNumber}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="mt-6 space-y-3 glass-effect rounded-2xl p-4 shadow-xl">
                            <div className="flex justify-between items-center gap-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-3">
                              <span className="font-bold text-gray-700 text-sm">📅 التاريخ / Date</span>
                              <span className="font-black text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-sm" dir="ltr">{new Date(invoiceDate).toLocaleDateString('en-GB')}</span>
                            </div>
                            <div className="flex justify-between items-center gap-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-3">
                              <span className="font-bold text-gray-700 text-sm">🕐 الوقت / Time</span>
                              <span className="font-black text-transparent bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-sm" dir="ltr">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {!selectedCustomer && (
                  <div className="mb-8 no-print">
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-2xl p-6">
                      <label className="block text-lg font-black text-gray-900 mb-4">
                        {type === 'sale' ? (language === 'ar' ? '🔍 اختر العميل' : '🔍 Select Customer') : (language === 'ar' ? '🔍 اختر المورد' : '🔍 Select Supplier')}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={customerSearchTerm}
                          onChange={(e) => {
                            setCustomerSearchTerm(e.target.value);
                            setShowCustomerSearch(true);
                          }}
                          onFocus={() => setShowCustomerSearch(true)}
                          placeholder={language === 'ar' ? 'ابحث بالاسم أو رقم الهاتف...' : 'Search by name or phone...'}
                          className="w-full px-4 py-3 border-2 border-indigo-300 rounded-xl focus:border-indigo-500 focus:outline-none text-lg font-semibold"
                        />
                        {showCustomerSearch && customerSearchTerm && (
                          <div className="absolute z-10 w-full mt-2 bg-white border-2 border-indigo-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                            {filteredCustomers.length > 0 ? (
                              filteredCustomers.map(customer => (
                                <button
                                  key={customer.id}
                                  onClick={() => {
                                    setSelectedCustomer(customer);
                                    setShowCustomerSearch(false);
                                    setCustomerSearchTerm('');
                                  }}
                                  className="w-full px-4 py-3 text-right hover:bg-indigo-50 transition-colors border-b border-gray-100"
                                >
                                  <div className="font-black text-gray-900 text-lg">{customer.name}</div>
                                  <div className="text-sm text-gray-600 font-semibold">{customer.phone}</div>
                                </button>
                              ))
                            ) : (
                              <div className="px-4 py-6 text-center text-gray-500">
                                {language === 'ar' ? 'لا توجد نتائج' : 'No results'}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {selectedCustomer && (
                  <div className="relative overflow-hidden rounded-2xl mb-8 premium-shadow">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10"></div>
                    <div className="relative luxury-border p-[2px]">
                      <div className="bg-white rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-5">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
                            <span className="text-2xl">👤</span>
                          </div>
                          <h3 className="text-xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            {type === 'sale'
                              ? (language === 'ar' ? 'بيانات العميل' : 'Customer Information')
                              : (language === 'ar' ? 'بيانات المورد' : 'Supplier Information')}
                          </h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="glass-effect rounded-xl p-4 shadow-lg hover:shadow-xl transition-shadow">
                            <p className="text-xs font-bold text-indigo-600 mb-2">{language === 'ar' ? 'الاسم:' : 'Name:'}</p>
                            <p className="text-gray-900 font-black text-lg">{selectedCustomer.name}</p>
                          </div>
                          <div className="glass-effect rounded-xl p-4 shadow-lg hover:shadow-xl transition-shadow">
                            <p className="text-xs font-bold text-purple-600 mb-2">{language === 'ar' ? 'رقم الهاتف:' : 'Phone Number:'}</p>
                            <p className="text-gray-900 font-black text-lg" dir="ltr">{selectedCustomer.phone}</p>
                          </div>
                          {selectedCustomer.email && (
                            <div className="glass-effect rounded-xl p-4 shadow-lg hover:shadow-xl transition-shadow">
                              <p className="text-xs font-bold text-pink-600 mb-2">{language === 'ar' ? 'البريد الإلكتروني:' : 'Email:'}</p>
                              <p className="text-gray-900 font-semibold text-sm" dir="ltr">{selectedCustomer.email}</p>
                            </div>
                          )}
                          {selectedCustomer.tax_number && (
                            <div className="glass-effect rounded-xl p-4 shadow-lg hover:shadow-xl transition-shadow">
                              <p className="text-xs font-bold text-blue-600 mb-2">{language === 'ar' ? 'الرقم الضريبي:' : 'Tax Number:'}</p>
                              <p className="text-gray-900 font-black text-sm">{selectedCustomer.tax_number}</p>
                            </div>
                          )}
                          {selectedCustomer.address && (
                            <div className="col-span-2 glass-effect rounded-xl p-4 shadow-lg hover:shadow-xl transition-shadow">
                              <p className="text-xs font-bold text-cyan-600 mb-2">{language === 'ar' ? 'العنوان:' : 'Address:'}</p>
                              <p className="text-gray-900 font-semibold">{selectedCustomer.address}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedCustomer && (
                  <div className="mb-8 no-print">
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-black text-gray-900">
                          {language === 'ar' ? '🛒 المنتجات' : '🛒 Products'}
                        </h3>
                        <button
                          onClick={() => setShowProductSearch(!showProductSearch)}
                          className={`px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-black hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg flex items-center gap-2 ${showProductSearch ? 'ring-4 ring-emerald-200' : ''}`}
                        >
                          <Plus className="w-5 h-5" />
                          {language === 'ar' ? 'إضافة منتج' : 'Add Product'}
                        </button>
                      </div>

                      {showProductSearch && (
                        <div className="bg-white border-2 border-emerald-300 rounded-xl p-4">
                          <input
                            type="text"
                            value={productSearchTerm}
                            onChange={(e) => setProductSearchTerm(e.target.value)}
                            placeholder={language === 'ar' ? 'ابحث عن منتج بالاسم أو الرمز...' : 'Search product by name or SKU...'}
                            className="w-full px-4 py-3 mb-3 border-2 border-emerald-200 rounded-xl focus:border-emerald-500 focus:outline-none text-lg font-semibold"
                          />
                          <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto">
                            {filteredProducts.map(product => (
                              <button
                                key={product.id}
                                onClick={() => {
                                  addItem(product);
                                  setShowProductSearch(false);
                                  setProductSearchTerm('');
                                }}
                                className="p-4 bg-gradient-to-br from-white to-emerald-50 rounded-xl text-right hover:from-emerald-100 hover:to-emerald-200 transition-all shadow hover:shadow-lg border-2 border-emerald-100"
                              >
                                <div className="font-black text-base text-gray-900 mb-1">{product.name}</div>
                                <div className="text-xs text-gray-500 font-semibold mb-2">{product.sku}</div>
                                <div className="text-lg font-black text-emerald-600">
                                  {(type === 'sale' ? product.selling_price : product.cost_price).toLocaleString()} ر.س
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="luxury-border p-[2px] rounded-2xl mb-8 premium-shadow">
                  <table className="w-full border-collapse rounded-2xl overflow-hidden">
                    <thead>
                      <tr className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
                        <th className="border-r border-white/20 px-4 py-4 text-right text-sm font-black">#</th>
                        <th className="border-r border-white/20 px-4 py-4 text-right text-sm font-black">{language === 'ar' ? 'المنتج' : 'Product'}</th>
                        <th className="border-r border-white/20 px-4 py-4 text-center text-sm font-black">{language === 'ar' ? 'الكمية' : 'Qty'}</th>
                        <th className="border-r border-white/20 px-4 py-4 text-center text-sm font-black">{language === 'ar' ? 'السعر' : 'Price'}</th>
                        <th className="border-r border-white/20 px-4 py-4 text-center text-sm font-black">{language === 'ar' ? 'الخصم' : 'Disc.'}</th>
                        <th className="border-r border-white/20 px-4 py-4 text-center text-sm font-black">
                          {language === 'ar' ? 'الضريبة' : 'Tax'}<br/>
                          <span className="text-[10px] font-normal opacity-90">VAT 15%</span>
                        </th>
                        <th className="border-r border-white/20 px-4 py-4 text-center text-sm font-black">{language === 'ar' ? 'الإجمالي' : 'Total'}</th>
                        <th className="px-3 py-4 text-center text-sm font-black no-print"></th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {items.map((item, index) => (
                        <tr key={item.id} className="border-b border-gray-100 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-colors">
                          <td className="border-r border-gray-100 px-4 py-4 text-center">
                            <span className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white font-black text-sm">{index + 1}</span>
                          </td>
                          <td className="border-r border-gray-100 px-4 py-4 text-right font-bold text-gray-900">{item.product_name}</td>
                          <td className="border-r border-gray-100 px-3 py-4 text-center">
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                              min="1"
                              className="w-16 px-2 py-1 border rounded text-center no-print"
                            />
                            <span className="hidden print:inline font-bold">{item.quantity}</span>
                          </td>
                          <td className="border-r border-gray-100 px-3 py-4 text-center">
                            <input
                              type="number"
                              value={item.unit_price}
                              onChange={(e) => updateItem(item.id, 'unit_price', parseFloat(e.target.value) || 0)}
                              min="0"
                              step="0.01"
                              className="w-20 px-2 py-1 border rounded text-center no-print"
                            />
                            <span className="hidden print:inline font-bold">{item.unit_price.toFixed(2)}</span>
                          </td>
                          <td className="border-r border-gray-100 px-3 py-4 text-center">
                            <input
                              type="number"
                              value={item.discount}
                              onChange={(e) => updateItem(item.id, 'discount', parseFloat(e.target.value) || 0)}
                              min="0"
                              step="0.01"
                              className="w-20 px-2 py-1 border rounded text-center no-print"
                            />
                            <span className="hidden print:inline font-bold">{item.discount.toFixed(2)}</span>
                          </td>
                          <td className="border-r border-gray-100 px-3 py-4 text-center">
                            <input
                              type="number"
                              value={item.tax_rate}
                              onChange={(e) => updateItem(item.id, 'tax_rate', parseFloat(e.target.value) || 0)}
                              min="0"
                              max="100"
                              className="w-16 px-2 py-1 border rounded text-center no-print"
                            />
                            <span className="hidden print:inline font-bold">VAT {item.tax_rate}%</span>
                          </td>
                          <td className="border-r border-gray-100 px-4 py-4 text-center">
                            <span className="font-black text-transparent bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-lg">
                              {item.total.toFixed(2)} ر.س
                            </span>
                          </td>
                          <td className="px-3 py-4 text-center no-print">
                            <button
                              onClick={() => removeItem(item.id)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {items.length === 0 && (
                        <tr>
                          <td colSpan={8} className="px-4 py-12 text-center">
                            <div className="flex flex-col items-center gap-3">
                              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                <span className="text-3xl opacity-50">📦</span>
                              </div>
                              <p className="text-gray-500 font-semibold">{language === 'ar' ? 'لا توجد منتجات' : 'No products'}</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end mb-8">
                  <div className="w-96">
                    <div className="relative overflow-hidden rounded-2xl premium-shadow">
                      <div className="luxury-border p-[2px]">
                        <div className="bg-white rounded-2xl p-6">
                          <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
                              <span className="font-bold text-gray-700">{language === 'ar' ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                              <span className="font-black text-gray-900 text-lg">{totals.subtotal.toFixed(2)} ر.س</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl">
                              <span className="font-bold text-gray-700">{language === 'ar' ? 'الخصم:' : 'Discount:'}</span>
                              <span className="font-black text-red-600 text-lg">- {totals.totalDiscount.toFixed(2)} ر.س</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
                              <span className="font-bold text-gray-700">
                                {language === 'ar' ? 'الضريبة' : 'Tax'} <span className="text-xs opacity-75">(VAT 15%)</span>
                              </span>
                              <span className="font-black text-gray-900 text-lg">+ {totals.totalTax.toFixed(2)} ر.س</span>
                            </div>
                            <div className="relative mt-4">
                              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-2xl blur opacity-30"></div>
                              <div className="relative flex justify-between items-center bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white px-6 py-5 rounded-2xl shadow-2xl">
                                <span className="text-2xl font-black">{language === 'ar' ? 'الإجمالي:' : 'Total:'}</span>
                                <span className="text-3xl font-black tracking-wide">{totals.total.toFixed(2)} ر.س</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">{language === 'ar' ? 'طريقة الدفع' : 'Payment Method'}</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
                    >
                      <option value="cash">{language === 'ar' ? 'نقدي' : 'Cash'}</option>
                      <option value="card">{language === 'ar' ? 'بطاقة' : 'Card'}</option>
                      <option value="bank_transfer">{language === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</option>
                      <option value="credit">{language === 'ar' ? 'آجل' : 'Credit'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">{language === 'ar' ? 'حالة الدفع' : 'Payment Status'}</label>
                    <select
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
                    >
                      <option value="unpaid">{language === 'ar' ? 'غير مدفوع' : 'Unpaid'}</option>
                      <option value="partial">{language === 'ar' ? 'مدفوع جزئياً' : 'Partially Paid'}</option>
                      <option value="paid">{language === 'ar' ? 'مدفوع' : 'Paid'}</option>
                    </select>
                  </div>
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold text-gray-900 mb-2">{language === 'ar' ? 'ملاحظات' : 'Notes'}</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
                    placeholder={language === 'ar' ? 'أضف ملاحظات...' : 'Add notes...'}
                  />
                </div>

                {notes && (
                  <div className="mb-8 glass-effect border-2 border-yellow-300 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">📝</span>
                      <p className="text-sm font-black text-gray-900">{language === 'ar' ? 'ملاحظات:' : 'Notes:'}</p>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{notes}</p>
                  </div>
                )}

                <div className="flex justify-between items-start gap-4 mb-8">
                  <div className="flex-1 glass-effect border-2 border-emerald-300 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-2xl">💳</span>
                      <h3 className="text-sm font-black text-gray-900">{language === 'ar' ? 'معلومات الدفع' : 'Payment Information'}</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3">
                        <p className="text-xs font-bold text-emerald-700 mb-1">{language === 'ar' ? 'طريقة الدفع:' : 'Payment Method:'}</p>
                        <p className="text-sm font-black text-gray-900">
                          {paymentMethod === 'cash' && (language === 'ar' ? 'نقدي' : 'Cash')}
                          {paymentMethod === 'card' && (language === 'ar' ? 'بطاقة' : 'Card')}
                          {paymentMethod === 'bank_transfer' && (language === 'ar' ? 'تحويل بنكي' : 'Bank Transfer')}
                          {paymentMethod === 'credit' && (language === 'ar' ? 'آجل' : 'Credit')}
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-3">
                        <p className="text-xs font-bold text-blue-700 mb-1">{language === 'ar' ? 'حالة الدفع:' : 'Payment Status:'}</p>
                        <p className="text-sm font-black text-gray-900">
                          {paymentStatus === 'unpaid' && (language === 'ar' ? '❌ غير مدفوع' : '❌ Unpaid')}
                          {paymentStatus === 'partial' && (language === 'ar' ? '⚠️ مدفوع جزئياً' : '⚠️ Partially Paid')}
                          {paymentStatus === 'paid' && (language === 'ar' ? '✅ مدفوع' : '✅ Paid')}
                        </p>
                      </div>
                    </div>
                  </div>
                  {qrCode && (
                    <div className="glass-effect border-2 border-indigo-300 rounded-2xl p-5 flex flex-col items-center justify-center">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-2xl">📱</span>
                        <h3 className="text-xs font-black text-gray-900">
                          {language === 'ar' ? 'رمز الاستجابة السريع' : 'QR Code'}
                        </h3>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-xl blur opacity-20"></div>
                        <img src={qrCode} alt="ZATCA QR Code" className="relative w-32 h-32 border-2 border-gray-300 rounded-xl bg-white p-2 shadow-lg" />
                      </div>
                      <p className="text-[8px] text-gray-600 font-semibold mt-3 text-center">
                        {language === 'ar' ? 'معتمد من هيئة الزكاة والضريبة والجمارك' : 'ZATCA Certified'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="relative overflow-hidden rounded-2xl mt-8 pt-6 border-t-4 border-gradient-to-r from-indigo-500 to-purple-500">
                  <div className="text-center mb-6">
                    <p className="text-2xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                      {language === 'ar' ? '✨ شكراً لتعاملكم معنا ✨' : '✨ Thank you for your business ✨'}
                    </p>
                    <p className="text-sm text-gray-600 font-semibold">
                      {language === 'ar' ? 'نسعد بخدمتكم دائماً' : 'We are always happy to serve you'}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center text-xs text-gray-600 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 mb-4">
                    <div className="flex flex-col items-center gap-1">
                      <p className="font-bold text-gray-900">{language === 'ar' ? '🌐 الموقع الإلكتروني' : '🌐 Website'}</p>
                      <p dir="ltr" className="font-semibold">www.kayan.com.sa</p>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <p className="font-bold text-gray-900">{language === 'ar' ? '📧 البريد الإلكتروني' : '📧 Email'}</p>
                      <p dir="ltr" className="font-semibold">info@kayan.com.sa</p>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <p className="font-bold text-gray-900">{language === 'ar' ? '📞 الدعم الفني' : '📞 Support'}</p>
                      <p dir="ltr" className="font-semibold">+966 11 234 5678</p>
                    </div>
                  </div>

                  <div className="text-center pt-3 border-t border-gray-300">
                    <p className="text-xs text-gray-500 font-semibold">
                      {language === 'ar'
                        ? 'هذه الفاتورة صادرة إلكترونياً ومعتمدة بدون توقيع أو ختم'
                        : 'This invoice is electronically generated and certified without signature or stamp'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t-2 border-gray-200 p-4 flex gap-3 no-print">
            <button
              onClick={onClose}
              className="flex-1 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg font-bold transition-colors"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !selectedCustomer || items.length === 0}
              className={`flex-1 py-2 rounded-lg font-bold text-white transition-all flex items-center justify-center gap-2 ${
                type === 'sale'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
                  : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700'
              } disabled:opacity-50 disabled:cursor-not-allowed shadow-lg`}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {language === 'ar' ? 'جاري الحفظ...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {language === 'ar' ? 'حفظ' : 'Save'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
