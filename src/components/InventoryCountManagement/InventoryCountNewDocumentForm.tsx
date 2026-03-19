import { useMemo, useState, useEffect } from 'react';
import { CalendarDays, FileText, X, CheckCircle2, Save, Trash2, Printer, Download, Loader2 } from 'lucide-react';
import type { BranchLookup, StoreLookup, InventoryCountStatus } from '../../types/inventoryCount';
import { form, button, tableCard } from '../ui/theme';
import {
  stockTakingApi,
  type StockTakingStoreItemDto,
  type StockTakingCreateRequest,
  type StockTakingDetailDto,
  type StockTakingDetailResponseDto,
} from '../../lib/api/endpoints/stockTaking';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from '../Toast';
import { ConfirmDialog } from '../ConfirmDialog';

/** صف يعرض في جدول بنود الجرد (مستمد من API + كميات مجردة) */
interface CountLineRow {
  itemId: number;
  unitId: number;
  barcode: string;
  itemName: string;
  unitName: string;
  batchNumber: string;
  expiryDate: string;
  systemQty: number;
  countedQty: number;
  averageCost: number;
  difference: number;
  diffValue: number;
  notes: string;
}

/** قراءة الباركود واسم الصنف والوحدة من استجابة API (تدعم camelCase و PascalCase) */
function getItemDisplayFields(
  d: Record<string, unknown> & { Barcode?: string; ItemName?: string; UnitName?: string }
): { barcode: string; itemName: string; unitName: string } {
  return {
    barcode: String((d.barcode ?? d.Barcode) ?? '').trim(),
    itemName: String((d.itemName ?? d.ItemName) ?? '').trim(),
    unitName: String((d.unitName ?? d.UnitName) ?? '').trim(),
  };
}

export interface NewInventoryCountValues {
  date: string;
  branchId: number | null;
  storeId: number | null;
  countType: 'full' | 'partial';
  responsibleName: string;
  notes: string;
}

interface InventoryCountNewDocumentFormProps {
  language: 'ar' | 'en';
  branches: BranchLookup[];
  stores: StoreLookup[];
  selectedBranchId: number | null;
  selectedStoreId: number | null;
  onSelectedBranchChange: (v: number | null) => void;
  onSelectedStoreChange: (v: number | null) => void;
  generatedNumber: string;
  onCancel: () => void;
  onSubmit: (values: NewInventoryCountValues, status: InventoryCountStatus) => void;
  /** عند التحرير: معرّف المستند (يُحمّل التفاصيل من GET /StockTaking/{id}) */
  documentId?: number | null;
  /** بعد الاعتماد: فتح التسوية المخزنية لنفس الجرد */
  onOpenSettlement?: (takingId: number) => void;
}

