import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import {
  ArrowRightLeft,
  Warehouse,
  Calendar,
  Package,
  Trash2,
  Plus,
  Printer,
  Save,
  CheckCircle2,
  XCircle,
  ClipboardList,
  Loader2,
  Search,
} from 'lucide-react';
import type { InventoryIssueLine } from '../../types/inventoryIssue';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard, form, button } from '../ui/theme';
import { ManagementHeader } from '../ui';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import { toast } from '../Toast';
import { useAuth } from '../../contexts/AuthContext';
import { stockTransferApi, type StockTransferDto, type StockTransferDetailDto } from '../../lib/api/endpoints/stockTransfer';
import { branchesApi } from '../../lib/api/endpoints/branches';
import { storesApi } from '../../lib/api/endpoints/stores';
import { lookupsApi } from '../../lib/api/endpoints/lookups';
import { currenciesApi } from '../../lib/api/endpoints/currencies';
import { unitsApi } from '../../lib/api/endpoints/units';
import { enrichStockDetailDisplayRows } from '../../lib/inventory/enrichStockDetailDisplay';

interface InventoryTransferManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

/** سطر تفصيل مع معرفات للـ API */
interface TransferLineForm extends InventoryIssueLine {
  itemId: number;
  unitId: number;
}

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

export function InventoryTransferManagement({ language, isDarkMode, onClose }: InventoryTransferManagementProps) {
  const isRTL = language === 'ar';
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [list, setList] = useState<StockTransferDto[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [transfer, setTransfer] = useState<StockTransferDto | null>(null);

  const [branches, setBranches] = useState<Array<{ id: number; name: string }>>([]);
  const [fromStores, setFromStores] = useState<Array<{ id: number; name: string }>>([]);
  const [toStores, setToStores] = useState<Array<{ id: number; name: string }>>([]);
  const [currencies, setCurrencies] = useState<Array<{ id: number; name: string }>>([]);
  const [products, setProducts] = useState<Array<{ id: number; name: string; barcode?: string }>>([]);
  const [units, setUnits] = useState<Array<{ id: number; name: string }>>([]);

  const [date, setDate] = useState<string>(todayIso());
  const [fromBranchId, setFromBranchId] = useState<number | ''>('');
  const [fromStoreId, setFromStoreId] = useState<number | ''>('');
  const [toBranchId, setToBranchId] = useState<number | ''>('');
  const [toStoreId, setToStoreId] = useState<number | ''>('');
  const [currencyId, setCurrencyId] = useState<number | ''>('');
  const [exchangeRate, setExchangeRate] = useState<string>('1');
  const [reference, setReference] = useState<string>('');
  const [issueParty, setIssueParty] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [lines, setLines] = useState<TransferLineForm[]>([]);
  const [nextLineId, setNextLineId] = useState<number>(1);

  const [selectedItemId, setSelectedItemId] = useState<number | ''>('');
  const [itemSearchQuery, setItemSearchQuery] = useState<string>('');
  const [itemDropdownOpen, setItemDropdownOpen] = useState<boolean>(false);
  const itemDropdownRef = useRef<HTMLDivElement>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<string>('');
  const [price, setPrice] = useState<string>('');

  const documentNumber = transfer?.transferNumber ?? (isRTL ? 'جديد' : 'New');
  const isPosted = transfer != null && (transfer.status === 2 || (transfer.datePosted != null && transfer.datePosted !== ''));
  const canEdit = !isPosted;

  const canAddLine = useMemo(
    () => canEdit && Boolean(selectedItemId && selectedUnitId && Number(quantity) > 0),
    [canEdit, selectedItemId, selectedUnitId, quantity],
  );

  const totalQuantity = useMemo(
    () => lines.reduce((sum, l) => sum + (Number.isFinite(l.quantity) ? l.quantity : 0), 0),
    [lines],
  );

  const totalAmount = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity * l.price, 0),
    [lines],
  );

  /** أصناف مُصفّاة للبحث بالاسم أو الباركود (حد أقصى 50) */
  const filteredProductsForItem = useMemo(() => {
    const q = (itemSearchQuery ?? '').trim().toLowerCase();
    if (!q) return products.slice(0, 50);
    return products.filter(
      (p) =>
        (p.name ?? '').toLowerCase().includes(q) ||
        (p.barcode ?? '').toLowerCase().includes(q)
    ).slice(0, 50);
  }, [products, itemSearchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (itemDropdownRef.current && !itemDropdownRef.current.contains(e.target as Node)) {
        setItemDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadStoresByBranch = useCallback(async (branchIdValue: number | '', setStores: (s: Array<{ id: number; name: string }>) => void, setStoreId: React.Dispatch<React.SetStateAction<number | ''>>) => {
    if (!branchIdValue || Number(branchIdValue) <= 0) {
      setStores([]);
      setStoreId('');
      return;
    }
    try {
      const storeRes = await storesApi.getByBranchId(Number(branchIdValue));
      const storeList = storeRes.map((s) => ({ id: s.storeId, name: s.storeName }));
      setStores(storeList);
      setStoreId((prev) => (storeList.some((s) => s.id === prev) ? prev : storeList[0]?.id ?? ''));
    } catch (e) {
      console.error(e);
      setStores([]);
      setStoreId('');
    }
  }, []);

  const loadLookups = useCallback(async () => {
    try {
      const [branchRes, currRes, prodRes, unitRes] = await Promise.all([
        branchesApi.getAll().catch(() => []),
        currenciesApi.getAll().catch(() => []),
        lookupsApi.getProducts().catch(() => []),
        unitsApi.getAll().catch(() => []),
      ]);
      setBranches(branchRes.map((b) => ({ id: b.branchId ?? b.id, name: b.branchName ?? '' })));
      setCurrencies(currRes.map((c) => ({ id: c.id, name: c.currencyName ?? c.currencyShorcut ?? '' })));
      setProducts(prodRes.map((p) => ({ id: p.id, name: p.name, barcode: p.barcode })));
      setUnits(unitRes.map((u) => ({ id: u.unitId, name: u.unitName })));
      if (branchRes.length > 0 && !fromBranchId) setFromBranchId(branchRes[0].branchId ?? branchRes[0].id);
      if (branchRes.length > 0 && !toBranchId) setToBranchId(branchRes[0].branchId ?? branchRes[0].id);
      if (currRes.length > 0 && !currencyId) setCurrencyId(currRes[0].id);
      if (unitRes.length > 0 && !selectedUnitId) setSelectedUnitId(unitRes[0].unitId);
    } catch (e) {
      console.error(e);
      setError(isRTL ? 'فشل تحميل القوائم' : 'Failed to load lookups');
    }
  }, []);

  const loadList = useCallback(async () => {
    try {
      const data = await stockTransferApi.getAll();
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setList([]);
    }
  }, []);

  const loadExchangeRateByCurrency = useCallback(async (id: number | '') => {
    if (!id || Number(id) <= 0) { setExchangeRate('1'); return; }
    try {
      const data = await stockTransferApi.getExchangeRate(Number(id));
      if (data != null && Number.isFinite(data.exchangeRate)) setExchangeRate(String(data.exchangeRate));
    } catch (e) {
      console.error(e);
      setExchangeRate('1');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([loadLookups(), loadList()]).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [loadLookups, loadList]);

  useEffect(() => {
    loadStoresByBranch(fromBranchId, setFromStores, setFromStoreId);
  }, [fromBranchId, loadStoresByBranch]);

  useEffect(() => {
    loadStoresByBranch(toBranchId, setToStores, setToStoreId);
  }, [toBranchId, loadStoresByBranch]);

  useEffect(() => {
    loadExchangeRateByCurrency(currencyId);
  }, [currencyId, loadExchangeRateByCurrency]);

  useEffect(() => {
    if (selectedId == null) {
      setTransfer(null);
      setDate(todayIso());
      setExchangeRate('1');
      setReference('');
      setIssueParty('');
      setNotes('');
      setLines([]);
      setNextLineId(1);
      return;
    }
    setLoading(true);
    stockTransferApi
      .getById(selectedId)
      .then(async (r) => {
        setTransfer(r ?? null);
        if (r) {
          setDate(r.transferDate?.slice(0, 10) ?? todayIso());
          setFromBranchId(r.fromBranchId);
          setFromStoreId(r.fromStoreId);
          setToBranchId(r.toBranchId);
          setToStoreId(r.toStoreId);
          setCurrencyId(r.currencyId);
          setExchangeRate(String(r.exchangeRate ?? 1));
          setReference(r.reference ?? '');
          setNotes(r.notes ?? '');
          let mapped: TransferLineForm[];
          try {
            const displayRows = await enrichStockDetailDisplayRows(r.details ?? []);
            mapped = (r.details ?? []).map((d: StockTransferDetailDto, i: number) => ({
              id: d.detailId || i + 1,
              itemId: d.itemId,
              unitId: d.unitId,
              itemNumber: displayRows[i]?.itemNumber ?? d.barcode ?? '',
              itemName: displayRows[i]?.itemName ?? d.itemName ?? '',
              unit: displayRows[i]?.unit ?? d.unitName ?? '',
              availableQuantity: d.availableQty ?? 0,
              quantity: d.quantity,
              price: d.price,
            }));
          } catch {
            mapped = (r.details ?? []).map((d: StockTransferDetailDto, i: number) => ({
              id: d.detailId || i + 1,
              itemId: d.itemId,
              unitId: d.unitId,
              itemNumber: d.barcode ?? '',
              itemName: d.itemName ?? '',
              unit: d.unitName ?? '',
              availableQuantity: d.availableQty ?? 0,
              quantity: d.quantity,
              price: d.price,
            }));
          }
          setLines(mapped);
          setNextLineId(mapped.length + 1);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedId]);

  const handleAddLine = () => {
    if (!canAddLine || !selectedItemId || !selectedUnitId) return;
    const product = products.find((p) => p.id === selectedItemId);
    const unit = units.find((u) => u.id === selectedUnitId);
    const qty = Number(quantity);
    const pr = Number(price) || 0;
    const newLine: TransferLineForm = {
      id: nextLineId,
      itemId: selectedItemId,
      unitId: selectedUnitId,
      itemNumber: product?.barcode ?? '',
      itemName: product?.name ?? '',
      unit: unit?.name ?? '',
      availableQuantity: 0,
      quantity: qty,
      price: pr,
    };
    setLines((prev) => [...prev, newLine]);
    setNextLineId((id) => id + 1);
    setSelectedItemId('');
    setItemSearchQuery('');
    setItemDropdownOpen(false);
    setSelectedUnitId('');
    setQuantity('');
    setPrice('');
  };

  const handleDeleteLine = (id: number) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const handleNew = useCallback(() => {
    setSelectedId(null);
    setTransfer(null);
    setDate(todayIso());
    setExchangeRate('1');
    setReference('');
    setIssueParty('');
    setNotes('');
    setLines([]);
    setNextLineId(1);
    setError(null);
  }, []);

  const handleSave = async () => {
    if (lines.length === 0) {
      setError(isRTL ? 'أضف صنفاً واحداً على الأقل' : 'Add at least one item');
      toast.warning(isRTL ? 'بيانات ناقصة' : 'Missing Data', isRTL ? 'أضف صنفاً واحداً على الأقل' : 'Add at least one item');
      return;
    }
    const missing: string[] = [];
    if (!fromBranchId || Number(fromBranchId) <= 0) missing.push(isRTL ? 'الفرع (من)' : 'From Branch');
    if (!fromStoreId || Number(fromStoreId) <= 0) missing.push(isRTL ? 'المخزن (من)' : 'From Store');
    if (!toBranchId || Number(toBranchId) <= 0) missing.push(isRTL ? 'الفرع (إلى)' : 'To Branch');
    if (!toStoreId || Number(toStoreId) <= 0) missing.push(isRTL ? 'المخزن (إلى)' : 'To Store');
    if (!currencyId || Number(currencyId) <= 0) missing.push(isRTL ? 'العملة' : 'Currency');
    if (missing.length > 0) {
      setError(isRTL ? `يجب اختيار: ${missing.join('، ')}` : `Required: ${missing.join(', ')}`);
      toast.warning(isRTL ? 'بيانات ناقصة' : 'Missing Data', isRTL ? `يجب اختيار: ${missing.join('، ')}` : `Please select: ${missing.join(', ')}`);
      return;
    }
    const userId = user?.id ? Number(user.id) : 0;
    if (!userId) {
      setError(isRTL ? 'يجب تحديد حساب المستخدم - سجّل الدخول أولاً' : 'User account must be specified - Please log in first');
      toast.warning(isRTL ? 'حساب المستخدم' : 'User Account', isRTL ? 'يجب تسجيل الدخول أولاً' : 'Please log in first');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        transferDate: date,
        fromBranchId: Number(fromBranchId),
        fromStoreId: Number(fromStoreId),
        toBranchId: Number(toBranchId),
        toStoreId: Number(toStoreId),
        currencyId: Number(currencyId),
        exchangeRate: Number(exchangeRate) || 1,
        reference,
        userId,
        responsibleName: user?.full_name ?? '',
        notes: issueParty ? `${isRTL ? 'جهة الصرف: ' : 'Issue to: '}${issueParty}${notes ? '\n' + notes : ''}` : notes,
        details: lines.map((l) => ({
          itemId: l.itemId,
          unitId: l.unitId,
          quantity: l.quantity,
          price: l.price,
        })),
      };
      if (transfer?.transferId) {
        await stockTransferApi.update(transfer.transferId, payload);
        if (selectedId === transfer.transferId) await loadList();
      } else {
        const created = await stockTransferApi.create(payload);
        await loadList();
        if (created?.transferId) setSelectedId(created.transferId);
      }
      toast.success(isRTL ? 'تم الحفظ' : 'Saved', isRTL ? 'تم حفظ سند التحويل بنجاح' : 'Transfer saved successfully');
    } catch (e) {
      setError(e instanceof Error ? e.message : (isRTL ? 'فشل الحفظ' : 'Save failed'));
      toast.error(isRTL ? 'فشل الحفظ' : 'Save failed', e instanceof Error ? e.message : '');
    } finally {
      setSaving(false);
    }
  };

  const handlePost = async () => {
    const docId = transfer?.transferId ?? selectedId ?? null;
    if (!docId || docId <= 0) {
      setError(isRTL ? 'احفظ السند أولاً ثم ترحيله' : 'Save the document first, then post');
      toast.warning(isRTL ? 'ترحيل' : 'Post', isRTL ? 'احفظ السند أولاً' : 'Save the document first');
      return;
    }
    setPosting(true);
    setError(null);
    try {
      await stockTransferApi.post(docId);
      await loadList();
      setTransfer(await stockTransferApi.getById(docId) ?? null);
      toast.success(isRTL ? 'تم الترحيل' : 'Posted', isRTL ? 'تم ترحيل السند بنجاح' : 'Transfer posted successfully');
    } catch (e) {
      setError(e instanceof Error ? e.message : (isRTL ? 'فشل الترحيل' : 'Post failed'));
      toast.error(isRTL ? 'فشل الترحيل' : 'Post failed', e instanceof Error ? e.message : '');
    } finally {
      setPosting(false);
    }
  };

  const handleCancelDoc = () => {
    toast.info(isRTL ? 'إلغاء السند' : 'Cancel document', isRTL ? 'سيتم تفعيل إلغاء السند من الـ API لاحقاً' : 'Document cancellation will be available via API later.');
  };

  const handlePrint = () => {
    toast.info(isRTL ? 'طباعة' : 'Print', isRTL ? 'سيتم تفعيل الطباعة عند ربط التقارير' : 'Print will be enabled when reports are connected.');
  };

  if (loading && list.length === 0 && !selectedId) {
    return (
      <div className={`${overlay} ${isDarkMode ? 'dark' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="flex items-center justify-center min-h-[200px]">
          <Loader2 className="w-10 h-10 text-rose-500 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${overlay} ${isDarkMode ? 'dark' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        className={`${modalCard} ${managementMaxWidth} mx-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <ManagementHeader
          icon={<ArrowRightLeft className="w-8 h-8" />}
          title={isRTL ? 'التحويل المخزني' : 'Inventory Transfer'}
          subtitle={
            isRTL
              ? 'إنشاء سندات تحويل مخزني بتجربة حديثة ومتناسقة مع النظام'
              : 'Create inventory transfer vouchers with a modern, consistent experience'
          }
          isRTL={isRTL}
          onClose={onClose}
          section="inventory"
        />

        <div className={`flex-1 overflow-y-auto ${contentPadding} custom-scrollbar`}>
          {error && (
            <div className="mx-4 mt-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            <div className="flex flex-wrap items-center gap-3 px-2">
              <span className="text-sm text-gray-600 dark:text-slate-400">{isRTL ? 'عرض سند موجود:' : 'View document:'}</span>
              <select
                value={selectedId ?? ''}
                onChange={(e) => setSelectedId(e.target.value ? Number(e.target.value) : null)}
                className={form.select + ' min-w-[200px]'}
              >
                <option value="">{isRTL ? '-- اختر سنداً للعرض --' : '-- Choose document --'}</option>
                {list.map((t) => (
                  <option key={t.transferId} value={t.transferId}>
                    #{t.transferNumber} - {t.transferDate?.slice(0, 10)}
                  </option>
                ))}
              </select>
              <PermissionGate moduleKey="inventory-transfer" permissionKey={PERMISSIONS.ADD}>
                <button type="button" onClick={handleNew} className={button.primary}>
                  <Plus className="w-4 h-4" />
                  {isRTL ? 'سند جديد' : 'New document'}
                </button>
              </PermissionGate>
            </div>

            {/* بيانات السند */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6 md:p-8">
              <div className={`flex items-center gap-3 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-300">
                  <Warehouse className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-800 dark:text-slate-200">
                    {isRTL ? 'بيانات السند' : 'Document details'}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {isRTL
                      ? 'املأ بيانات السند الأساسية (من فرع/مخزن، إلى فرع/مخزن، العملة) قبل إضافة تفاصيل الأصناف.'
                      : 'Fill basic document information (from/to branch and store, currency) before adding item details.'}
                  </p>
                </div>
              </div>

              <div className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 ${isRTL ? 'md:text-right' : ''}`}>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'رقم السند' : 'Document No.'}</label>
                  <input type="text" value={documentNumber} readOnly className={`${form.input} bg-gray-100 dark:bg-slate-700`} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'التاريخ' : 'Date'}</label>
                  <div className="relative">
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} disabled={!canEdit} className={form.input} />
                    <Calendar className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-4' : 'right-4'}`} />
                  </div>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'الفرع (من)' : 'From Branch'}</label>
                  <select value={fromBranchId} onChange={(e) => setFromBranchId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                    <option value="">{isRTL ? '- اختر -' : '- Select -'}</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'المخزن (من)' : 'From Store'}</label>
                  <select value={fromStoreId} onChange={(e) => setFromStoreId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                    <option value="">{isRTL ? '- اختر -' : '- Select -'}</option>
                    {fromStores.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'الفرع (إلى)' : 'To Branch'}</label>
                  <select value={toBranchId} onChange={(e) => setToBranchId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                    <option value="">{isRTL ? '- اختر -' : '- Select -'}</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'المخزن (إلى)' : 'To Store'}</label>
                  <select value={toStoreId} onChange={(e) => setToStoreId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                    <option value="">{isRTL ? '- اختر -' : '- Select -'}</option>
                    {toStores.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'العملة' : 'Currency'}</label>
                  <select value={currencyId} onChange={(e) => setCurrencyId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                    <option value="">{isRTL ? '- اختر -' : '- Select -'}</option>
                    {currencies.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'سعر الصرف' : 'Exchange rate'}</label>
                  <input type="text" readOnly value={exchangeRate} className={`${form.input} bg-gray-50 dark:bg-slate-700`} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'المرجع' : 'Reference'}</label>
                  <input type="text" value={reference} onChange={(e) => setReference(e.target.value)} disabled={!canEdit} className={form.input} placeholder={isRTL ? 'رقم مرجع' : 'Reference'} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'جهة التحويل / الصرف' : 'Transfer / issue party'}</label>
                  <input type="text" value={issueParty} onChange={(e) => setIssueParty(e.target.value)} disabled={!canEdit} className={form.input} placeholder={isRTL ? 'مثال: قسم الصيانة' : 'e.g. Maintenance dept'} />
                </div>
                <div className="md:col-span-2 xl:col-span-4">
                  <label className={form.label(isRTL)}>{isRTL ? 'ملاحظات' : 'Notes'}</label>
                  <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} disabled={!canEdit} className={`${form.input} min-h-[70px] resize-y`} placeholder={isRTL ? 'ملاحظات إضافية' : 'Additional notes'} />
                </div>
              </div>
            </div>

            {/* تفاصيل السند - الأصناف */}
            <div className={tableCard}>
              <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-slate-700">
                <div className={`flex flex-col md:flex-row gap-4 md:items-end ${isRTL ? 'md:flex-row-reverse' : ''}`}>
                  <div className={`flex-1 space-y-2 ${isRTL ? 'text-right' : ''}`}>
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-xl text-rose-600 dark:text-rose-300">
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                          {isRTL ? 'تفاصيل السند (الأصناف)' : 'Document item details'}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                          {isRTL
                            ? 'اختر الصنف والكمية وسعر الصرف ليتم إضافته في تفاصيل السند.'
                            : 'Select item, quantity and price to add it to the document.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* سطر إدخال صنف جديد */}
                <div className={`mt-4 grid grid-cols-1 md:grid-cols-5 gap-3 ${isRTL ? 'md:text-right' : ''}`}>
                  <div className="md:col-span-2 relative" ref={itemDropdownRef}>
                    <label className={form.label(isRTL)}>{isRTL ? 'الصنف (ابحث بالاسم أو الباركود)' : 'Item (search by name or barcode)'}</label>
                    <div className="relative">
                      <Search className={`absolute w-4 h-4 text-gray-400 top-1/2 -translate-y-1/2 z-10 ${isRTL ? 'right-3' : 'left-3'}`} />
                      <input
                        type="text"
                        value={selectedItemId ? (products.find((p) => p.id === selectedItemId)?.name ?? '') : itemSearchQuery}
                        onChange={(e) => {
                          const v = e.target.value;
                          setItemSearchQuery(v);
                          if (selectedItemId) setSelectedItemId('');
                          setItemDropdownOpen(true);
                        }}
                        onFocus={() => setItemDropdownOpen(true)}
                        disabled={!canEdit}
                        placeholder={isRTL ? ' اكتب للبحث أو اختر...' : ' Type to search or select...'}
                        className={`${form.input} w-full ${isRTL ? 'pr-10 pl-3' : 'pl-10 pr-3'}`}
                        autoComplete="off"
                      />
                      {itemDropdownOpen && canEdit && (
                        <ul
                          className="absolute z-20 w-full mt-1 max-h-56 overflow-y-auto rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-lg py-1"
                          role="listbox"
                        >
                          {filteredProductsForItem.length === 0 ? (
                            <li className="px-3 py-2 text-sm text-gray-500 dark:text-slate-400">
                              {isRTL ? 'لا توجد نتائج' : 'No results'}
                            </li>
                          ) : (
                            filteredProductsForItem.map((p) => (
                              <li
                                key={p.id}
                                role="option"
                                onClick={() => {
                                  setSelectedItemId(p.id);
                                  setItemSearchQuery('');
                                  setItemDropdownOpen(false);
                                }}
                                className={`px-3 py-2 text-sm cursor-pointer hover:bg-rose-50 dark:hover:bg-slate-700 ${isRTL ? 'text-right' : 'text-left'}`}
                              >
                                <span className="font-medium text-gray-900 dark:text-white">{p.name}</span>
                                {p.barcode && (
                                  <span className="text-gray-500 dark:text-slate-400 mr-1 ml-1"> | {p.barcode}</span>
                                )}
                              </li>
                            ))
                          )}
                        </ul>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الوحدة' : 'Unit'}</label>
                    <select value={selectedUnitId} onChange={(e) => setSelectedUnitId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                      <option value="">{isRTL ? '-- اختر --' : '-- Select --'}</option>
                      {units.map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الكمية' : 'Quantity'}</label>
                    <input type="number" min={0} value={quantity} onChange={(e) => setQuantity(e.target.value)} disabled={!canEdit} className={form.input} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'السعر' : 'Price'}</label>
                    <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} disabled={!canEdit} className={form.input} />
                  </div>
                  <div className="flex items-end">
                    <button type="button" onClick={handleAddLine} disabled={!canAddLine} className={`${button.primary} w-full justify-center`}>
                      <Plus className="w-4 h-4" />
                      {isRTL ? 'إضافة' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>

              {/* جدول التفاصيل */}
              <div className="p-4 sm:p-6">
                {lines.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 dark:text-slate-400">
                    <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p>{isRTL ? 'لم يتم إضافة أي أصناف بعد.' : 'No items added yet.'}</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">#</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'رقم الصنف' : 'Item No.'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'اسم الصنف' : 'Item name'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'الوحدة' : 'Unit'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'الرصيد المتاح' : 'Available'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'الكمية' : 'Quantity'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'السعر' : 'Price'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'الإجمالي' : 'Amount'}
                          </th>
                          {canEdit && (
                            <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">
                              {isRTL ? 'مسح' : 'Delete'}
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {lines.map((line, index) => (
                          <tr
                            key={line.id}
                            className="hover:bg-rose-50/60 dark:hover:bg-slate-800/60 transition-colors"
                          >
                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                              {index + 1}
                            </td>
                            <td className="px-4 py-3 font-mono text-gray-700 dark:text-gray-300">
                              {line.itemNumber}
                            </td>
                            <td className="px-4 py-3 text-gray-900 dark:text-white">
                              {line.itemName}
                            </td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                              {line.unit}
                            </td>
                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                              {line.availableQuantity}
                            </td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                              {line.quantity}
                            </td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                              {line.price.toFixed(2)}
                            </td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                              {(line.quantity * line.price).toFixed(2)}
                            </td>
                            {canEdit && (
                              <td className="px-4 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteLine(line.id)}
                                  className="inline-flex items-center justify-center rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* التذييل - المجاميع وأزرار الإجراءات */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-4 md:p-6">
              <div className={`flex flex-col lg:flex-row gap-4 lg:items-center ${isRTL ? 'lg:flex-row-reverse' : ''}`}>
                <div className={`flex flex-wrap items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'عدد الأصناف' : 'Item count'}</label>
                    <input
                      type="text"
                      readOnly
                      value={lines.length}
                      className={`${form.input} w-24 bg-gray-50 dark:bg-slate-700`}
                    />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الكمية' : 'Quantity'}</label>
                    <input
                      type="text"
                      readOnly
                      value={totalQuantity}
                      className={`${form.input} w-28 bg-gray-50 dark:bg-slate-700`}
                    />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الإجمالي' : 'Total amount'}</label>
                    <input
                      type="text"
                      readOnly
                      value={totalAmount.toFixed(2)}
                      className={`${form.input} w-36 bg-gray-50 dark:bg-slate-700`}
                    />
                  </div>
                </div>

                <div className={`flex flex-wrap items-center gap-2 lg:ml-auto ${isRTL ? 'lg:mr-auto lg:ml-0 flex-row-reverse' : ''}`}>
                  <button type="button" onClick={handleNew} className={button.secondary}>
                    <Plus className="w-4 h-4" />
                    <span>{isRTL ? 'جديد' : 'New'}</span>
                  </button>
                  <button type="button" onClick={handleCancelDoc} className={button.secondary}>
                    <XCircle className="w-4 h-4" />
                    <span>{isRTL ? 'إلغاء' : 'Cancel'}</span>
                  </button>
                  <button type="button" onClick={handlePrint} className={button.secondary}>
                    <Printer className="w-4 h-4" />
                    <span>{isRTL ? 'طباعة' : 'Print'}</span>
                  </button>
                  <button type="button" onClick={handleSave} disabled={saving} className={button.secondary}>
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{saving ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : (isRTL ? 'حفظ' : 'Save')}</span>
                  </button>
                  <button type="button" onClick={handlePost} disabled={posting} className={button.primary}>
                    {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    <span>{posting ? (isRTL ? 'جاري الترحيل...' : 'Posting...') : (isRTL ? 'ترحيل' : 'Post')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

