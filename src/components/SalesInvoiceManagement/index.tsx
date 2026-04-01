import { useCallback, useMemo, useState } from 'react';
import { Ban, FileText, Plus, Printer, Save, ScanBarcode, ThumbsUp, Trash2, X } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { button, form, tableCard, overlayStack, modalCard } from '../ui/theme';
import { toast } from '../Toast';

export interface SalesInvoiceManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

type InvoiceLine = {
  id: string;
  barcode: string;
  itemName: string;
  unit: string;
  qty: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  batch: string;
  expiry: string;
};

type ChargeRow = { id: string; name: string; value: number; tax: number };
type PaymentRow = { id: string; method: string; amount: number; reference: string };

function genInvoiceNo(): string {
  const d = new Date();
  const y = String(d.getFullYear()).slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const r = String(Math.floor(Math.random() * 9000) + 1000);
  return `INV-${y}${m}${day}${r}`;
}

function emptyLine(): InvoiceLine {
  return {
    id: crypto.randomUUID?.() ?? `L-${Date.now()}`,
    barcode: '',
    itemName: '',
    unit: 'قطعة',
    qty: 1,
    unitPrice: 0,
    discount: 0,
    taxRate: 15,
    batch: '',
    expiry: '',
  };
}

export function SalesInvoiceManagement({ language, isDarkMode: _isDarkMode, onClose }: SalesInvoiceManagementProps) {
  const isRTL = language === 'ar';

  const [invoiceNumber, setInvoiceNumber] = useState(genInvoiceNo);
  const [invoiceType, setInvoiceType] = useState<string>('cash');
  const [invoiceStatus, setInvoiceStatus] = useState<string>('draft');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [branchId, setBranchId] = useState('1');
  const [warehouseId, setWarehouseId] = useState('1');
  const [salesRepId, setSalesRepId] = useState('');
  const [currencyId, setCurrencyId] = useState('1');
  const [customerId, setCustomerId] = useState('');
  const [costCenterId, setCostCenterId] = useState('');

  const [lines, setLines] = useState<InvoiceLine[]>(() => [emptyLine()]);
  const [charges, setCharges] = useState<ChargeRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>(() => [
    { id: 'p1', method: 'cash', amount: 0, reference: '' },
  ]);

  const branches = useMemo(
    () => [
      { id: '1', nameAr: 'الفرع الرئيسي جدة', nameEn: 'Jeddah Main' },
      { id: '2', nameAr: 'فرع الرياض', nameEn: 'Riyadh' },
    ],
    [],
  );
  const warehouses = useMemo(
    () => [
      { id: '1', nameAr: 'مستودع النخيل', nameEn: 'Al-Nakheel' },
      { id: '2', nameAr: 'مستودع الشمال', nameEn: 'North' },
    ],
    [],
  );
  const reps = useMemo(
    () => [{ id: '1', nameAr: 'عمر عبدالعزيز', nameEn: 'Omar' }],
    [],
  );
  const currencies = useMemo(
    () => [
      { id: '1', nameAr: 'ريال', nameEn: 'SAR' },
      { id: '2', nameAr: 'دولار', nameEn: 'USD' },
    ],
    [],
  );
  const customers = useMemo(
    () => [
      { id: '1', nameAr: 'ماريا', nameEn: 'Maria' },
      { id: '2', nameAr: 'متجر النور', nameEn: 'Al-Noor' },
    ],
    [],
  );
  const costCenters = useMemo(
    () => [
      { id: '1', nameAr: 'مركز التسويق', nameEn: 'Marketing' },
      { id: '2', nameAr: 'مركز المبيعات', nameEn: 'Sales' },
    ],
    [],
  );

  const opt = (nameAr: string, nameEn: string) => (isRTL ? nameAr : nameEn);

  const lineComputed = useCallback((l: InvoiceLine) => {
    const gross = l.qty * l.unitPrice;
    const afterDisc = Math.max(0, gross - l.discount);
    const tax = (afterDisc * l.taxRate) / 100;
    const net = afterDisc + tax;
    return { gross, tax, net };
  }, []);

  const totals = useMemo(() => {
    let beforeDisc = 0;
    let disc = 0;
    let taxLines = 0;
    let netLines = 0;
    for (const l of lines) {
      const gross = l.qty * l.unitPrice;
      beforeDisc += gross;
      disc += l.discount;
      const afterDisc = Math.max(0, gross - l.discount);
      taxLines += (afterDisc * l.taxRate) / 100;
      netLines += afterDisc + (afterDisc * l.taxRate) / 100;
    }
    const chargesValue = charges.reduce((s, c) => s + c.value, 0);
    const chargesTax = charges.reduce((s, c) => s + c.tax, 0);
    const paid = payments.reduce((s, p) => s + p.amount, 0);
    const finalNet = netLines + chargesValue + chargesTax;
    const remaining = finalNet - paid;
    return { beforeDisc, disc, taxLines, netLines, chargesValue, chargesTax, finalNet, paid, remaining };
  }, [lines, charges, payments]);

  const soon = () =>
    toast.info(
      isRTL ? 'تنبيه' : 'Notice',
      isRTL ? 'سيتم ربط هذه العملية لاحقاً عند تجهيز الـ API.' : 'This will be wired when the API is ready.',
    );

  const resetNew = () => {
    setInvoiceNumber(genInvoiceNo());
    setInvoiceType('cash');
    setInvoiceStatus('draft');
    setInvoiceDate(new Date().toISOString().slice(0, 10));
    setBranchId('1');
    setWarehouseId('1');
    setSalesRepId('');
    setCurrencyId('1');
    setCustomerId('');
    setCostCenterId('');
    setLines([emptyLine()]);
    setCharges([]);
    setPayments([{ id: crypto.randomUUID?.() ?? 'p', method: 'cash', amount: 0, reference: '' }]);
  };

  const updateLine = (id: string, patch: Partial<InvoiceLine>) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const removeLine = (id: string) => {
    setLines((prev) => (prev.length <= 1 ? [emptyLine()] : prev.filter((l) => l.id !== id)));
  };

  const addLine = () => setLines((prev) => [...prev, emptyLine()]);

  const addCharge = () =>
    setCharges((prev) => [...prev, { id: crypto.randomUUID?.() ?? `c-${Date.now()}`, name: '', value: 0, tax: 0 }]);

  const addPaymentRow = () =>
    setPayments((prev) => [...prev, { id: crypto.randomUUID?.() ?? `p-${Date.now()}`, method: 'cash', amount: 0, reference: '' }]);

  return (
    <div className={overlayStack} dir={isRTL ? 'rtl' : 'ltr'} onClick={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}>
      <div className={`${modalCard} w-full max-w-[min(96rem,98vw)] max-h-[92vh]`} onClick={(e) => e.stopPropagation()}>
        <ManagementHeader
          icon={<FileText className="w-8 h-8" />}
          title={isRTL ? 'فاتورة مبيعات' : 'Sales Invoice'}
          subtitle={isRTL ? 'البيانات الأساسية والأصناف والإجماليات' : 'Header, lines, charges, payments and totals'}
          onClose={onClose}
          isRTL={isRTL}
          section="sales"
          compact
        />

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4 bg-slate-50/80 dark:bg-slate-950/40">
          <div className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 ${tableCard} !p-4`}>
            <div className="space-y-3">
              <p className={form.sectionTitle(isRTL)}>{isRTL ? 'بيانات أساسية' : 'Basic'}</p>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'نوع الفاتورة' : 'Invoice type'}</label>
                <select value={invoiceType} onChange={(e) => setInvoiceType(e.target.value)} className={form.select}>
                  <option value="cash">{isRTL ? 'نقدي' : 'Cash'}</option>
                  <option value="credit">{isRTL ? 'آجل' : 'Credit'}</option>
                </select>
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'حالة الفاتورة' : 'Status'}</label>
                <select value={invoiceStatus} onChange={(e) => setInvoiceStatus(e.target.value)} className={form.select}>
                  <option value="draft">{isRTL ? 'مسودة' : 'Draft'}</option>
                  <option value="posted">{isRTL ? 'مرحّل' : 'Posted'}</option>
                  <option value="cancelled">{isRTL ? 'ملغاة' : 'Cancelled'}</option>
                </select>
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'تاريخ الفاتورة' : 'Date'}</label>
                <input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} className={form.input} />
              </div>
            </div>
            <div className="space-y-3">
              <p className={form.sectionTitle(isRTL)}>{isRTL ? 'الفرع والمخزن' : 'Branch & warehouse'}</p>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'الفرع' : 'Branch'}</label>
                <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className={form.select}>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {opt(b.nameAr, b.nameEn)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'المستودع' : 'Warehouse'}</label>
                <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className={form.select}>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {opt(w.nameAr, w.nameEn)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'العملة' : 'Currency'}</label>
                <select value={currencyId} onChange={(e) => setCurrencyId(e.target.value)} className={form.select}>
                  {currencies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {opt(c.nameAr, c.nameEn)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-3">
              <p className={form.sectionTitle(isRTL)}>{isRTL ? 'العميل والمندوب' : 'Customer & rep'}</p>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'رقم الفاتورة' : 'Invoice no.'}</label>
                <input readOnly value={invoiceNumber} className={`${form.input} bg-gray-50 dark:bg-slate-800/60`} dir="ltr" />
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'العميل' : 'Customer'}</label>
                <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className={form.select}>
                    <option value="">{isRTL ? '— اختر العميل —' : '— Select —'}</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {opt(c.nameAr, c.nameEn)}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={soon} className={button.secondary} title={isRTL ? 'إضافة عميل' : 'Add customer'}>
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'المندوب' : 'Sales rep'}</label>
                <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <select value={salesRepId} onChange={(e) => setSalesRepId(e.target.value)} className={form.select}>
                    <option value="">{isRTL ? '— اختر المندوب —' : '— Select —'}</option>
                    {reps.map((r) => (
                      <option key={r.id} value={r.id}>
                        {opt(r.nameAr, r.nameEn)}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={soon} className={button.secondary} title={isRTL ? 'إضافة مندوب' : 'Add rep'}>
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'مركز التكلفة' : 'Cost center'}</label>
                <select value={costCenterId} onChange={(e) => setCostCenterId(e.target.value)} className={form.select}>
                  <option value="">{isRTL ? '— اختر —' : '— Select —'}</option>
                  {costCenters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {opt(c.nameAr, c.nameEn)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className={tableCard}>
            <div className={`flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                <ScanBarcode className="w-5 h-5" />
                <span>{isRTL ? 'أصناف الفاتورة' : 'Line items'}</span>
              </div>
              <button type="button" onClick={addLine} className={`${button.secondary} py-2 px-3 text-sm`}>
                <Plus className="w-4 h-4" />
                {isRTL ? 'سطر' : 'Row'}
              </button>
            </div>
            <div className="overflow-x-auto" dir={isRTL ? 'rtl' : 'ltr'}>
              <table className="w-full min-w-[900px]">
                <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
                  <tr className="text-xs font-semibold text-gray-600 dark:text-slate-300">
                    <th className="px-2 py-2">{isRTL ? 'الباركود' : 'Barcode'}</th>
                    <th className="px-2 py-2">{isRTL ? 'اسم الصنف' : 'Item'}</th>
                    <th className="px-2 py-2">{isRTL ? 'الوحدة' : 'Unit'}</th>
                    <th className="px-2 py-2">{isRTL ? 'الكمية' : 'Qty'}</th>
                    <th className="px-2 py-2">{isRTL ? 'السعر' : 'Price'}</th>
                    <th className="px-2 py-2">{isRTL ? 'الإجمالي' : 'Total'}</th>
                    <th className="px-2 py-2">{isRTL ? 'خصم' : 'Disc.'}</th>
                    <th className="px-2 py-2">%</th>
                    <th className="px-2 py-2">{isRTL ? 'ضريبة' : 'Tax'}</th>
                    <th className="px-2 py-2">{isRTL ? 'صافي' : 'Net'}</th>
                    <th className="px-2 py-2">{isRTL ? 'تشغيلة' : 'Batch'}</th>
                    <th className="px-2 py-2">{isRTL ? 'صلاحية' : 'Exp.'}</th>
                    <th className="px-2 py-2 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-sm">
                  {lines.map((l) => {
                    const { gross, tax, net } = lineComputed(l);
                    return (
                      <tr key={l.id}>
                        <td className="px-2 py-2">
                          <input
                            value={l.barcode}
                            onChange={(e) => updateLine(l.id, { barcode: e.target.value })}
                            className={`${form.input} !py-1.5 text-xs`}
                            placeholder="..."
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            value={l.itemName}
                            onChange={(e) => updateLine(l.id, { itemName: e.target.value })}
                            className={`${form.input} !py-1.5 text-xs`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            value={l.unit}
                            onChange={(e) => updateLine(l.id, { unit: e.target.value })}
                            className={`${form.input} !py-1.5 text-xs w-20`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            value={l.qty}
                            min={0}
                            step={0.01}
                            onChange={(e) => updateLine(l.id, { qty: Number(e.target.value) || 0 })}
                            className={`${form.input} !py-1.5 text-xs w-20`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            value={l.unitPrice}
                            min={0}
                            step={0.01}
                            onChange={(e) => updateLine(l.id, { unitPrice: Number(e.target.value) || 0 })}
                            className={`${form.input} !py-1.5 text-xs w-24`}
                          />
                        </td>
                        <td className="px-2 py-2 font-mono text-xs whitespace-nowrap">{gross.toFixed(2)}</td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            value={l.discount}
                            min={0}
                            step={0.01}
                            onChange={(e) => updateLine(l.id, { discount: Number(e.target.value) || 0 })}
                            className={`${form.input} !py-1.5 text-xs w-20`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            value={l.taxRate}
                            min={0}
                            max={100}
                            step={0.5}
                            onChange={(e) => updateLine(l.id, { taxRate: Number(e.target.value) || 0 })}
                            className={`${form.input} !py-1.5 text-xs w-14`}
                          />
                        </td>
                        <td className="px-2 py-2 font-mono text-xs whitespace-nowrap">{tax.toFixed(2)}</td>
                        <td className="px-2 py-2 font-mono text-xs font-semibold whitespace-nowrap">{net.toFixed(2)}</td>
                        <td className="px-2 py-2">
                          <input
                            value={l.batch}
                            onChange={(e) => updateLine(l.id, { batch: e.target.value })}
                            className={`${form.input} !py-1.5 text-xs w-20`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="date"
                            value={l.expiry}
                            onChange={(e) => updateLine(l.id, { expiry: e.target.value })}
                            className={`${form.input} !py-1.5 text-xs w-32`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <button type="button" onClick={() => removeLine(l.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg">
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`${tableCard} !p-3`}>
              <div className={`flex items-center justify-between mb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <span className="text-sm font-semibold text-gray-800 dark:text-slate-200">{isRTL ? 'الأعباء الإضافية' : 'Charges'}</span>
                <button type="button" onClick={addCharge} className={`${button.secondary} py-1.5 px-2 text-xs`}>
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {charges.length === 0 ? (
                  <p className="text-xs text-gray-500 dark:text-slate-500">{isRTL ? 'لا يوجد' : 'None'}</p>
                ) : (
                  charges.map((c) => (
                    <div key={c.id} className={`flex gap-2 items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <input
                        value={c.name}
                        onChange={(e) => setCharges((p) => p.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))}
                        className={`${form.input} !py-1 text-xs flex-1`}
                        placeholder={isRTL ? 'اسم العبء' : 'Name'}
                      />
                      <input
                        type="number"
                        value={c.value}
                        onChange={(e) => setCharges((p) => p.map((x) => (x.id === c.id ? { ...x, value: Number(e.target.value) || 0 } : x)))}
                        className={`${form.input} !py-1 text-xs w-20`}
                      />
                      <input
                        type="number"
                        value={c.tax}
                        onChange={(e) => setCharges((p) => p.map((x) => (x.id === c.id ? { ...x, tax: Number(e.target.value) || 0 } : x)))}
                        className={`${form.input} !py-1 text-xs w-16`}
                      />
                      <button
                        type="button"
                        onClick={() => setCharges((p) => p.filter((x) => x.id !== c.id))}
                        className="p-1 text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className={`${tableCard} !p-3`}>
              <div className={`flex items-center justify-between mb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <span className="text-sm font-semibold text-gray-800 dark:text-slate-200">{isRTL ? 'طرق الدفع' : 'Payments'}</span>
                <button type="button" onClick={addPaymentRow} className={`${button.secondary} py-1.5 px-2 text-xs`}>
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {payments.map((p) => (
                  <div key={p.id} className={`flex gap-2 items-center flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <select
                      value={p.method}
                      onChange={(e) => setPayments((prev) => prev.map((x) => (x.id === p.id ? { ...x, method: e.target.value } : x)))}
                      className={`${form.select} !py-1 text-xs flex-1 min-w-[100px]`}
                    >
                      <option value="cash">{isRTL ? 'نقدي' : 'Cash'}</option>
                      <option value="card">{isRTL ? 'بطاقة' : 'Card'}</option>
                      <option value="bank">{isRTL ? 'تحويل' : 'Transfer'}</option>
                    </select>
                    <input
                      type="number"
                      value={p.amount}
                      onChange={(e) =>
                        setPayments((prev) => prev.map((x) => (x.id === p.id ? { ...x, amount: Number(e.target.value) || 0 } : x)))
                      }
                      className={`${form.input} !py-1 text-xs w-24`}
                    />
                    <input
                      value={p.reference}
                      onChange={(e) => setPayments((prev) => prev.map((x) => (x.id === p.id ? { ...x, reference: e.target.value } : x)))}
                      className={`${form.input} !py-1 text-xs flex-1 min-w-[80px]`}
                      placeholder={isRTL ? 'مرجع' : 'Ref.'}
                    />
                    <button type="button" onClick={() => setPayments((prev) => prev.filter((x) => x.id !== p.id))} className="p-1 text-red-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${tableCard} !p-4 bg-amber-50/50 dark:bg-amber-950/20`}>
              <p className="text-sm font-bold text-gray-900 dark:text-white mb-3">{isRTL ? 'إجماليات الفاتورة' : 'Totals'}</p>
              <dl className="space-y-2 text-sm">
                <div className={`flex justify-between gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <dt className="text-gray-600 dark:text-slate-400">{isRTL ? 'إجمالي قبل الخصم' : 'Before discount'}</dt>
                  <dd className="font-mono font-semibold">{totals.beforeDisc.toFixed(2)}</dd>
                </div>
                <div className={`flex justify-between gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <dt className="text-gray-600 dark:text-slate-400">{isRTL ? 'إجمالي الخصم' : 'Discount'}</dt>
                  <dd className="font-mono font-semibold">{totals.disc.toFixed(2)}</dd>
                </div>
                <div className={`flex justify-between gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <dt className="text-gray-600 dark:text-slate-400">{isRTL ? 'إجمالي الضريبة' : 'Tax'}</dt>
                  <dd className="font-mono font-semibold">{totals.taxLines.toFixed(2)}</dd>
                </div>
                <div className={`flex justify-between gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <dt className="text-gray-600 dark:text-slate-400">{isRTL ? 'مجموع الأعباء' : 'Charges'}</dt>
                  <dd className="font-mono font-semibold">{(totals.chargesValue + totals.chargesTax).toFixed(2)}</dd>
                </div>
                <div
                  className={`flex justify-between gap-2 pt-2 border-t border-amber-200 dark:border-amber-800 ${isRTL ? 'flex-row-reverse' : ''}`}
                >
                  <dt className="font-bold text-gray-900 dark:text-white">{isRTL ? 'الصافي النهائي' : 'Final net'}</dt>
                  <dd className="font-mono font-black text-lg text-amber-800 dark:text-amber-200">{totals.finalNet.toFixed(2)}</dd>
                </div>
                <div className={`flex justify-between gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <dt className="text-gray-600 dark:text-slate-400">{isRTL ? 'المدفوع' : 'Paid'}</dt>
                  <dd className="font-mono font-semibold">{totals.paid.toFixed(2)}</dd>
                </div>
                <div className={`flex justify-between gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <dt className="text-gray-600 dark:text-slate-400">{isRTL ? 'المتبقي' : 'Remaining'}</dt>
                  <dd className="font-mono font-semibold">{totals.remaining.toFixed(2)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div
          className={`border-t border-gray-200 dark:border-slate-700 px-3 py-3 flex flex-wrap gap-2 bg-white dark:bg-slate-900 ${isRTL ? 'flex-row-reverse justify-end' : 'justify-start'}`}
        >
          <button type="button" onClick={resetNew} className={`${button.secondary} text-sm`}>
            {isRTL ? 'جديد F1' : 'New F1'}
          </button>
          <button
            type="button"
            onClick={() => toast.success(isRTL ? 'حفظ' : 'Save', isRTL ? 'سيتم الحفظ عند ربط الـ API' : 'Will save when API is ready')}
            className={`${button.primary} text-sm`}
          >
            <Save className="w-4 h-4" />
            {isRTL ? 'حفظ F10' : 'Save F10'}
          </button>
          <button type="button" onClick={() => soon()} className={`${button.secondary} text-sm`}>
            <Printer className="w-4 h-4" />
            {isRTL ? 'طباعة' : 'Print'}
          </button>
          <button type="button" onClick={() => soon()} className={`${button.secondary} text-sm`}>
            <ThumbsUp className="w-4 h-4" />
            {isRTL ? 'ترحيل' : 'Post'}
          </button>
          <button type="button" onClick={() => soon()} className={`${button.secondary} text-sm text-red-600 dark:text-red-400 border-red-200 dark:border-red-800`}>
            <Ban className="w-4 h-4" />
            {isRTL ? 'إلغاء الفاتورة' : 'Cancel invoice'}
          </button>
        </div>

        <div className="px-4 py-2 border-t border-gray-100 dark:border-slate-800 text-[11px] text-gray-500 dark:text-slate-500 flex flex-wrap gap-4 justify-between">
          <span>F10 — {isRTL ? 'حفظ المتوقع' : 'Save (planned)'}</span>
          <span>F2 — {isRTL ? 'بحث صنف' : 'Item search'}</span>
          <span>F1 — {isRTL ? 'جديد' : 'New'}</span>
        </div>
      </div>
    </div>
  );
}