export function InventoryCountNewDocumentForm({
  language,
  branches,
  stores,
  selectedBranchId,
  selectedStoreId,
  onSelectedBranchChange,
  onSelectedStoreChange,
  generatedNumber,
  onCancel,
  onSubmit,
  documentId = null,
  onOpenSettlement,
}: InventoryCountNewDocumentFormProps) {
  const isRTL = language === 'ar';
  const { user } = useAuth();
  const currentUserId = user?.id != null ? Number(user.id) : 0;
  const isEditMode = documentId != null && documentId > 0;

  const todayIso = useMemo(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const [date, setDate] = useState<string>(todayIso);
  const [countType, setCountType] = useState<'full' | 'partial'>('full');
  const [responsibleName, setResponsibleName] = useState<string>(isRTL ? 'مستخدم كيان' : 'Kayan user');
  const [notes, setNotes] = useState<string>('');
  const [storeItems, setStoreItems] = useState<CountLineRow[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [showOpenSettlementConfirm, setShowOpenSettlementConfirm] = useState(false);
  const [approvedValues, setApprovedValues] = useState<NewInventoryCountValues | null>(null);
  const [documentNumber, setDocumentNumber] = useState<string>(generatedNumber);
  const [loadingDocument, setLoadingDocument] = useState(false);
  const [statusId, setStatusId] = useState<number>(1);

  useEffect(() => {
    if (!isEditMode || documentId == null) return;
    let cancelled = false;
    setLoadingDocument(true);
    (async () => {
      try {
        const data = await stockTakingApi.getById(documentId);
        if (cancelled || !data) return;
        setDocumentNumber(data.takingNo ?? '');
        setDate(data.takingDate ? data.takingDate.slice(0, 10) : todayIso);
        setCountType(data.takingType === 1 ? 'full' : 'partial');
        setResponsibleName(data.responsibleUserName ?? (isRTL ? 'مستخدم كيان' : 'Kayan user'));
        setNotes(data.notes ?? '');
        setStatusId(data.statusId ?? 1);
        if (data.branchId != null) onSelectedBranchChange(data.branchId);
        if (data.storeId != null) onSelectedStoreChange(data.storeId);

        // إثراء البنود بالباركود واسم الصنف والوحدة من أصناف المستودع (الـ API قد لا يُرجعها في details)
        const storeId = data.storeId ?? 0;
        const storeItemsList =
          storeId > 0 ? await stockTakingApi.getStoreItems(storeId).catch(() => []) : [];
        const itemDisplayByKey = new Map<string, { barcode: string; itemName: string; unitName: string }>();
        for (const item of storeItemsList) {
          const key = `${item.itemId}-${item.unitId ?? 0}`;
          if (!itemDisplayByKey.has(key)) {
            const display = getItemDisplayFields(
              item as unknown as Record<string, unknown> & { Barcode?: string; ItemName?: string; UnitName?: string }
            );
            itemDisplayByKey.set(key, display);
          }
        }

        const rows: CountLineRow[] = (data.details ?? []).map((d: StockTakingDetailResponseDto) => {
          const raw = d as unknown as Record<string, unknown>;
          const displayFromApi = getItemDisplayFields(raw);
          const key = `${d.itemId}-${d.unitId ?? 0}`;
          const displayFromStore = itemDisplayByKey.get(key);
          const barcode = displayFromApi.barcode || displayFromStore?.barcode || '';
          const itemName = displayFromApi.itemName || displayFromStore?.itemName || '';
          const unitName = displayFromApi.unitName || displayFromStore?.unitName || '';
          const expiry = d.expiryDate != null ? (typeof d.expiryDate === 'string' ? d.expiryDate : new Date(d.expiryDate as string).toISOString().slice(0, 10)) : '';
          return {
            itemId: d.itemId,
            unitId: d.unitId,
            barcode,
            itemName,
            unitName,
            batchNumber: String(d.batchNumber ?? raw.BatchNumber ?? '').trim(),
            expiryDate: expiry,
            systemQty: Number(d.systemQty ?? raw.SystemQty ?? 0),
            countedQty: Number(d.countedQty ?? raw.CountedQty ?? 0),
            averageCost: Number(d.averageCost ?? raw.AverageCost ?? 0),
            difference: Number(raw.differenceQty ?? raw.DifferenceQty ?? 0),
            diffValue: Number(raw.differenceValue ?? raw.DifferenceValue ?? 0),
            notes: String(d.notes ?? raw.Notes ?? '').trim(),
          };
        });
        if (!cancelled) setStoreItems(rows);
      } catch {
        if (!cancelled) {
          toast.error(isRTL ? 'فشل تحميل المستند' : 'Failed to load document', isRTL ? 'تحقق من الاتصال بالخادم.' : 'Check server connection.');
        }
      } finally {
        if (!cancelled) setLoadingDocument(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [documentId, isEditMode, onSelectedBranchChange, onSelectedStoreChange, todayIso, isRTL]);

  useEffect(() => {
    if (!isEditMode) setDocumentNumber(generatedNumber);
  }, [isEditMode, generatedNumber]);

  const handleReset = () => {
    setDate(todayIso);
    setCountType('full');
    setResponsibleName(isRTL ? 'مستخدم كيان' : 'Kayan user');
    setNotes('');
    setStoreItems([]);
  };

  const baseLabel = (textAr: string, textEn: string) => (isRTL ? textAr : textEn);

  const compactInput = `${form.input} py-2 text-sm leading-tight`;
  const compactSelect = `${form.select} py-2 text-sm leading-tight`;

  const buildDetails = (): StockTakingDetailDto[] =>
    storeItems.map((row) => ({
      itemId: row.itemId,
      unitId: row.unitId,
      batchNumber: row.batchNumber ?? '',
      expiryDate: row.expiryDate || undefined,
      systemQty: row.systemQty,
      countedQty: row.countedQty,
      differenceQty: row.difference,
      averageCost: row.averageCost,
      differenceValue: Math.round(row.diffValue),
      notes: row.notes ?? '',
    }));

  const handleSubmit = async (status: InventoryCountStatus) => {
    const values = {
      date,
      branchId: selectedBranchId,
      storeId: selectedStoreId,
      countType,
      responsibleName,
      notes,
    };

    if (status === 'draft' && selectedStoreId != null && selectedStoreId > 0) {
      setSavingDraft(true);
      try {
        const takingDate = date ? `${date}T12:00:00.000Z` : new Date().toISOString();
        const payload: StockTakingCreateRequest = {
          takingId: isEditMode && documentId ? documentId : 0,
          branchId: selectedBranchId ?? null,
          storeId: selectedStoreId,
          takingDate,
          takingType: countType === 'full' ? 1 : 2,
          responsibleUserId: currentUserId,
          notes: notes ?? '',
          createdBy: currentUserId,
          details: buildDetails(),
        };
      
        
        await stockTakingApi.create(payload);
        toast.success(
          baseLabel('تم حفظ المسودة', 'Draft saved'),
          baseLabel('تم حفظ مستند الجرد كمسودة بنجاح.', 'Inventory count draft has been saved successfully.'),
        );
        onSubmit(values, status);
      } catch (e) {
        console.error(e);
        const msg = e instanceof Error ? e.message : '';
        toast.error(
          baseLabel('فشل حفظ المسودة', 'Save draft failed'),
          msg || baseLabel('تحقق من الاتصال بالخادم أو صلاحياتك.', 'Check server connection or your permissions.'),
        );
      } finally {
        setSavingDraft(false);
      }
      return;
    }

    if (status === 'approved' && isEditMode && documentId) {
      setSavingDraft(true);
      try {
        await stockTakingApi.post(documentId, currentUserId);
        toast.success(baseLabel('تم اعتماد المستند', 'Document approved'), baseLabel('تم اعتماد مستند الجرد بنجاح.', 'Stock taking document has been approved.'));
        setApprovedValues(values);
        setShowOpenSettlementConfirm(true);
      } catch (e) {
        console.error(e);
        toast.error(baseLabel('فشل الاعتماد', 'Approve failed'), e instanceof Error ? e.message : '');
      } finally {
        setSavingDraft(false);
      }
      return;
    }
    if (status === 'cancelled' && isEditMode && documentId) {
      setSavingDraft(true);
      try {
        await stockTakingApi.cancel(documentId, currentUserId);
        toast.success(baseLabel('تم إلغاء المستند', 'Document cancelled'), baseLabel('تم إلغاء مستند الجرد.', 'Stock taking document has been cancelled.'));
        onSubmit(values, 'cancelled');
        onCancel();
      } catch (e) {
        console.error(e);
        toast.error(baseLabel('فشل الإلغاء', 'Cancel failed'), e instanceof Error ? e.message : '');
      } finally {
        setSavingDraft(false);
      }
      return;
    }

    onSubmit(values, status);
  };

  const mapApiItemToRow = (d: StockTakingStoreItemDto | Record<string, unknown>): CountLineRow => {
    const display = getItemDisplayFields(d as Record<string, unknown> & { Barcode?: string; ItemName?: string; UnitName?: string });
    const systemQty = Number((d as StockTakingStoreItemDto).systemQty ?? (d as Record<string, unknown>).SystemQty ?? 0);
    const avgCost = Number((d as StockTakingStoreItemDto).averageCost ?? (d as Record<string, unknown>).AverageCost ?? 0);
    const itemId = Number((d as StockTakingStoreItemDto).itemId ?? (d as Record<string, unknown>).ItemId ?? 0);
    const unitId = Number((d as StockTakingStoreItemDto).unitId ?? (d as Record<string, unknown>).UnitId ?? 0);
    const batchNumber = String((d as StockTakingStoreItemDto).batchNumber ?? (d as Record<string, unknown>).BatchNumber ?? '').trim();
    return {
      itemId,
      unitId,
      barcode: display.barcode,
      itemName: display.itemName,
      unitName: display.unitName,
      batchNumber,
      expiryDate: String((d as StockTakingStoreItemDto).expiryDate ?? (d as Record<string, unknown>).ExpiryDate ?? '').trim(),
      systemQty,
      countedQty: 0,
      averageCost: avgCost,
      difference: -systemQty,
      diffValue: -systemQty * avgCost,
      notes: '',
    };
  };

  const updateRowCountedQty = (itemId: number, countedQty: number) => {
    setStoreItems((prev) =>
      prev.map((row) =>
        row.itemId !== itemId
          ? row
          : {
              ...row,
              countedQty,
              difference: countedQty - row.systemQty,
              diffValue: (countedQty - row.systemQty) * row.averageCost,
            },
      ),
    );
  };

  const handleLoadItems = async () => {
    if (countType !== 'full') {
      toast.warning(
        baseLabel('تحميل الأصناف', 'Load items'),
        baseLabel(
          'تحميل الأصناف متاح فقط عند اختيار "جرد كلي".',
          'Loading items is only available when "Full count" is selected.',
        ),
      );
      return;
    }
    if (selectedStoreId == null || selectedStoreId <= 0) {
      toast.warning(
        baseLabel('المستودع', 'Warehouse'),
        baseLabel('يرجى اختيار المستودع أولاً.', 'Please select a warehouse first.'),
      );
      return;
    }
    setLoadingItems(true);
    setStoreItems([]);
    try {
      let data: StockTakingStoreItemDto[] = [];
      try {
        data = await stockTakingApi.getStoreItems(selectedStoreId);
      } catch {
        try {
          data = await stockTakingApi.getAvailableForAdjustment(selectedStoreId);
        } catch {
          throw new Error(isRTL ? 'فشل الاتصال بجهة store-items أو available-for-adjustment' : 'Failed to call store-items or available-for-adjustment');
        }
      }
      if ((data ?? []).length === 0) {
        data = await stockTakingApi.getAvailableForAdjustment(selectedStoreId).catch(() => []);
      }
      const rows = (data ?? []).map(mapApiItemToRow);
      setStoreItems(rows);
      if (rows.length === 0) {
        toast.info(
          baseLabel('تحميل الأصناف', 'Load items'),
          baseLabel('لا توجد أصناف في هذا المستودع أو لم يُرجع الخادم بيانات.', 'No items in this store or the server returned no data.'),
        );
      }
    } catch (e) {
      console.error(e);
      toast.error(
        baseLabel('خطأ في التحميل', 'Load error'),
        e instanceof Error ? e.message : baseLabel('حدث خطأ أثناء تحميل أصناف المستودع.', 'An error occurred while loading store items.'),
      );
    } finally {
      setLoadingItems(false);
    }
  };

  return (
    <div className="space-y-2">
      {/* بطاقة بيانات رأس المستند */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-2.5 md:p-3">
        <div className="flex flex-col gap-3">
          <div className="w-full space-y-2.5">
            {/* الصف الأول: رقم المستند + التاريخ */}
            <div className={`flex flex-wrap items-end gap-3 ${isRTL ? 'justify-end' : ''}`}>
              <div className="min-w-[180px] flex-1">
                <label className={form.label(isRTL)}>
                  {baseLabel('رقم الجرد', 'Count number')}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={loadingDocument ? (isRTL ? 'جاري التحميل...' : 'Loading...') : documentNumber}
                    readOnly
                    className={`${compactInput} bg-gray-50 dark:bg-slate-900 cursor-default`}
                  />
                  <FileText
                    className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 ${
                      isRTL ? 'left-3' : 'right-3'
                    }`}
                  />
                </div>
              </div>

              <div className="min-w-[160px]">
                <label className={form.label(isRTL)}>{baseLabel('التاريخ', 'Date')}</label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={compactInput}
                  />
                  <CalendarDays
                    className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 ${
                      isRTL ? 'left-3' : 'right-3'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* الصف الثاني: الفرع + المستودع */}
            <div className={`flex flex-wrap items-end gap-3 ${isRTL ? 'justify-end' : ''}`}>
              <div className="min-w-[200px] flex-1">
                <label className={form.label(isRTL)}>{baseLabel('الفرع', 'Branch')}</label>
                <select
                  className={compactSelect}
                  value={selectedBranchId ?? ''}
                  onChange={(e) => onSelectedBranchChange(e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">{baseLabel('- اختر الفرع -', '- Select branch -')}</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {isRTL ? b.nameAr : b.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[200px] flex-1">
                <label className={form.label(isRTL)}>{baseLabel('المستودع', 'Warehouse')}</label>
                <select
                  className={compactSelect}
                  value={selectedStoreId ?? ''}
                  onChange={(e) => onSelectedStoreChange(e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">{baseLabel('- اختر المستودع -', '- Select warehouse -')}</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {isRTL ? s.nameAr : s.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* الصف الثالث: نوع الجرد + المسؤول */}
            <div className={`flex flex-wrap items-end gap-3 ${isRTL ? 'justify-end' : ''}`}>
              <div className="min-w-[200px] flex-1">
                <label className={form.label(isRTL)}>{baseLabel('نوع الجرد', 'Count type')}</label>
                <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <button
                    type="button"
                    onClick={() => setCountType('full')}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                      countType === 'full'
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-200 border-gray-300 dark:border-slate-600'
                    }`}
                  >
                    {baseLabel('جرد كلي', 'Full count')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCountType('partial')}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                      countType === 'partial'
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-200 border-gray-300 dark:border-slate-600'
                    }`}
                  >
                    {baseLabel('جرد جزئي', 'Partial count')}
                  </button>
                </div>
              </div>

              <div className="min-w-[200px] flex-1">
                <label className={form.label(isRTL)}>{baseLabel('مسؤول الجرد', 'Responsible')}</label>
                <input
                  type="text"
                  value={responsibleName}
                  onChange={(e) => setResponsibleName(e.target.value)}
                  className={compactInput}
                />
              </div>
            </div>

            {/* الصف الرابع: ملاحظات */}
            <div className="mt-1">
              <label className={form.label(isRTL)}>{baseLabel('ملاحظات', 'Notes')}</label>
              <textarea
                rows={1}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={`${compactInput} resize-none`}
              />
            </div>
          </div>

          {/* أزرار التحكم – أسفل الحقول ومحاذاة لليمين/اليسار حسب اللغة */}
          <div
            className={`mt-2 flex flex-wrap gap-2 w-full ${
              isRTL ? 'flex-row-reverse justify-start' : 'flex-row justify-end'
            }`}
          >
            <button
              type="button"
              onClick={handleReset}
              className={`${button.secondary} px-4 py-2 text-xs gap-2`}
            >
              <Save className="w-4 h-4" />
              <span>{baseLabel('جديد', 'New')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('draft')}
              disabled={savingDraft}
              className={`${button.primary} px-4 py-2 text-xs gap-2 disabled:opacity-60 disabled:pointer-events-none`}
            >
              {savingDraft ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{baseLabel('حفظ كمسودة', 'Save draft')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('approved')}
              disabled={!isEditMode || statusId !== 1 || savingDraft}
              className={`${button.primary} px-4 py-2 text-xs gap-2 bg-emerald-500 hover:bg-emerald-600 bg-none disabled:opacity-60 disabled:pointer-events-none`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{baseLabel('اعتماد المستند', 'Approve')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('cancelled')}
              disabled={!isEditMode || statusId !== 1 || savingDraft}
              className={`${button.secondary} px-4 py-2 text-xs gap-2 text-red-600 dark:text-red-300 disabled:opacity-60 disabled:pointer-events-none`}
            >
              <Trash2 className="w-4 h-4" />
              <span>{baseLabel('إلغاء المستند', 'Cancel')}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`${button.secondary} px-4 py-2 text-xs gap-2`}
            >
              <Printer className="w-4 h-4" />
              <span>{baseLabel('طباعة', 'Print')}</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              className={`${button.secondary} px-4 py-2 text-xs gap-2`}
            >
              <X className="w-4 h-4" />
              <span>{baseLabel('خروج', 'Close')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* بطاقة جدول الأصناف للجرد – تصميم فقط حالياً */}
      <div className={tableCard}>
        <div className="p-2.5 md:p-3">
          <div
            className={`mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between ${
              isRTL ? 'flex-row-reverse' : ''
            }`}
          >
            <span>{baseLabel('بنود الجرد', 'Inventory lines')}</span>
            <button
              type="button"
              onClick={handleLoadItems}
              disabled={loadingItems || countType !== 'full'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-200 dark:hover:bg-rose-900/60 transition-colors disabled:opacity-60 disabled:pointer-events-none"
            >
              {loadingItems ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{baseLabel('تحميل الأصناف', 'Load items')}</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs md:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/60">
                <tr className="text-slate-600 dark:text-slate-300">
                  <th className="px-3 py-2 border-b text-center">{baseLabel('الباركود', 'Barcode')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('اسم الصنف', 'Item name')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('الوحدة', 'Unit')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('رقم الدفعة', 'Batch number')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('تاريخ الانتهاء', 'Expiry date')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('الكمية بالنظام', 'System qty')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('متوسط التكلفة', 'Average cost')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('الكمية المجردة', 'Counted qty')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('الفرق', 'Difference')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('قيمة الفرق', 'Diff value')}</th>
                  <th className="px-3 py-2 border-b text-center">{baseLabel('ملاحظات', 'Notes')}</th>
                </tr>
              </thead>
              <tbody>
                {loadingItems ? (
                  <tr>
                    <td colSpan={11} className="px-3 py-4 text-center text-slate-500">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {baseLabel('جاري تحميل الأصناف...', 'Loading items...')}
                      </span>
                    </td>
                  </tr>
                ) : storeItems.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-3 py-4 text-center text-slate-400">
                      {baseLabel(
                        'اختر "جرد كلي" والمستودع ثم اضغط "تحميل الأصناف" لجلب الأصناف.',
                        'Select "Full count" and a warehouse, then click "Load items" to fetch items.',
                      )}
                    </td>
                  </tr>
                ) : (
                  storeItems.map((row) => {
                    const isSurplus = row.countedQty > row.systemQty;
                    const isDeficit = row.countedQty < row.systemQty;
                    const rowSurplus = 'bg-green-100 dark:bg-green-900/30';
                    const rowDeficit = 'bg-red-100 dark:bg-red-900/30';
                    const inputSurplus =
                      'border-green-400 dark:border-green-600 bg-green-50 dark:bg-green-900/40';
                    const inputDeficit =
                      'border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-900/40';
                    const rowClass = `border-b border-slate-200 dark:border-slate-700 ${isSurplus ? rowSurplus : isDeficit ? rowDeficit : ''}`;
                    return (
                      <tr key={row.itemId} className={rowClass}>
                        <td className="px-3 py-1.5 text-center">{row.barcode}</td>
                        <td className="px-3 py-1.5 text-center">{row.itemName}</td>
                        <td className="px-3 py-1.5 text-center">{row.unitName}</td>
                        <td className="px-3 py-1.5 text-center">{row.batchNumber || '—'}</td>
                        <td className="px-3 py-1.5 text-center">
                          {row.expiryDate
                            ? (() => {
                                try {
                                  const d = new Date(row.expiryDate);
                                  return isNaN(d.getTime()) ? row.expiryDate : d.toLocaleDateString(isRTL ? 'ar-SA' : 'en-GB');
                                } catch {
                                  return row.expiryDate;
                                }
                              })()
                            : '—'}
                        </td>
                        <td className="px-3 py-1.5 text-center">{row.systemQty}</td>
                        <td className="px-3 py-1.5 text-center">{row.averageCost.toFixed(2)}</td>
                        <td className="px-3 py-1.5 text-center">
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={row.countedQty}
                            onChange={(e) =>
                              updateRowCountedQty(row.itemId, parseFloat(e.target.value) || 0)
                            }
                            className={`w-16 px-2 py-1 text-center text-sm border rounded focus:ring-2 focus:ring-rose-500 focus:border-transparent text-gray-900 dark:text-white ${
                              isSurplus
                                ? inputSurplus
                                : isDeficit
                                  ? inputDeficit
                                  : 'border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                            }`}
                            aria-label={baseLabel('الكمية المجردة', 'Counted quantity')}
                          />
                        </td>
                        <td className="px-3 py-1.5 text-center">{row.difference}</td>
                        <td className="px-3 py-1.5 text-center">{row.diffValue.toFixed(2)}</td>
                        <td className="px-3 py-1.5 text-center">{row.notes}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showOpenSettlementConfirm}
        onClose={() => {
          if (approvedValues) onSubmit(approvedValues, 'approved');
          setShowOpenSettlementConfirm(false);
          setApprovedValues(null);
          onCancel();
        }}
        onConfirm={() => {
          if (approvedValues) onSubmit(approvedValues, 'approved');
          if (documentId) onOpenSettlement?.(documentId);
          setShowOpenSettlementConfirm(false);
          setApprovedValues(null);
          onCancel();
        }}
        title={baseLabel('فتح التسوية المخزنية؟', 'Open inventory settlement?')}
        message={baseLabel(
          'هل تريد فتح شاشة التسوية المخزنية وإنشاء تسوية جديدة بناءً على مستند الجرد المعتمد؟',
          'Do you want to open Inventory Settlement and create a new adjustment based on the approved stock taking?',
        )}
        confirmText={baseLabel('نعم، افتح التسوية', 'Yes, open settlement')}
        cancelText={baseLabel('لا', 'No')}
        confirmButtonColor="green"
        isRTL={isRTL}
        section="inventory"
      />
    </div>
  );
}

