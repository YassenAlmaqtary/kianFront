import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import {
  ArrowDown,
  Warehouse,
  Search,
  Trash2,
  Plus,
  Printer,
  Save,
  CheckCircle2,
  ClipboardList,
  Loader2,
} from 'lucide-react';
import type { InventorySupplyLine } from '../../types/inventorySupply';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard, form, button } from '../ui/theme';
import { ManagementHeader } from '../ui';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import { toast } from '../Toast';
import { useAuth } from '../../contexts/AuthContext';
import { stockReceivingApi, type StockReceivingDto, type StockReceivingDetailDto } from '../../lib/api/endpoints/stockReceiving';
import { enrichStockDetailDisplayRows } from '../../lib/inventory/enrichStockDetailDisplay';
import { branchesApi } from '../../lib/api/endpoints/branches';
import { storesApi } from '../../lib/api/endpoints/stores';
import { lookupsApi } from '../../lib/api/endpoints/lookups';
import { currenciesApi } from '../../lib/api/endpoints/currencies';

interface InventorySupplyManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

/** سطر تفصيل مع معرفات للـ API */
interface SupplyLineForm extends InventorySupplyLine {
  itemId: number;
  unitId: number;
}

export function InventorySupplyManagement({ language, isDarkMode, onClose }: InventorySupplyManagementProps) {
  const isRTL = language === 'ar';
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [list, setList] = useState<StockReceivingDto[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [receiving, setReceiving] = useState<StockReceivingDto | null>(null);
  const [nextVoucherNumber, setNextVoucherNumber] = useState<string>('');

  const [branches, setBranches] = useState<Array<{ id: number; name: string }>>([]);
  const [stores, setStores] = useState<Array<{ id: number; name: string }>>([]);
  const [suppliers, setSuppliers] = useState<Array<{ id: number; name: string }>>([]);
  const [currencies, setCurrencies] = useState<Array<{ id: number; name: string }>>([]);
  const [receivingTypes, setReceivingTypes] = useState<Array<{ id: number; name: string }>>([]);
  const [products, setProducts] = useState<Array<{ id: number; name: string; barcode?: string }>>([]);
  const [itemUnits, setItemUnits] = useState<Array<{ id: number; name: string }>>([]);

  const [date, setDate] = useState<string>(todayIso());
  const [branchId, setBranchId] = useState<number | ''>('');
  const [storeId, setStoreId] = useState<number | ''>('');
  const [supplierId, setSupplierId] = useState<number | ''>('');
  const [currencyId, setCurrencyId] = useState<number | ''>('');
  const [exchangeRate, setExchangeRate] = useState<string>('1');
  const [receivingTypeId, setReceivingTypeId] = useState<number | '' | null>('');
  const [reference, setReference] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [lines, setLines] = useState<SupplyLineForm[]>([]);
  const [nextLineId, setNextLineId] = useState(1);

  const [selectedItemId, setSelectedItemId] = useState<number | ''>('');
  const [itemSearchQuery, setItemSearchQuery] = useState<string>('');
  const [itemDropdownOpen, setItemDropdownOpen] = useState<boolean>(false);
  const itemDropdownRef = useRef<HTMLDivElement>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [availableBalance, setAvailableBalance] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [locationName, setLocationName] = useState<string>('');
  const [lineNotes, setLineNotes] = useState<string>('');

  const documentNumber = (receiving?.receivingNumber ?? nextVoucherNumber) || (isRTL ? 'جديد' : 'New');
  const isPosted = receiving != null && (receiving.status === 2 || (receiving.datePosted != null && receiving.datePosted !== ''));
  const canEdit = !isPosted;

  const canAddLine = useMemo(
    () => canEdit && Boolean(selectedItemId && selectedUnitId && Number(quantity) > 0),
    [canEdit, selectedItemId, selectedUnitId, quantity],
  );

  const totalQuantity = useMemo(() => lines.reduce((sum, l) => sum + (Number.isFinite(l.quantity) ? l.quantity : 0), 0), [lines]);
  const totalAmount = useMemo(() => lines.reduce((sum, l) => sum + l.quantity * l.price, 0), [lines]);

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

  /** إغلاق قائمة الصنف عند النقر خارجها */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (itemDropdownRef.current && !itemDropdownRef.current.contains(e.target as Node)) {
        setItemDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadStoresByBranch = useCallback(async (branchIdValue: number | '') => {
    if (branchIdValue === '' || Number(branchIdValue) <= 0) {
      setStores([]);
      setStoreId('');
      return;
    }
    try {
      const storeRes = await storesApi.getByBranchId(Number(branchIdValue));
      const list = storeRes.map((s) => ({ id: s.storeId, name: s.storeName }));
      setStores(list);
      setStoreId((current) => {
        const id = typeof current === 'number' ? current : current;
        if (list.some((s) => s.id === id)) return id;
        return list.length > 0 ? list[0].id : '';
      });
    } catch (e) {
      console.error(e);
      setStores([]);
      setStoreId('');
    }
  }, []);

  const loadLookups = useCallback(async () => {
    try {
      const [branchRes, supRes, currRes, prodRes, typesRes] = await Promise.all([
        branchesApi.getAll().catch(() => []),
        lookupsApi.getSuppliers().catch(() => []),
        currenciesApi.getAll().catch(() => []),
        lookupsApi.getProducts().catch(() => []),
        stockReceivingApi.getReceivingTypes().catch(() => []),
      ]);
      setBranches(branchRes.map((b) => ({ id: b.branchId ?? b.id, name: b.branchName ?? '' })));
      setSuppliers(supRes.map((s) => ({ id: s.id, name: s.name })));
      setCurrencies(currRes.map((c) => ({ id: c.id, name: c.currencyName ?? c.currencyShorcut ?? '' })));
      setProducts(prodRes.map((p) => ({ id: p.id, name: p.name, barcode: p.barcode })));
      setReceivingTypes(typesRes.map((t) => ({ id: t.receivingTypeId, name: t.receivingTypeName })));
      if (branchRes.length > 0 && !branchId) setBranchId(branchRes[0].branchId ?? branchRes[0].id);
      if (currRes.length > 0 && !currencyId) setCurrencyId(currRes[0].id);
    } catch (e) {
      console.error(e);
      setError(isRTL ? 'فشل تحميل القوائم' : 'Failed to load lookups');
    }
  }, []);

  const loadList = useCallback(async () => {
    try {
      const data = await stockReceivingApi.getAll();
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setList([]);
    }
  }, []);

  const loadNextVoucherNumber = useCallback(async (branchIdValue: number | '') => {
    if (!branchIdValue || Number(branchIdValue) <= 0) {
      setNextVoucherNumber('');
      return;
    }
    try {
      const num = await stockReceivingApi.getNextNumber(Number(branchIdValue));
      setNextVoucherNumber(num ?? '');
    } catch {
      setNextVoucherNumber('');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([loadLookups(), loadList()]).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [loadLookups, loadList]);

  useEffect(() => {
    loadStoresByBranch(branchId);
  }, [branchId, loadStoresByBranch]);

  const loadItemUnits = useCallback(async (itemId: number | '') => {
    if (!itemId || Number(itemId) <= 0) {
      setItemUnits([]);
      setSelectedUnitId('');
      return;
    }
    try {
      const data = await stockReceivingApi.getItemUnits(Number(itemId));
      const list = data.map((u) => ({ id: u.unitId, name: u.unitName }));
      setItemUnits(list);
      const baseUnit = data.find((u) => u.isBaseUnit);
      setSelectedUnitId((prev) => {
        const id = baseUnit?.unitId ?? list[0]?.id;
        if (list.some((u) => u.id === prev)) return prev;
        return id ?? '';
      });
    } catch (e) {
      console.error(e);
      setItemUnits([]);
      setSelectedUnitId('');
    }
  }, []);

  useEffect(() => {
    loadItemUnits(selectedItemId);
  }, [selectedItemId, loadItemUnits]);

  const loadExchangeRateByCurrency = useCallback(async (id: number | '') => {
    if (!id || Number(id) <= 0) {
      setExchangeRate('1');
      return;
    }
    try {
      const data = await stockReceivingApi.getExchangeRate(Number(id));
      if (data != null && Number.isFinite(data.exchangeRate)) setExchangeRate(String(data.exchangeRate));
    } catch (e) {
      console.error(e);
      setExchangeRate('1');
    }
  }, []);

  useEffect(() => {
    loadExchangeRateByCurrency(currencyId);
  }, [currencyId, loadExchangeRateByCurrency]);

  useEffect(() => {
    if (selectedId == null) loadNextVoucherNumber(branchId);
  }, [branchId, selectedId, loadNextVoucherNumber]);

  useEffect(() => {
    if (selectedId == null) {
      setReceiving(null);
      setDate(todayIso());
      setExchangeRate('1');
      setReceivingTypeId('');
      setReference('');
      setNotes('');
      setLines([]);
      setNextLineId(1);
      return;
    }
    setLoading(true);
    stockReceivingApi
      .getById(selectedId)
      .then(async (r) => {
        setReceiving(r ?? null);
        if (r) {
          setDate(r.receivingDate?.slice(0, 10) ?? todayIso());
          setBranchId(r.branchId);
          setStoreId(r.storeId);
          setSupplierId(r.supplierId);
          setCurrencyId(r.currencyId);
          setExchangeRate(String(r.exchangeRate ?? 1));
          setReceivingTypeId(r.receivingTypeId ?? '');
          setReference(r.reference ?? '');
          setNotes(r.notes ?? '');
          let mapped: SupplyLineForm[];
          try {
            const displayRows = await enrichStockDetailDisplayRows(r.details ?? []);
            mapped = (r.details ?? []).map((d: StockReceivingDetailDto, i: number) => ({
              id: d.detailId || i + 1,
              itemId: d.itemId,
              unitId: d.unitId,
              itemNumber: displayRows[i]?.itemNumber ?? d.barcode ?? '',
              itemName: displayRows[i]?.itemName ?? d.itemName ?? '',
              unit: displayRows[i]?.unit ?? d.unitName ?? '',
              availableQuantity: d.availableQty ?? 0,
              quantity: d.quantity,
              price: d.price,
              expiryDate: d.expiryDate ?? undefined,
              location: d.locationName ?? undefined,
              notes: d.notes ?? undefined,
            }));
          } catch {
            mapped = (r.details ?? []).map((d: StockReceivingDetailDto, i: number) => ({
              id: d.detailId || i + 1,
              itemId: d.itemId,
              unitId: d.unitId,
              itemNumber: d.barcode ?? '',
              itemName: d.itemName ?? '',
              unit: d.unitName ?? '',
              availableQuantity: d.availableQty ?? 0,
              quantity: d.quantity,
              price: d.price,
              expiryDate: d.expiryDate ?? undefined,
              location: d.locationName ?? undefined,
              notes: d.notes ?? undefined,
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
    const barcodeToCheck = product?.barcode ?? '';
    const alreadyAdded = lines.some((l) => l.itemId === selectedItemId || (barcodeToCheck && l.itemNumber === barcodeToCheck));
    if (alreadyAdded) {
      toast.warning(
        isRTL ? 'منتج مكرر' : 'Duplicate Product',
        isRTL ? 'تم إضافة هذا المنتج (نفس الباركود) مسبقاً. لا يمكن تكرار نفس الصنف.' : 'This product (same barcode) was already added. Duplicate items are not allowed.',
      );
      return;
    }
    const unit = itemUnits.find((u) => u.id === selectedUnitId);
    const qty = Number(quantity);
    const pr = Number(price) || 0;
    const avail = Number(availableBalance) || 0;
    const newLine: SupplyLineForm = {
      id: nextLineId,
      itemId: selectedItemId,
      unitId: selectedUnitId,
      itemNumber: product?.barcode ?? '',
      itemName: product?.name ?? '',
      unit: unit?.name ?? '',
      availableQuantity: avail,
      quantity: qty,
      price: pr,
      expiryDate: expiryDate || undefined,
      location: locationName || undefined,
      notes: lineNotes || undefined,
    };
    setLines((prev) => [...prev, newLine]);
    setNextLineId((id) => id + 1);
    setSelectedItemId('');
    setItemSearchQuery('');
    setItemDropdownOpen(false);
    setSelectedUnitId('');
    setQuantity('');
    setPrice('');
    setAvailableBalance('');
    setExpiryDate('');
    setLocationName('');
    setLineNotes('');
  };

  const handleDeleteLine = (id: number) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const handleNew = useCallback(() => {
    setSelectedId(null);
    setReceiving(null);
    setDate(todayIso());
    setExchangeRate('1');
    setReceivingTypeId('');
    setReference('');
    setNotes('');
    setLines([]);
    setNextLineId(1);
    setError(null);
    if (branchId) loadNextVoucherNumber(branchId);
  }, [branchId, loadNextVoucherNumber]);

  const handleSave = async () => {
    if (lines.length === 0) {
      setError(isRTL ? 'أضف صنفاً واحداً على الأقل' : 'Add at least one item');
      return;
    }
    const missing: string[] = [];
    if (!branchId || Number(branchId) <= 0) missing.push(isRTL ? 'الفرع' : 'Branch');
    if (!storeId || Number(storeId) <= 0) missing.push(isRTL ? 'المخزن' : 'Store');
    if (!supplierId || Number(supplierId) <= 0) missing.push(isRTL ? 'المورد' : 'Supplier');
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
      let receivingNumberToSend = nextVoucherNumber;
      if (!receivingNumberToSend && branchId) {
        receivingNumberToSend = await stockReceivingApi.getNextNumber(Number(branchId));
      }
      const existingReceivingId = receiving?.receivingId ?? selectedId ?? null;
      if (!existingReceivingId && !receivingNumberToSend) {
        setError(isRTL ? 'رقم السند غير متوفر. تأكد من اختيار الفرع ثم أعد المحاولة.' : 'Document number not available. Select branch and try again.');
        setSaving(false);
        return;
      }
      const payload = {
        receivingNumber:
          receiving?.receivingId != null
            ? receiving.receivingNumber
            : receivingNumberToSend,
        receivingDate: date,
        branchId: Number(branchId) || 0,
        storeId: Number(storeId) || 0,
        supplierId: Number(supplierId) || 0,
        currencyId: Number(currencyId) || 0,
        exchangeRate: Number(exchangeRate) || 1,
        receivingTypeId: receivingTypeId !== '' && receivingTypeId != null ? Number(receivingTypeId) : null,
        reference,
        notes,
        userId,
        details: lines.map((l) => ({
          itemId: l.itemId,
          unitId: l.unitId,
          quantity: l.quantity,
          price: l.price,
          expiryDate: l.expiryDate || null,
          locationName: l.location ?? '',
          notes: l.notes ?? '',
        })),
      };
      if (existingReceivingId) {
        await stockReceivingApi.update(existingReceivingId, payload);
        if (selectedId === existingReceivingId) await loadList();
        toast.success(isRTL ? 'تم الحفظ' : 'Saved', isRTL ? 'تم تحديث سند التوريد بنجاح' : 'Receiving document updated successfully');
      } else {
        const created = await stockReceivingApi.create(payload);
        await loadList();
        if (created?.receivingId) setSelectedId(created.receivingId);
        toast.success(isRTL ? 'تم الحفظ' : 'Saved', isRTL ? 'تم حفظ سند التوريد بنجاح' : 'Receiving document saved successfully');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : (isRTL ? 'فشل الحفظ' : 'Save failed'));
      toast.error(isRTL ? 'فشل الحفظ' : 'Save failed', e instanceof Error ? e.message : '');
    } finally {
      setSaving(false);
    }
  };

  const handlePost = async () => {
    const docId = receiving?.receivingId ?? selectedId ?? null;
    if (!docId || docId <= 0) {
      setError(isRTL ? 'احفظ السند أولاً ثم ترحيله' : 'Save the document first, then post');
      toast.warning(isRTL ? 'ترحيل' : 'Post', isRTL ? 'احفظ السند أولاً' : 'Save the document first');
      return;
    }
    setPosting(true);
    setError(null);
    try {
      await stockReceivingApi.post(docId);
      await loadList();
      setReceiving(await stockReceivingApi.getById(docId) ?? null);
      toast.success(isRTL ? 'تم الترحيل' : 'Posted', isRTL ? 'تم ترحيل سند التوريد بنجاح' : 'Receiving document posted successfully');
    } catch (e) {
      setError(e instanceof Error ? e.message : (isRTL ? 'فشل الترحيل' : 'Post failed'));
      toast.error(isRTL ? 'فشل الترحيل' : 'Post failed', e instanceof Error ? e.message : '');
    } finally {
      setPosting(false);
    }
  };

  const handlePrint = () => {
    alert(isRTL ? 'سيتم تفعيل الطباعة عند ربط التقارير.' : 'Print will be enabled when reports are connected.');
  };

  const branchName = useMemo(() => branches.find((b) => b.id === branchId)?.name ?? '', [branches, branchId]);
  const storeName = useMemo(() => stores.find((s) => s.id === storeId)?.name ?? '', [stores, storeId]);
  const currencyName = useMemo(() => currencies.find((c) => c.id === currencyId)?.name ?? '', [currencies, currencyId]);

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
      <div className={`${modalCard} ${managementMaxWidth} mx-auto`} onClick={(e) => e.stopPropagation()}>
        <ManagementHeader
          icon={<ArrowDown className="w-8 h-8" />}
          title={isRTL ? 'توريد مخزني' : 'Inventory Supply'}
          subtitle={isRTL ? 'تسجيل توريدات المخزون من الموردين' : 'Record inventory supplies from suppliers'}
          isRTL={isRTL}
          onClose={onClose}
          section="inventory"
        />

        <div className={`flex-1 overflow-y-auto ${contentPadding} custom-scrollbar`}>
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            {error && (
              <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <div className={`flex flex-wrap items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <PermissionGate moduleKey="inventory-supply" permissionKey={PERMISSIONS.ADD}>
                <button
                  type="button"
                  onClick={handleNew}
                  className={`${button.secondary} gap-2`}
                >
                  <Plus className="w-4 h-4" />
                  {isRTL ? 'سند جديد' : 'New'}
                </button>
              </PermissionGate>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-600 dark:text-slate-400 whitespace-nowrap">
                  {isRTL ? 'عرض سند موجود:' : 'View existing document:'}
                </label>
                <select
                  value={selectedId ?? ''}
                  onChange={(e) => setSelectedId(e.target.value ? Number(e.target.value) : null)}
                  className={form.select}
                  style={{ minWidth: 240 }}
                  disabled={list.length === 0}
                >
                  <option value="">
                    {list.length === 0
                      ? (isRTL ? 'لا توجد سندات (احفظ سنداً جديداً أولاً)' : 'No documents (save a new one first)')
                      : (isRTL ? '-- اختر سنداً للعرض --' : '-- Select document to view --')}
                  </option>
                  {list.map((r) => (
                    <option key={r.receivingId} value={r.receivingId}>
                      #{r.receivingNumber} - {r.receivingDate?.slice(0, 10)} {r.supplierName ? `- ${r.supplierName}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6 md:p-8">
              <div className={`flex items-center gap-3 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-300">
                  <Warehouse className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-800 dark:text-slate-200">{isRTL ? 'بيانات السند' : 'Document details'}</h2>
                </div>
              </div>

              <div className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 ${isRTL ? 'md:text-right' : ''}`}>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'رقم السند' : 'Document No.'}</label>
                  <input type="text" value={documentNumber} disabled className={`${form.input} bg-gray-100 dark:bg-slate-700 cursor-not-allowed`} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'التاريخ' : 'Date'}</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} disabled={!canEdit} className={form.input} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'الفرع' : 'Branch'}</label>
                  <select value={branchId} onChange={(e) => setBranchId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                    <option value="">{isRTL ? '- اختر -' : '- Select -'}</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'المخزن' : 'Store'}</label>
                  <select value={storeId} onChange={(e) => setStoreId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                    <option value="">{isRTL ? '- اختر -' : '- Select -'}</option>
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'المورد' : 'Supplier'}</label>
                  <select value={supplierId} onChange={(e) => setSupplierId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                    <option value="">{isRTL ? '- اختر -' : '- Select -'}</option>
                    {suppliers.map((s) => (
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
                  <label className={form.label(isRTL)}>{isRTL ? 'نوع التوريد المخزني' : 'Receiving type'}</label>
                  <select
                    value={receivingTypeId === null || receivingTypeId === '' ? '' : receivingTypeId}
                    onChange={(e) => setReceivingTypeId(e.target.value ? Number(e.target.value) : '')}
                    disabled={!canEdit}
                    className={form.select}
                  >
                    <option value="">{isRTL ? '- اختر نوع التوريد -' : '- Select receiving type -'}</option>
                    {receivingTypes.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'الإجمالي' : 'Total'}</label>
                  <input type="text" readOnly value={totalAmount.toFixed(4)} className={`${form.input} w-full bg-gray-50 dark:bg-slate-700`} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'المرجع' : 'Reference'}</label>
                  <input type="text" value={reference} onChange={(e) => setReference(e.target.value)} disabled={!canEdit} className={form.input} />
                </div>
                <div className="md:col-span-2 xl:col-span-4">
                  <label className={form.label(isRTL)}>{isRTL ? 'ملاحظات' : 'Notes'}</label>
                  <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} disabled={!canEdit} className={`${form.input} min-h-[70px] resize-y`} />
                </div>
              </div>
            </div>

            <div className={tableCard}>
              <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-slate-700">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">{isRTL ? 'تفاصيل السند' : 'Document details (items)'}</h3>
                <div className={`mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3 ${isRTL ? 'md:text-right' : ''}`}>
                  <div ref={itemDropdownRef} className="relative">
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
                    <label className={form.label(isRTL)}>{isRTL ? 'رقم الباركود' : 'Barcode'}</label>
                    <input type="text" readOnly value={products.find((p) => p.id === selectedItemId)?.barcode ?? ''} className={`${form.input} bg-gray-50 dark:bg-slate-700`} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الوحدة' : 'Unit'}</label>
                    <select value={selectedUnitId} onChange={(e) => setSelectedUnitId(e.target.value ? Number(e.target.value) : '')} disabled={!canEdit} className={form.select}>
                      <option value="">{isRTL ? '-- اختر --' : '-- Select --'}</option>
                      {itemUnits.map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الرصيد المتاح' : 'Available Balance'}</label>
                    <input type="text" readOnly value={availableBalance || '0'} className={`${form.input} bg-gray-50 dark:bg-slate-700`} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الكمية' : 'Quantity'}</label>
                    <input type="number" min={0} value={quantity} onChange={(e) => setQuantity(e.target.value)} disabled={!canEdit} className={form.input} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'السعر' : 'Price'}</label>
                    <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} disabled={!canEdit} className={form.input} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'تاريخ انتهاء الصنف' : 'Expiry Date'}</label>
                    <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} disabled={!canEdit} className={form.input} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الموقع' : 'Location'}</label>
                    <input type="text" value={locationName} onChange={(e) => setLocationName(e.target.value)} disabled={!canEdit} placeholder={isRTL ? 'الموقع' : 'Location'} className={form.input} />
                  </div>
                  <div className="md:col-span-2">
                    <label className={form.label(isRTL)}>{isRTL ? 'ملاحظات السطر' : 'Line Notes'}</label>
                    <input type="text" value={lineNotes} onChange={(e) => setLineNotes(e.target.value)} disabled={!canEdit} placeholder={isRTL ? 'ملاحظات' : 'Notes'} className={form.input} />
                  </div>
                  <div className="flex items-end">
                    <button type="button" onClick={handleAddLine} disabled={!canAddLine} className={`${button.primary} w-full justify-center`}>
                      <Plus className="w-4 h-4" />
                      {isRTL ? 'إضافة' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>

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
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الباركود' : 'Barcode'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'اسم الصنف' : 'Item name'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الوحدة' : 'Unit'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الرصيد المتاح' : 'Avail. Balance'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الكمية' : 'Quantity'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'السعر' : 'Price'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الإجمالي' : 'Total'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'تاريخ الانتهاء' : 'Expiry'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الموقع' : 'Location'}</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'ملاحظات' : 'Notes'}</th>
                          {canEdit && (
                            <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'مسح' : 'Delete'}</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {lines.map((line, index) => (
                          <tr key={line.id} className="hover:bg-rose-50/60 dark:hover:bg-slate-800/60 transition-colors">
                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{index + 1}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{line.itemNumber || '-'}</td>
                            <td className="px-4 py-3 text-gray-900 dark:text-white">{line.itemName}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{line.unit}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{line.availableQuantity?.toFixed(4) ?? '0'}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{line.quantity}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{line.price.toFixed(2)}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{(line.quantity * line.price).toFixed(2)}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{line.expiryDate ? new Date(line.expiryDate).toLocaleDateString('ar-SA') : '-'}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{line.location ?? '-'}</td>
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{line.notes ?? '-'}</td>
                            {canEdit && (
                              <td className="px-4 py-3 text-center">
                                <button type="button" onClick={() => handleDeleteLine(line.id)} className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded px-2 py-1">
                                  <Trash2 className="w-3 h-3 inline" />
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

            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-4 md:p-6">
              <div className={`flex flex-col lg:flex-row gap-4 lg:items-center ${isRTL ? 'lg:flex-row-reverse' : ''}`}>
                <div className={`flex flex-wrap items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'عدد الأصناف' : 'Item count'}</label>
                    <input type="text" readOnly value={lines.length} className={`${form.input} w-24 bg-gray-50 dark:bg-slate-700`} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الكمية' : 'Quantity'}</label>
                    <input type="text" readOnly value={totalQuantity.toFixed(2)} className={`${form.input} w-28 bg-gray-50 dark:bg-slate-700`} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'الإجمالي' : 'Total'}</label>
                    <input type="text" readOnly value={totalAmount.toFixed(2)} className={`${form.input} w-36 bg-gray-50 dark:bg-slate-700`} />
                  </div>
                </div>
                <div className={`flex flex-wrap items-center gap-2 lg:ml-auto ${isRTL ? 'lg:mr-auto lg:ml-0 flex-row-reverse' : ''}`}>
                  <button type="button" onClick={handleNew} className={button.secondary}>
                    <Plus className="w-4 h-4" />
                    <span>{isRTL ? 'جديد' : 'New'}</span>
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
