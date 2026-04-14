import { useCallback, useEffect, useMemo, useState } from 'react';
import { Ban, FileText, Plus, Printer, Save, ScanBarcode, ThumbsUp, Trash2, X } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { button, form, tableCard, overlayStack, modalCard } from '../ui/theme';
import { toast } from '../Toast';
import { useAuth } from '../../contexts/AuthContext';
import {
  accountingPeriodsApi,
  branchesApi,
  costCentersApi,
  currenciesApi,
  erpCustomersApi,
  inventoryProductsApi,
  paymentTypesApi,
  salesInvoiceApi,
  salesmenApi,
  storesApi,
  type Branch,
  type CostCenter,
  type Currency,
  type ErpCustomer,
  type InventoryProduct,
  type PaymentType,
  type ProductUnitInput,
  type Salesman,
  type Store,
} from '../../lib/api';
import type {
  CreateSalesInvoicePayload,
  SalesInvoiceDetailPayload,
  SalesInvoiceDetailsData,
  SalesInvoiceDetailItem,
} from '../../lib/api';

export interface SalesInvoiceFormProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
  invoiceIdToView?: number | null;
}

type InvoiceLine = {
  id: string;
  productId: string;
  uomId: string;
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
type PaymentRow = { id: string; paymentTypeId: string; amount: number; reference: string };

function branchKey(b: Branch): string {
  return String(b.branchId ?? b.id);
}

function genInvoiceNo(): string {
  const d = new Date();
  const y = String(d.getFullYear()).slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const r = String(Math.floor(Math.random() * 9000) + 1000);
  return `INV-${y}${m}${day}${r}`;
}

/** أول قيمة نصية غير فارغة (يدعم camelCase و PascalCase من الـ API) */
function pickBarcode(...vals: unknown[]): string {
  for (const v of vals) {
    if (v == null) continue;
    const s = typeof v === 'string' ? v.trim() : String(v).trim();
    if (s) return s;
  }
  return '';
}

/** باركود على مستوى الصنف من GET /Products */
function productRowBarcode(p: InventoryProduct): string {
  const r = p as InventoryProduct & { Barcode?: string };
  return pickBarcode(r.barcode, r.Barcode);
}

/** باركود السطر حسب الصنف والوحدة المختارة (وحدة أولاً ثم مستوى المنتج) */
function lineBarcodeForProductAndUom(p: InventoryProduct, uomIdStr: string): string {
  const uid = Number(uomIdStr);
  if (Number.isFinite(uid) && uid > 0) {
    const u = normalizeProductUnits(p).find((x) => Number(x.unitId) === uid);
    if (u) {
      const ub = pickBarcode(u.barcode, (u as ProductUnitInput & { Barcode?: string }).Barcode);
      if (ub) return ub;
    }
  }
  return productRowBarcode(p);
}

function emptyLine(): InvoiceLine {
  return {
    id: crypto.randomUUID?.() ?? `L-${Date.now()}`,
    productId: '',
    uomId: '',
    barcode: '',
    itemName: '',
    unit: '',
    qty: 1,
    unitPrice: 0,
    discount: 0,
    taxRate: 15,
    batch: '',
    expiry: '',
  };
}

/** وحدات الصنف من مصفوفة units أو من حقول البيع/الرئيسي/الشراء في GET /Products */
function normalizeProductUnits(p: InventoryProduct | null | undefined): ProductUnitInput[] {
  if (!p) return [];
  const byId = new Map<number, ProductUnitInput>();
  const add = (row: ProductUnitInput) => {
    const id = Number(row.unitId);
    if (!Number.isFinite(id) || id <= 0) return;
    if (!byId.has(id)) byId.set(id, { ...row, unitId: id });
  };
  for (const u of p.units ?? []) {
    const raw = u as ProductUnitInput & { Barcode?: string };
    add({
      unitId: Number(u.unitId),
      unitName: u.unitName,
      conversionFactor: Number(u.conversionFactor) || 1,
      isBaseUnit: Boolean(u.isBaseUnit),
      isPurchasingUnit: Boolean(u.isPurchasingUnit),
      isSalesUnit: Boolean(u.isSalesUnit),
      barcode: pickBarcode(u.barcode, raw.Barcode),
    });
  }
  if (p.saleUnitId && p.saleUnitId > 0) {
    add({
      unitId: p.saleUnitId,
      unitName: p.saleUnitName,
      conversionFactor: 1,
      isBaseUnit: false,
      isPurchasingUnit: false,
      isSalesUnit: true,
    });
  }
  if (p.mainUnitId && p.mainUnitId > 0) {
    add({
      unitId: p.mainUnitId,
      unitName: p.mainUnitName,
      conversionFactor: 1,
      isBaseUnit: true,
      isPurchasingUnit: false,
      isSalesUnit: false,
    });
  }
  if (p.buyUnitId && p.buyUnitId > 0 && p.buyUnitId !== p.saleUnitId && p.buyUnitId !== p.mainUnitId) {
    add({
      unitId: p.buyUnitId,
      unitName: p.buyUnitName,
      conversionFactor: 1,
      isBaseUnit: false,
      isPurchasingUnit: true,
      isSalesUnit: false,
    });
  }
  return [...byId.values()];
}

function defaultUomIdForProduct(p: InventoryProduct): number {
  const units = normalizeProductUnits(p);
  const sales = units.find((u) => u.isSalesUnit);
  if (sales?.unitId) return sales.unitId;
  const base = units.find((u) => u.isBaseUnit);
  if (base?.unitId) return base.unitId;
  if (units[0]?.unitId) return units[0].unitId;
  if (p.saleUnitId) return p.saleUnitId;
  if (p.mainUnitId) return p.mainUnitId;
  return 0;
}

/** حالة الفاتورة في الـ API: مسودة=1، مرحّل=2، ملغاة=0 (عدّل حسب Swagger إن لزم) */
function mapStatusUiToApi(ui: string): number {
  if (ui === 'posted') return 2;
  if (ui === 'cancelled') return 0;
  return 1;
}

/** نوع الفاتورة: نقدي=1، آجل=2 (حسب مثال Swagger؛ عدّل إن كان العكس عندكم) */
function mapInvoiceTypeUiToApi(ui: string): number {
  return ui === 'credit' ? 2 : 1;
}

function mapInvoiceTypeApiToUi(apiType: number): string {
  return apiType === 2 ? 'credit' : 'cash';
}

function mapStatusApiToUi(status: number): string {
  if (status === 2) return 'posted';
  if (status === 0) return 'cancelled';
  return 'draft';
}

/** تقريب مبالغ JSON لتفادي رفض الخادم بسبب أرقام عشرية طويلة */
function roundMoney(n: number, dp = 2): number {
  const f = 10 ** dp;
  return Math.round((Number(n) || 0) * f) / f;
}

export function SalesInvoiceForm({ language, isDarkMode: _isDarkMode, onClose, invoiceIdToView }: SalesInvoiceFormProps) {
  const isRTL = language === 'ar';
  const { selectedBranch, profile, user } = useAuth();

  const [lookupsLoading, setLookupsLoading] = useState(true);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [storesForBranch, setStoresForBranch] = useState<Store[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [customers, setCustomers] = useState<ErpCustomer[]>([]);
  const [salesmen, setSalesmen] = useState<Salesman[]>([]);
  const [costCentersAll, setCostCentersAll] = useState<CostCenter[]>([]);
  const [paymentTypes, setPaymentTypes] = useState<PaymentType[]>([]);
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [productLineFilter, setProductLineFilter] = useState('');

  const [invoiceNumber, setInvoiceNumber] = useState(genInvoiceNo);
  const [invoiceType, setInvoiceType] = useState<string>('cash');
  const [invoiceStatus, setInvoiceStatus] = useState<string>('draft');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [branchId, setBranchId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [salesRepId, setSalesRepId] = useState('');
  const [currencyId, setCurrencyId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [costCenterId, setCostCenterId] = useState('');

  const [lines, setLines] = useState<InvoiceLine[]>(() => [emptyLine()]);
  const [charges, setCharges] = useState<ChargeRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>(() => [
    { id: 'p1', paymentTypeId: '1', amount: 0, reference: '' },
  ]);

  const [saving, setSaving] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLookupsLoading(true);
      try {
        const [br, cur, cust, reps, cc, pt, prod] = await Promise.all([
          branchesApi.getAll().catch(() => [] as Branch[]),
          currenciesApi.getAll().catch(() => [] as Currency[]),
          erpCustomersApi.getAll().catch(() => [] as ErpCustomer[]),
          salesmenApi.getAll().catch(() => [] as Salesman[]),
          costCentersApi.getAll().catch(() => [] as CostCenter[]),
          paymentTypesApi.getAll().catch(() => [] as PaymentType[]),
          inventoryProductsApi.getAll().catch(() => [] as InventoryProduct[]),
        ]);
        if (cancelled) return;
        setBranches(br);
        setCurrencies(cur);
        setCustomers(cust);
        setSalesmen(reps);
        setCostCentersAll(cc);
        setPaymentTypes(pt);
        setProducts(Array.isArray(prod) ? prod : []);
        if (cur.length && !currencyId) {
          const base = cur.find((c) => c.isBaseCurrency) ?? cur[0];
          setCurrencyId(String(base.id));
        }
        if (pt.length) {
          const firstPt = String(pt[0].paymentTypeId);
          setPayments((prev) =>
            prev.map((p, i) => (i === 0 && p.paymentTypeId === '1' ? { ...p, paymentTypeId: firstPt } : p))
          );
        }
      } finally {
        if (!cancelled) setLookupsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- تهيئة مرة عند الفتح
  }, []);

  useEffect(() => {
    if (branches.length === 0 || branchId !== '') return;
    const sessionBid = selectedBranch?.branchId;
    const hasSession =
      sessionBid != null && branches.some((b) => Number(b.branchId ?? b.id) === Number(sessionBid));
    if (hasSession && sessionBid != null) {
      setBranchId(String(sessionBid));
    } else {
      setBranchId(branchKey(branches[0]));
    }
  }, [branches, branchId, selectedBranch?.branchId]);

  useEffect(() => {
    let cancelled = false;
    const bid = Number(branchId);
    if (!bid) {
      setStoresForBranch([]);
      return;
    }
    void storesApi.getByBranchId(bid).then((list) => {
      if (cancelled) return;
      setStoresForBranch(list);
      setWarehouseId((prev) => {
        const exists = list.some((s) => String(s.storeId) === prev);
        if (exists) return prev;
        return list[0] ? String(list[0].storeId) : '';
      });
    });
    return () => {
      cancelled = true;
    };
  }, [branchId]);

  /** مراكز التكلفة من GET /CostCenters؛ تفضيل فرع الجلسة ثم كل المراكز إن كانت القائمة المصفّاة فارغة */
  const costCentersForSelect = useMemo(() => {
    const active = costCentersAll.filter((c) => c.isActive !== false);
    const list = active.length > 0 ? active : costCentersAll;
    const bid = Number(branchId);
    if (!bid) return list;
    const byBranch = list.filter((c) => !c.branchId || c.branchId === bid);
    return byBranch.length > 0 ? byBranch : list;
  }, [costCentersAll, branchId]);

  const productsForLineSelect = useMemo(() => {
    const q = productLineFilter.trim().toLowerCase();
    const filtered = !q
      ? products
      : products.filter((p) => {
          const name = (p.productName ?? '').toLowerCase();
          const code = (p.proCode ?? '').toLowerCase();
          const bc = productRowBarcode(p).toLowerCase();
          const idStr = String(p.productId);
          return name.includes(q) || code.includes(q) || bc.includes(q) || idStr.includes(q);
        });
    const byId = new Map(products.map((p) => [String(p.productId), p]));
    const selectedIds = new Set(lines.map((l) => l.productId).filter(Boolean));
    const extras: InventoryProduct[] = [];
    for (const id of selectedIds) {
      if (!filtered.some((p) => String(p.productId) === id)) {
        const p = byId.get(id);
        if (p) extras.push(p);
      }
    }
    return extras.length ? [...extras, ...filtered] : filtered;
  }, [products, productLineFilter, lines]);

  const selectedCurrency = useMemo(
    () => currencies.find((c) => String(c.id) === currencyId),
    [currencies, currencyId]
  );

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

  const mapDetailsToLines = useCallback(
    (items: SalesInvoiceDetailItem[]): InvoiceLine[] => {
      const out: InvoiceLine[] = items.map((d, i) => {
        const productId = Number(d.productId) || 0;
        const uomId = Number(d.uomId) || 0;
        const product = products.find((p) => Number(p.productId) === productId);
        const unitNameFromProduct =
          product && uomId > 0
            ? normalizeProductUnits(product).find((u) => Number(u.unitId) === uomId)?.unitName
            : '';
        return {
          id: crypto.randomUUID?.() ?? `L-${Date.now()}-${i}`,
          productId: productId > 0 ? String(productId) : '',
          uomId: uomId > 0 ? String(uomId) : '',
          barcode: pickBarcode(d.barcode, product ? lineBarcodeForProductAndUom(product, String(uomId)) : ''),
          itemName: d.productName || product?.productName || '',
          unit: d.unitName || unitNameFromProduct || '',
          qty: Number(d.qty) || 0,
          unitPrice: Number(d.unitPrice) || 0,
          discount: Number(d.discountAmount) || 0,
          taxRate: Number(d.taxRate) || 0,
          batch: d.batchNumber ?? '',
          expiry: d.expiryDate ? String(d.expiryDate).slice(0, 10) : '',
        };
      });
      return out.length > 0 ? out : [emptyLine()];
    },
    [products]
  );

  useEffect(() => {
    if (!invoiceIdToView || lookupsLoading) return;
    let cancelled = false;
    (async () => {
      setViewLoading(true);
      try {
        const data: SalesInvoiceDetailsData = await salesInvoiceApi.getById(Number(invoiceIdToView));
        if (cancelled) return;
        setInvoiceNumber(data.invoiceNo || `INV-${data.invoiceId}`);
        setInvoiceDate((data.invoiceDate || '').slice(0, 10));
        setInvoiceType(mapInvoiceTypeApiToUi(Number(data.invoiceType)));
        setInvoiceStatus(mapStatusApiToUi(Number(data.status)));
        setBranchId(data.branchId ? String(data.branchId) : '');
        setWarehouseId(data.storeId ? String(data.storeId) : '');
        setCostCenterId(data.costCenterId ? String(data.costCenterId) : '');
        setCustomerId(data.customerId ? String(data.customerId) : '');
        setSalesRepId(data.salesmanId ? String(data.salesmanId) : '');
        setCurrencyId(data.currencyId ? String(data.currencyId) : '');
        setLines(mapDetailsToLines(Array.isArray(data.details) ? data.details : []));
        setCharges(
          (Array.isArray(data.charges) ? data.charges : []).map((c: SalesInvoiceDetailsData['charges'][number], i: number) => ({
            id: crypto.randomUUID?.() ?? `c-${Date.now()}-${i}`,
            name: c.chargeName ?? '',
            value: Number(c.amount) || 0,
            tax: Number(c.taxAmount) || 0,
          }))
        );
        setPayments(
          (() => {
            const rows = (Array.isArray(data.payments) ? data.payments : []).map((p: SalesInvoiceDetailsData['payments'][number], i: number) => ({
              id: crypto.randomUUID?.() ?? `p-${Date.now()}-${i}`,
              paymentTypeId: Number(p.paymentTypeId) > 0 ? String(p.paymentTypeId) : String(paymentTypes[0]?.paymentTypeId ?? 1),
              amount: Number(p.amount) || 0,
              reference: p.refNumber ?? '',
            }));
            if (rows.length > 0) return rows;
            return [
              {
                id: crypto.randomUUID?.() ?? `p-${Date.now()}-0`,
                paymentTypeId: String(paymentTypes[0]?.paymentTypeId ?? 1),
                amount: 0,
                reference: '',
              },
            ];
          })()
        );
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        toast.error(isRTL ? 'فشل عرض الفاتورة' : 'View failed', msg);
      } finally {
        if (!cancelled) setViewLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [invoiceIdToView, lookupsLoading, mapDetailsToLines, paymentTypes, isRTL]);

  const buildDetails = useCallback((): SalesInvoiceDetailPayload[] => {
    const fallbackExpiry = `${invoiceDate}T00:00:00.000Z`;
    const out: SalesInvoiceDetailPayload[] = [];
    for (const l of lines) {
      const pid = Number(l.productId);
      const uid = Number(l.uomId);
      if (!pid || !uid) continue;
      const gross = l.qty * l.unitPrice;
      const discAmt = l.discount;
      const discRate = gross > 0 ? (discAmt / gross) * 100 : 0;
      const afterDisc = Math.max(0, gross - discAmt);
      const taxAmt = (afterDisc * l.taxRate) / 100;
      const net = afterDisc + taxAmt;
      out.push({
        productId: pid,
        uomId: uid,
        qty: roundMoney(l.qty, 4),
        unitPrice: roundMoney(l.unitPrice),
        discountRate: roundMoney(discRate, 4),
        discountAmount: roundMoney(discAmt),
        taxRate: roundMoney(l.taxRate, 4),
        taxAmount: roundMoney(taxAmt),
        netAmount: roundMoney(net),
        totalBeforeDiscount: roundMoney(gross),
        batchNumber: l.batch || '',
        expiryDate: l.expiry ? `${l.expiry}T00:00:00.000Z` : fallbackExpiry,
      });
    }
    return out;
  }, [lines, invoiceDate]);

  const buildPayload = useCallback(
    (forcedStatus?: number): CreateSalesInvoicePayload => {
      const details = buildDetails();
      const status = forcedStatus ?? mapStatusUiToApi(invoiceStatus);
      const bid = Number(branchId) || 0;
      const sid = Number(warehouseId) || 0;
      const cid = Number(customerId) || 0;
      const exch =
        selectedCurrency && selectedCurrency.valuesCurr > 0 ? Number(selectedCurrency.valuesCurr) : 1;

      /** الخادم يرفض amount = 0 في charges — نرسل فقط أعباء بمبلغ أو ضريبة > 0 */
      const chargesPayload = charges
        .filter((c) => (Number(c.value) || 0) > 1e-7 || (Number(c.tax) || 0) > 1e-7)
        .map((c) => ({
          chargeSetupId: 0,
          chargeName: c.name || '',
          amount: roundMoney(Number(c.value) || 0),
          taxRate: 0,
          taxAmount: roundMoney(Number(c.tax) || 0),
          accId: 0,
        }));

      const defaultPt =
        paymentTypes[0]?.paymentTypeId ??
        (Number(payments[0]?.paymentTypeId) > 0 ? Number(payments[0].paymentTypeId) : 1);

      let paymentsPayload = payments
        .map((p) => ({
          paymentTypeId: Number(p.paymentTypeId) > 0 ? Number(p.paymentTypeId) : defaultPt,
          amount: roundMoney(Number(p.amount) || 0),
          refNumber: p.reference || '',
        }))
        .filter((p) => p.amount > 1e-7);

      /**
       * الخادم يفرض أن Amount في payments يكون > 0 تقريباً.
       * فاتورة نقدية بدون إدخال مبلغ في طرق الدفع → نعتبر المدفوع = الصافي كاملاً.
       * فاتورة آجل بدون دفعات → لا نرسل سطر دفع بمبلغ صفر.
       */
      const netRounded = roundMoney(totals.finalNet);
      if (paymentsPayload.length === 0 && netRounded > 1e-7) {
        if (invoiceType === 'cash') {
          paymentsPayload = [{ paymentTypeId: defaultPt, amount: netRounded, refNumber: '' }];
        }
      }

      const paidAmount = roundMoney(paymentsPayload.reduce((s, p) => s + p.amount, 0));
      const remainingAmount = roundMoney(Math.max(0, netRounded - paidAmount));

      return {
        invoiceId: 0,
        invoiceNo: '',
        invoiceDate: `${invoiceDate}T12:00:00.000Z`,
        branchId: bid,
        storeId: sid,
        costCenterId: Number(costCenterId) || 0,
        customerId: cid,
        salesmanId: Number(salesRepId) || 0,
        invoiceType: mapInvoiceTypeUiToApi(invoiceType),
        currencyId: Number(currencyId) || 0,
        exchangeRate: roundMoney(exch, 6),
        status,
        totalBeforeDiscount: roundMoney(totals.beforeDisc),
        discountAmount: roundMoney(totals.disc),
        additionalCharges: roundMoney(totals.chargesValue + totals.chargesTax),
        taxAmount: roundMoney(totals.taxLines + totals.chargesTax),
        netAmount: netRounded,
        paidAmount,
        remainingAmount,
        details,
        charges: chargesPayload,
        payments: paymentsPayload,
      };
    },
    [
      buildDetails,
      invoiceStatus,
      branchId,
      warehouseId,
      customerId,
      costCenterId,
      salesRepId,
      invoiceType,
      currencyId,
      invoiceDate,
      selectedCurrency,
      charges,
      payments,
      paymentTypes,
      totals,
    ]
  );

  const resetNew = useCallback(() => {
    setInvoiceNumber(genInvoiceNo());
    setInvoiceType('cash');
    setInvoiceStatus('draft');
    setInvoiceDate(new Date().toISOString().slice(0, 10));
    setSalesRepId('');
    setCustomerId('');
    setCostCenterId('');
    setLines([emptyLine()]);
    setCharges([]);
    const firstPt = paymentTypes[0] ? String(paymentTypes[0].paymentTypeId) : '1';
    setPayments([{ id: crypto.randomUUID?.() ?? 'p', paymentTypeId: firstPt, amount: 0, reference: '' }]);
    if (branches.length) {
      const sessionBid = selectedBranch?.branchId;
      const hasSession =
        sessionBid != null && branches.some((b) => Number(b.branchId ?? b.id) === Number(sessionBid));
      setBranchId(hasSession && sessionBid != null ? String(sessionBid) : branchKey(branches[0]));
    }
    if (currencies.length) {
      const base = currencies.find((c) => c.isBaseCurrency) ?? currencies[0];
      setCurrencyId(String(base.id));
    }
  }, [branches, currencies, paymentTypes, selectedBranch?.branchId]);

  const submitInvoice = useCallback(
    async (forcedStatus?: number) => {
      if (invoiceIdToView && forcedStatus === 2) {
        setSaving(true);
        try {
          const openPeriods = await accountingPeriodsApi.getOpen();
          const invDate = new Date(`${invoiceDate}T00:00:00`);
          const inRange = openPeriods.find((p) => {
            const start = new Date(p.startDate);
            const end = new Date(p.endDate);
            return invDate >= start && invDate <= end;
          });
          const fallback = openPeriods[0];
          const periodId = Number(inRange?.periodId ?? fallback?.periodId ?? 0);
          if (!periodId || periodId < 1) {
            throw new Error(
              isRTL
                ? 'لا توجد فترة مالية مفتوحة صالحة للترحيل.'
                : 'No valid open accounting period was found for posting.'
            );
          }

          await salesInvoiceApi.postInvoice(Number(invoiceIdToView), {
            periodId,
            responsibleName: profile?.full_name || user?.full_name || '',
          });
          toast.success(
            isRTL ? 'تم الترحيل' : 'Posted',
            isRTL ? 'تم ترحيل الفاتورة بنجاح' : 'Invoice posted successfully'
          );
          setInvoiceStatus('posted');
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          toast.error(isRTL ? 'فشل الترحيل' : 'Post failed', msg);
        } finally {
          setSaving(false);
        }
        return;
      }

      if (invoiceIdToView) {
        toast.info(
          isRTL ? 'وضع العرض' : 'View mode',
          isRTL ? 'هذه فاتورة محفوظة للعرض فقط.' : 'This is a saved invoice in view mode.'
        );
        return;
      }
      const details = buildDetails();
      if (!Number(customerId)) {
        toast.error(isRTL ? 'بيانات ناقصة' : 'Missing data', isRTL ? 'اختر العميل' : 'Select customer');
        return;
      }
      if (!Number(branchId) || !Number(warehouseId)) {
        toast.error(
          isRTL ? 'بيانات ناقصة' : 'Missing data',
          isRTL ? 'اختر الفرع والمستودع' : 'Select branch and store'
        );
        return;
      }
      if (details.length === 0) {
        toast.error(
          isRTL ? 'بيانات ناقصة' : 'Missing data',
          isRTL ? 'أضف سطراً واحداً على الأقل مع رقم الصنف ورقم الوحدة' : 'Add at least one line with product ID and UOM ID'
        );
        return;
      }

       const payload = buildPayload(forcedStatus);
      // const bodyJson = JSON.stringify(payload, null, 2);
      // console.groupCollapsed(
      //   '%c SalesInvoice POST body (Swagger) ',
      //   'background:#0d9488;color:#fff;padding:2px 6px;border-radius:3px;font-weight:bold'
      // );
      // console.log(bodyJson);
      // console.groupEnd();

      if (invoiceType === 'cash' && payload.paidAmount < payload.netAmount - 1e-6) {
        toast.error(
          isRTL ? 'فاتورة نقدية' : 'Cash invoice',
          isRTL
            ? 'مجموع طرق الدفع أقل من الصافي النهائي. أكمل المبلغ أو اختر «آجل».'
            : 'Total payments are less than net. Complete the amount or choose Credit.'
        );
        return;
      }

      setSaving(true);
      try {
        await salesInvoiceApi.create(payload);
        toast.success(
          isRTL ? 'تم الحفظ' : 'Saved',
          isRTL ? 'تم إرسال فاتورة المبيعات إلى الخادم' : 'Sales invoice was sent to the server'
        );
        resetNew();
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        toast.error(isRTL ? 'فشل الحفظ' : 'Save failed', msg);
      } finally {
        setSaving(false);
      }
    },
    [
      invoiceIdToView,
      profile?.full_name,
      user?.full_name,
      invoiceDate,
      buildDetails,
      buildPayload,
      branchId,
      warehouseId,
      customerId,
      invoiceType,
      isRTL,
      resetNew,
    ]
  );

  const soon = () =>
    toast.info(
      isRTL ? 'تنبيه' : 'Notice',
      isRTL ? 'سيتم ربط هذه العملية لاحقاً عند تجهيز الـ API.' : 'This will be wired when the API is ready.'
    );

  const updateLine = (id: string, patch: Partial<InvoiceLine>) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const removeLine = (id: string) => {
    setLines((prev) => (prev.length <= 1 ? [emptyLine()] : prev.filter((l) => l.id !== id)));
  };

  const addLine = () => setLines((prev) => [...prev, emptyLine()]);

  const addCharge = () =>
    setCharges((prev) => [...prev, { id: crypto.randomUUID?.() ?? `c-${Date.now()}`, name: '', value: 0, tax: 0 }]);

  const addPaymentRow = () => {
    const firstPt = paymentTypes[0] ? String(paymentTypes[0].paymentTypeId) : '1';
    setPayments((prev) => [...prev, { id: crypto.randomUUID?.() ?? `p-${Date.now()}`, paymentTypeId: firstPt, amount: 0, reference: '' }]);
  };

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
          {(lookupsLoading || viewLoading) && (
            <p className="text-sm text-amber-700 dark:text-amber-300 font-medium">
              {viewLoading
                ? isRTL
                  ? 'جاري تحميل تفاصيل الفاتورة…'
                  : 'Loading invoice details…'
                : isRTL
                  ? 'جاري تحميل الفروع والقوائم…'
                  : 'Loading branches and lookups…'}
            </p>
          )}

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
                  <option value="">{isRTL ? '— اختر —' : '— Select —'}</option>
                  {branches.map((b) => {
                    const k = branchKey(b);
                    return (
                      <option key={k} value={k}>
                        {b.branchName}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'المستودع' : 'Warehouse'}</label>
                <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className={form.select} disabled={!storesForBranch.length}>
                  <option value="">{isRTL ? '— اختر —' : '— Select —'}</option>
                  {storesForBranch.map((s) => (
                    <option key={s.storeId} value={String(s.storeId)}>
                      {s.storeName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={form.label(isRTL)}>{isRTL ? 'العملة' : 'Currency'}</label>
                <select value={currencyId} onChange={(e) => setCurrencyId(e.target.value)} className={form.select}>
                  <option value="">{isRTL ? '— اختر —' : '— Select —'}</option>
                  {currencies.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.currencyName} ({c.currencyShorcut})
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
                      <option key={c.customerId} value={String(c.customerId)}>
                        {isRTL ? c.customerName || c.customerNameEn : c.customerNameEn || c.customerName}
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
                    {salesmen.map((r) => (
                      <option key={r.salesmanId} value={String(r.salesmanId)}>
                        {isRTL ? r.salesmanNameAr || r.salesmanNameEn : r.salesmanNameEn || r.salesmanNameAr}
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
                  {costCentersForSelect.map((c) => (
                    <option key={c.costCenterId} value={String(c.costCenterId)}>
                      {c.costCenterCode ? `${c.costCenterCode} — ${c.costCenterName}` : c.costCenterName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className={tableCard}>
            <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                <ScanBarcode className="w-5 h-5" />
                <span>{isRTL ? 'أصناف الفاتورة' : 'Line items'}</span>
              </div>
              <div className={`flex flex-1 min-w-[12rem] max-w-md items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <label className="text-xs text-gray-600 dark:text-slate-400 whitespace-nowrap">
                  {isRTL ? 'تصفية الأصناف' : 'Filter'}
                </label>
                <input
                  type="search"
                  value={productLineFilter}
                  onChange={(e) => setProductLineFilter(e.target.value)}
                  placeholder={isRTL ? 'اسم، كود، باركود…' : 'Name, code, barcode…'}
                  className={`${form.input} !py-1.5 text-xs flex-1`}
                />
              </div>
              <button type="button" onClick={addLine} className={`${button.secondary} py-2 px-3 text-sm`}>
                <Plus className="w-4 h-4" />
                {isRTL ? 'سطر' : 'Row'}
              </button>
            </div>
            <p className="px-4 py-2 text-xs text-gray-600 dark:text-slate-400">
              {isRTL
                ? 'الأصناف والوحدات من GET /Products (وحدات الصنف في الحقل units أو من وحدات البيع/الأساسي).'
                : 'Products and units from GET /Products (units array or sale/main unit fields).'}
            </p>
            <div className="overflow-x-auto" dir={isRTL ? 'rtl' : 'ltr'}>
              <table className="w-full min-w-[1040px]">
                <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
                  <tr className="text-xs font-semibold text-gray-600 dark:text-slate-300">
                    <th className="px-2 py-2 min-w-[10rem]">{isRTL ? 'الصنف' : 'Product'}</th>
                    <th className="px-2 py-2 min-w-[6rem]">{isRTL ? 'الوحدة' : 'UOM'}</th>
                    <th className="px-2 py-2">{isRTL ? 'الباركود' : 'Barcode'}</th>
                    <th className="px-2 py-2">{isRTL ? 'اسم الصنف' : 'Item'}</th>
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
                    const lineProduct = products.find((p) => String(p.productId) === l.productId);
                    const lineUnits = normalizeProductUnits(lineProduct ?? null);
                    return (
                      <tr key={l.id}>
                        <td className="px-2 py-2">
                          <select
                            value={l.productId}
                            onChange={(e) => {
                              const v = e.target.value;
                              if (!v) {
                                updateLine(l.id, {
                                  productId: '',
                                  uomId: '',
                                  barcode: '',
                                  itemName: '',
                                  unit: '',
                                  unitPrice: 0,
                                });
                                return;
                              }
                              const prod = products.find((p) => String(p.productId) === v);
                              if (!prod) return;
                              const uid = defaultUomIdForProduct(prod);
                              const uoms = normalizeProductUnits(prod);
                              const uName =
                                uoms.find((u) => u.unitId === uid)?.unitName ??
                                prod.saleUnitName ??
                                prod.mainUnitName ??
                                '';
                              updateLine(l.id, {
                                productId: v,
                                uomId: uid > 0 ? String(uid) : '',
                                barcode: lineBarcodeForProductAndUom(prod, uid > 0 ? String(uid) : ''),
                                itemName: prod.productName ?? '',
                                unit: uName,
                                unitPrice: Number(prod.defaultSalesPrice) || 0,
                              });
                            }}
                            className={`${form.select} !py-1.5 text-xs max-w-[14rem]`}
                          >
                            <option value="">{isRTL ? '— اختر الصنف —' : '— Select product —'}</option>
                            {productsForLineSelect.map((p) => (
                              <option key={p.productId} value={String(p.productId)}>
                                {p.productName}
                                {p.proCode ? ` (${p.proCode})` : ` (#${p.productId})`}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-2 py-2">
                          <select
                            value={l.uomId}
                            disabled={!l.productId || lineUnits.length === 0}
                            onChange={(e) => {
                              const uid = e.target.value;
                              const uname =
                                lineUnits.find((u) => String(u.unitId) === uid)?.unitName ?? '';
                              const bc = lineProduct
                                ? lineBarcodeForProductAndUom(lineProduct, uid)
                                : '';
                              updateLine(l.id, { uomId: uid, unit: uname, barcode: bc });
                            }}
                            className={`${form.select} !py-1.5 text-xs min-w-[5.5rem]`}
                          >
                            <option value="">{isRTL ? '—' : '—'}</option>
                            {lineUnits.map((u) => (
                              <option key={u.unitId} value={String(u.unitId)}>
                                {u.unitName || `#${u.unitId}`}
                              </option>
                            ))}
                          </select>
                        </td>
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
                            onChange={(e) => {
                              if (!l.productId) updateLine(l.id, { itemName: e.target.value });
                            }}
                            readOnly={Boolean(l.productId)}
                            className={`${form.input} !py-1.5 text-xs ${l.productId ? 'bg-gray-50 dark:bg-slate-800/50' : ''}`}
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
                      <button type="button" onClick={() => setCharges((p) => p.filter((x) => x.id !== c.id))} className="p-1 text-red-600">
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
                      value={p.paymentTypeId}
                      onChange={(e) => setPayments((prev) => prev.map((x) => (x.id === p.id ? { ...x, paymentTypeId: e.target.value } : x)))}
                      className={`${form.select} !py-1 text-xs flex-1 min-w-[100px]`}
                    >
                      {paymentTypes.length === 0 ? (
                        <>
                          <option value="1">{isRTL ? 'نقدي' : 'Cash'}</option>
                          <option value="2">{isRTL ? 'بطاقة' : 'Card'}</option>
                          <option value="3">{isRTL ? 'تحويل' : 'Transfer'}</option>
                        </>
                      ) : (
                        paymentTypes.map((pt) => (
                          <option key={pt.paymentTypeId} value={String(pt.paymentTypeId)}>
                            {pt.paymentTypeName}
                          </option>
                        ))
                      )}
                    </select>
                    <input
                      type="number"
                      value={p.amount}
                      min={0}
                      step={0.01}
                      onChange={(e) => setPayments((prev) => prev.map((x) => (x.id === p.id ? { ...x, amount: Number(e.target.value) || 0 } : x)))}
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
                <div className={`flex justify-between gap-2 pt-2 border-t border-amber-200 dark:border-amber-800 ${isRTL ? 'flex-row-reverse' : ''}`}>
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
          <button type="button" onClick={resetNew} disabled={saving || viewLoading} className={`${button.secondary} text-sm`}>
            {isRTL ? 'جديد F1' : 'New F1'}
          </button>
          <button
            type="button"
            disabled={saving || lookupsLoading || viewLoading || Boolean(invoiceIdToView)}
            onClick={() => void submitInvoice()}
            className={`${button.primary} text-sm`}
          >
            <Save className="w-4 h-4" />
            {isRTL ? 'حفظ' : 'Save'}
          </button>
          <button type="button" onClick={() => soon()} className={`${button.secondary} text-sm`}>
            <Printer className="w-4 h-4" />
            {isRTL ? 'طباعة' : 'Print'}
          </button>
          <button
            type="button"
            disabled={saving || lookupsLoading || viewLoading}
            onClick={() => void submitInvoice(2)}
            className={`${button.secondary} text-sm`}
          >
            <ThumbsUp className="w-4 h-4" />
            {isRTL ? 'ترحيل' : 'Post'}
          </button>
          <button type="button" onClick={() => soon()} className={`${button.secondary} text-sm text-red-600 dark:text-red-400 border-red-200 dark:border-red-800`}>
            <Ban className="w-4 h-4" />
            {isRTL ? 'إلغاء الفاتورة' : 'Cancel invoice'}
          </button>
        </div>

        <div className="px-4 py-2 border-t border-gray-100 dark:border-slate-800 text-[11px] text-gray-500 dark:text-slate-500 flex flex-wrap gap-4 justify-between">
          <span>F10 — {isRTL ? 'حفظ عبر POST /SalesInvoice' : 'Save via POST /SalesInvoice'}</span>
          <span>F2 — {isRTL ? 'بحث صنف' : 'Item search'}</span>
          <span>F1 — {isRTL ? 'جديد' : 'New'}</span>
        </div>
      </div>
    </div>
  );
}
