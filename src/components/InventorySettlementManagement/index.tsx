import { useState, useMemo, useEffect } from 'react';
import {
  Scale,
  Plus,
  Save,
  CheckCircle2,
  Printer,
  Trash2,
  FileText,
  Loader2,
} from 'lucide-react';
import type { InventorySettlementLine, InventorySettlementStatus } from '../../types/inventorySettlement';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard, form, button } from '../ui/theme';
import { ManagementHeader } from '../ui';
import { stockAdjustmentApi, type StockAdjustmentDto, type StockAdjustmentItemFromTakingDto } from '../../lib/api/endpoints/stockAdjustment';
import { branchesApi } from '../../lib/api/endpoints/branches';
import { storesApi, type Store } from '../../lib/api/endpoints/stores';
import { stockTakingApi, type StockTakingDto } from '../../lib/api/endpoints/stockTaking';
import { toast } from '../Toast';

interface InventorySettlementManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
  /** فتح شاشة تسوية جديدة مباشرة من جرد */
  initialTakingId?: number | null;
}

const STATUS_LABELS: Record<InventorySettlementStatus, { ar: string; en: string }> = {
  draft: { ar: 'مسودة', en: 'Draft' },
  posted: { ar: 'مرحّل', en: 'Posted' },
};

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

export function InventorySettlementManagement({ language, isDarkMode, onClose, initialTakingId }: InventorySettlementManagementProps) {
  const isRTL = language === 'ar';

  const [settlementNumber, setSettlementNumber] = useState<string>('');
  const [branchName, setBranchName] = useState<string>('');
  const [inventoryReference, setInventoryReference] = useState<string>('');
  const [date, setDate] = useState(todayIso());
  const [status, setStatus] = useState<InventorySettlementStatus>('draft');
  const [storeId, setStoreId] = useState<number | ''>('');
  const [stores, setStores] = useState<Store[]>([]);
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<InventorySettlementLine[]>([]);
  const [selectedLineIds, setSelectedLineIds] = useState<Set<number>>(new Set());
  const [nextLineId, setNextLineId] = useState(1);
  const [adjustments, setAdjustments] = useState<StockAdjustmentDto[]>([]);
  const [selectedAdjId, setSelectedAdjId] = useState<number | ''>('');
  const [takings, setTakings] = useState<StockTakingDto[]>([]);
  const [selectedTakingId, setSelectedTakingId] = useState<number | ''>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [posting, setPosting] = useState<boolean>(false);

  const totalDifferences = useMemo(
    () => lines.reduce((sum, l) => sum + (l.settlementDifference ?? 0), 0),
    [lines],
  );
  const tableTotal = useMemo(
    () => lines.reduce((sum, l) => sum + (l.totalValue ?? 0), 0),
    [lines],
  );
  const isPosted = status === 'posted';
  const selectedTaking = useMemo(
    () => (selectedTakingId ? takings.find((t) => t.takingId === selectedTakingId) : undefined),
    [selectedTakingId, takings],
  );
  const isSelectedTakingPosted = useMemo(() => {
    const s = (selectedTaking?.statusName ?? '').toString().toLowerCase();
    if (!s) return false;
    return s.includes('مرح') || s.includes('post');
  }, [selectedTaking?.statusName]);
  const isBlockedByPostedTaking = !selectedAdjId && Boolean(selectedTakingId) && isSelectedTakingPosted;
  const canEdit = !isPosted && !isBlockedByPostedTaking;

  const selectedTakingStatusLabel = useMemo(() => {
    const s = (selectedTaking?.statusName ?? '').toString().trim();
    return s || (isRTL ? '--' : '--');
  }, [selectedTaking?.statusName, isRTL]);

  const toggleLineSelection = (id: number) => {
    setSelectedLineIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedLineIds.size === lines.length) setSelectedLineIds(new Set());
    else setSelectedLineIds(new Set(lines.map((l) => l.id)));
  };

  const handleNew = () => {
    setSelectedAdjId('');
    setSelectedTakingId('');
    setDate(todayIso());
    setStatus('draft');
    setStoreId('');
    setStores([]);
    setNotes('');
    setLines([]);
    setSelectedLineIds(new Set());
    setNextLineId(1);
  };

  /** تحميل قائمة تسويات المخزون و مستندات الجرد من الـ API */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.allSettled([
      stockAdjustmentApi.getAll(),
      stockTakingApi.getAll(),
    ]).then((results) => {
      if (cancelled) return;
      const [adjRes, takingRes] = results;
      if (adjRes.status === 'fulfilled') {
        setAdjustments(Array.isArray(adjRes.value) ? adjRes.value : []);
      } else {
        console.error(adjRes.reason);
        setError((prev) => prev ?? (isRTL ? 'فشل تحميل تسويات المخزون' : 'Failed to load stock adjustments'));
      }
      if (takingRes.status === 'fulfilled') {
        setTakings(Array.isArray(takingRes.value) ? takingRes.value : []);
      } else {
        console.error(takingRes.reason);
        setError((prev) => prev ?? (isRTL ? 'فشل تحميل مستندات الجرد' : 'Failed to load stock takings'));
      }
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isRTL]);

  /** عند اختيار مستند جرد في وضع إضافة تسوية جديدة */
  const handleSelectTaking = async (value: string) => {
    const id = value ? Number(value) : NaN;
    setSelectedTakingId(!value || Number.isNaN(id) ? '' : id);
    if (!value || Number.isNaN(id)) {
      setInventoryReference('');
      setLines([]);
      return;
    }
    // إذا كنا نستعرض تسوية موجودة، لا نسمح بتغيير المرجع
    if (selectedAdjId) return;

    // منع إنشاء تسوية من مستند جرد مرحّل مسبقاً (من قائمة الجرد نفسها لتفادي أخطاء 401/400)
    const picked = takings.find((t) => t.takingId === id);
    const pickedStatus = (picked?.statusName ?? '').toString().toLowerCase();
    if (pickedStatus.includes('مرح') || pickedStatus.includes('post')) {
      const msg = isRTL
        ? 'هذا الجرد مرحّل مسبقاً، ولا يمكن إنشاء تسوية جديدة عليه.'
        : 'This stock taking is already posted, so you cannot create a new adjustment for it.';
      setError(msg);
      toast.error(isRTL ? 'مستند جرد مرحّل' : 'Posted stock taking', msg);
      setSelectedTakingId('');
      setInventoryReference('');
      setLines([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const taking = await stockTakingApi.getById(id);
      if (!taking) {
        setError(isRTL ? 'لم يتم العثور على مستند الجرد المحدد' : 'Selected stock taking not found');
        return;
      }

      const takingStatus = (taking.statusName ?? '').toString().toLowerCase();
      if (takingStatus.includes('مرح') || takingStatus.includes('post')) {
        const msg = isRTL
          ? 'هذا الجرد مرحّل مسبقاً، ولا يمكن إنشاء تسوية جديدة عليه.'
          : 'This stock taking is already posted, so you cannot create a new adjustment for it.';
        setError(msg);
        toast.error(isRTL ? 'مستند جرد مرحّل' : 'Posted stock taking', msg);
        setSelectedTakingId('');
        setInventoryReference('');
        setLines([]);
        return;
      }

      setInventoryReference(taking.takingNo ?? '');
      const rawDate = taking.takingDate ?? taking.createdDate ?? '';
      setDate(rawDate ? rawDate.slice(0, 10) : todayIso());

      // جلب الفرع واسم الفرع
      if (taking.branchId && taking.branchId > 0) {
        try {
          const branch = await branchesApi.getById(taking.branchId);
          setBranchName(branch?.branchName ?? taking.branchName ?? '');
        } catch {
          setBranchName(taking.branchName ?? '');
        }
      } else {
        setBranchName(taking.branchName ?? '');
      }

      // جلب مستودعات الفرع وضبط المستودع
      if (taking.branchId && taking.branchId > 0) {
        try {
          const list = await storesApi.getByBranchId(taking.branchId);
          setStores(Array.isArray(list) ? list : []);
          if (taking.storeId && list.some((s) => s.storeId === taking.storeId)) {
            setStoreId(taking.storeId);
          } else if (list.length > 0) {
            setStoreId(list[0].storeId);
          } else {
            setStoreId('');
          }
        } catch {
          setStores([]);
          setStoreId('');
        }
      }

      // جلب الأصناف المتاحة للتسوية من نفس الجرد
      try {
        const itemsFromTaking = await stockAdjustmentApi.getItemsFromTaking(id);
        const mappedLines: InventorySettlementLine[] = (itemsFromTaking ?? []).map((d, idx) => ({
          id: d.adjDetailsId ?? idx + 1,
          itemId: d.itemId,
          unitId: d.unitId,
          barcode: d.barcode ?? '',
          itemCode: d.itemCode ?? '',
          itemName: d.itemName ?? '',
          unitName: d.unitName ?? '',
          batchNumber: d.batchNumber ?? '',
          expiryDate: d.expiryDate ?? '',
          originalQuantity: d.systemQty ?? 0,
          settlementDifference: d.adjQty ?? 0,
          countedQuantity: (d.systemQty ?? 0) + (d.adjQty ?? 0),
          averageCost: d.avgCost ?? 0,
          totalValue: d.totalValue ?? 0,
        }));
        setLines(mappedLines);
        setSelectedLineIds(new Set());
        setNextLineId(mappedLines.length + 1);
      } catch (e) {
        console.error(e);
        const rawMsg = e instanceof Error ? e.message : '';
        const lower = rawMsg.toLowerCase();
        const isUnauthorized = lower.includes('401') || lower.includes('unauthoriz') || rawMsg.includes('غير مصرح') || rawMsg.includes('غير مخول');
        const isPostedHint = rawMsg.includes('مرح') || lower.includes('post');
        const msg = isRTL
          ? (isUnauthorized || isPostedHint)
            ? 'لا يمكن تحميل أصناف هذا الجرد لأنه مرحّل/غير مسموح.'
            : 'فشل تحميل أصناف الجرد للتسوية.'
          : (isUnauthorized || isPostedHint)
            ? 'Cannot load items for this taking because it is posted / not allowed.'
            : 'Failed to load items from taking for adjustment.';
        setError(msg);
      }
    } catch (e) {
      console.error(e);
      setError(isRTL ? 'فشل تحميل بيانات الجرد' : 'Failed to load stock taking data');
    } finally {
      setLoading(false);
    }
  };

  /** فتح التسوية من شاشة الجرد مباشرة */
  useEffect(() => {
    if (!initialTakingId || initialTakingId <= 0) return;
    // لا نغير شيئاً إذا المستخدم يعرض تسوية موجودة
    if (selectedAdjId) return;
    // افتح وضع تسوية جديدة مع مرجع الجرد
    handleNew();
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    handleSelectTaking(String(initialTakingId));
  }, [initialTakingId]);

  /** عند اختيار تسوية من القائمة، نجلب تفاصيلها ونربطها بالشاشة */
  const handleSelectAdjustment = async (value: string) => {
    const id = value ? Number(value) : NaN;
    if (!value || Number.isNaN(id)) {
      setSelectedAdjId('');
      handleNew();
      return;
    }
    setSelectedAdjId(id);
    setLoading(true);
    setError(null);
    try {
      const adj = await stockAdjustmentApi.getById(id);
      if (!adj) {
        setError(isRTL ? 'لم يتم العثور على التسوية المحددة' : 'Selected adjustment not found');
        return;
      }

      setSettlementNumber(adj.adjNo ?? '');

      // جلب اسم الفرع من API الفروع إذا لم يُرجعه الـ StockAdjustment
      if (adj.branchId && adj.branchId > 0) {
        try {
          const branch = await branchesApi.getById(adj.branchId);
          setBranchName(branch?.branchName ?? adj.branchName ?? '');
        } catch {
          setBranchName(adj.branchName ?? '');
        }
      } else {
        setBranchName(adj.branchName ?? '');
      }

      // جلب مستودعات الفرع من API المخازن ثم ضبط المستودع المحدد
      if (adj.branchId && adj.branchId > 0) {
        try {
          const list = await storesApi.getByBranchId(adj.branchId);
          setStores(Array.isArray(list) ? list : []);
          if (adj.storeId && list.some((s) => s.storeId === adj.storeId)) {
            setStoreId(adj.storeId);
          } else if (list.length > 0) {
            setStoreId(list[0].storeId);
          } else {
            setStoreId('');
          }
        } catch {
          setStores([]);
          setStoreId(adj.storeId && adj.storeId > 0 ? adj.storeId : '');
        }
      } else {
        setStores([]);
      }
      const ref = adj.takingNo
        ? `${isRTL ? 'جرد رقم' : 'Count #'} ${adj.takingNo}`
        : '';
      setInventoryReference(ref);
      const rawDate = adj.adjDate ?? adj.createdDate ?? adj.takingDate ?? '';
      setDate(rawDate ? rawDate.slice(0, 10) : todayIso());

      const statusText = (adj.statusName ?? '').toLowerCase();
      let mappedStatus: InventorySettlementStatus = 'draft';
      if (statusText.includes('مرح') || statusText.includes('post')) {
        mappedStatus = 'posted';
      }
      setStatus(mappedStatus);

      // storeId يتم ضبطه أعلاه بعد تحميل مخازن الفرع

      setNotes(adj.notes ?? '');

      // عند عرض تسوية: بمجرد توفر مرجع الجرد نرسل takingId فوراً إلى API items-from-taking
      let mappedLines: InventorySettlementLine[] = [];

      const getAdjField = (key: string): unknown => (adj as unknown as Record<string, unknown>)[key];
      const getNum = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v));
      const getStr = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));

      const resolveTakingId = (takingList: StockTakingDto[]): number | null => {
        const direct =
          getNum(adj.takingId ?? 0) ||
          getNum(getAdjField('TakingId')) ||
          getNum(getAdjField('takingID')) ||
          getNum(getAdjField('TakingID')) ||
          getNum(getAdjField('taking_id')) ||
          0;
        if (direct && direct > 0) return direct;

        const takingNoRaw =
          getStr(adj.takingNo ?? '') ||
          getStr(getAdjField('TakingNo')) ||
          getStr(getAdjField('takingNO')) ||
          getStr(getAdjField('TakingNO')) ||
          getStr(getAdjField('taking_no')) ||
          '';
        const takingNo = takingNoRaw.trim();
        if (!takingNo) return null;

        // أحياناً الـ API يرجع رقم المرجع لكن فعلياً هو takingId (رقم فقط)
        const maybeId = Number(takingNo);
        if (Number.isFinite(maybeId) && maybeId > 0) {
          const byId = takingList.find((t) => t.takingId === maybeId);
          if (byId) return byId.takingId;
        }

        const match = takingList.find((t) => (t.takingNo ?? '').toString().trim() === takingNo);
        return match?.takingId ?? null;
      };

      const fallbackFromDetails = () =>
        (adj.details ?? []).map((d, idx) => {
          const anyDetail = d as unknown as Record<string, unknown>;
          const itemName =
            d.itemName ??
            (anyDetail.itemNameAr as string | undefined) ??
            (anyDetail.itemNameEn as string | undefined) ??
            (anyDetail.name as string | undefined) ??
            '';
          const barcode =
            d.barcode ??
            (anyDetail.barCode as string | undefined) ??
            (anyDetail.barcodeNo as string | undefined) ??
            '';
          const batchNumber =
            d.batchNumber ??
            (anyDetail.batchNo as string | undefined) ??
            (anyDetail.batch as string | undefined) ??
            '';

          return {
            id: d.detailId ?? idx + 1,
            itemId: d.itemId,
            unitId: d.unitId,
            barcode: barcode ?? '',
            itemCode: '',
            itemName: itemName ?? '',
            unitName: d.unitName ?? (anyDetail.unitNameAr as string | undefined) ?? '',
            batchNumber: batchNumber ?? '',
            expiryDate: d.expiryDate ?? (anyDetail.expDate as string | undefined) ?? '',
            originalQuantity: d.systemQty ?? (anyDetail.systemQty as number | undefined) ?? 0,
            settlementDifference: d.differenceQty ?? (anyDetail.differenceQty as number | undefined) ?? 0,
            countedQuantity: d.countedQty ?? (anyDetail.countedQty as number | undefined) ?? 0,
            averageCost: d.averageCost ?? (anyDetail.averageCost as number | undefined) ?? 0,
            totalValue: d.differenceValue ?? (anyDetail.differenceValue as number | undefined) ?? 0,
          };
        });

      // لو قائمة الجرد غير محملة بعد (أو لم نجد takingId)، نعيد جلبها ثم نحل takingId
      let takingList = takings;
      let takingId = resolveTakingId(takingList);
      if ((!takingList || takingList.length === 0) && (adj.takingNo || adj.takingId)) {
        try {
          const refreshed = await stockTakingApi.getAll();
          takingList = Array.isArray(refreshed) ? refreshed : [];
          if (takingList.length > 0) setTakings(takingList);
          takingId = resolveTakingId(takingList);
        } catch {
          // ignore and fallback
        }
      }

      if (takingId && takingId > 0) {
        // نربط مرجع الجرد داخلياً (للتوافق مع الحفظ/العرض)
        setSelectedTakingId(takingId);
        try {
          const itemsFromTaking: StockAdjustmentItemFromTakingDto[] =
            await stockAdjustmentApi.getItemsFromTaking(takingId);
          if (itemsFromTaking && itemsFromTaking.length > 0) {
            mappedLines = itemsFromTaking.map((d, idx) => ({
              id: d.adjDetailsId ?? idx + 1,
              itemId: d.itemId,
              unitId: d.unitId,
              barcode: d.barcode ?? '',
              itemCode: d.itemCode ?? '',
              itemName: d.itemName ?? '',
              unitName: d.unitName ?? '',
              batchNumber: d.batchNumber ?? '',
              expiryDate: d.expiryDate ?? '',
              originalQuantity: d.systemQty ?? 0,
              settlementDifference: d.adjQty ?? 0,
              countedQuantity: (d.systemQty ?? 0) + (d.adjQty ?? 0),
              averageCost: d.avgCost ?? 0,
              totalValue: d.totalValue ?? 0,
            }));
          } else {
            mappedLines = fallbackFromDetails();
          }
        } catch {
          mappedLines = fallbackFromDetails();
        }
      } else {
        mappedLines = fallbackFromDetails();
      }

      setLines(mappedLines);
      setSelectedLineIds(new Set());
      setNextLineId(mappedLines.length + 1);
    } catch (e) {
      console.error(e);
      setError(isRTL ? 'فشل تحميل تفاصيل التسوية' : 'Failed to load adjustment details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddLine = () => {
    const newLine: InventorySettlementLine = {
      id: nextLineId,
      barcode: '',
      itemCode: '',
      itemName: isRTL ? 'اسم الصنف' : 'Item name',
      unitName: isRTL ? 'وحدة' : 'Unit',
      batchNumber: '',
      expiryDate: '',
      originalQuantity: 0,
      settlementDifference: 0,
      countedQuantity: 0,
      averageCost: 0,
      totalValue: 0,
    };
    setLines((prev) => [...prev, newLine]);
    setNextLineId((n) => n + 1);
  };

  const handleDeleteLine = (id: number) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
    setSelectedLineIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleSave = async () => {
    if (saving) return;
    if (!selectedTakingId || !storeId || lines.length === 0) {
      const msg = isRTL
        ? 'يجب اختيار مرجع الجرد والمستودع وإضافة أصناف قبل الحفظ'
        : 'Please select stock-taking reference, warehouse, and add items before saving.';
      setError(msg);
      toast.error(isRTL ? 'بيانات غير مكتملة' : 'Incomplete data', msg);
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await stockAdjustmentApi.create({
        takingId: Number(selectedTakingId),
        storeId: Number(storeId),
        adjDate: date,
        notes,
        details: lines
          .filter((l) => l.itemId && l.unitId)
          .map((l) => ({
            itemId: l.itemId as number,
            unitId: l.unitId as number,
            batchNumber: l.batchNumber ?? '',
            expiryDate: l.expiryDate || null,
            oldQty: l.originalQuantity,
            newQty: l.countedQuantity,
            adjQty: l.settlementDifference,
            avgCost: l.averageCost,
            totalValue: l.totalValue,
          })),
      });

      toast.success(
        isRTL ? 'تم حفظ التسوية' : 'Adjustment saved',
        isRTL ? 'تم حفظ التسوية المخزنية بنجاح.' : 'Stock adjustment saved successfully.',
      );
      handleNew();
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : isRTL
          ? 'فشل حفظ التسوية المخزنية.'
          : 'Failed to save stock adjustment.';
      setError(message);
      toast.error(isRTL ? 'فشل الحفظ' : 'Save failed', message);
    } finally {
      setSaving(false);
    }
  };

  const handlePost = async () => {
    if (!selectedAdjId) {
      const msg = isRTL
        ? 'يجب اختيار تسوية موجودة من أعلى الشاشة قبل الترحيل.'
        : 'Please select an existing adjustment from the list before posting.';
      setError(msg);
      toast.error(isRTL ? 'لا توجد تسوية محددة' : 'No adjustment selected', msg);
      return;
    }

    try {
      setPosting(true);
      setError(null);

      await stockAdjustmentApi.post(Number(selectedAdjId));

      toast.success(
        isRTL ? 'تم ترحيل التسوية' : 'Adjustment posted',
        isRTL ? 'تم ترحيل التسوية المخزنية بنجاح.' : 'Stock adjustment posted successfully.',
      );

      const list = await stockAdjustmentApi.getAll();
      setAdjustments(Array.isArray(list) ? list : []);
      setStatus('posted');
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : isRTL
            ? 'فشل ترحيل التسوية المخزنية.'
            : 'Failed to post stock adjustment.';
      setError(message);
      toast.error(isRTL ? 'فشل الترحيل' : 'Post failed', message);
    } finally {
      setPosting(false);
    }
  };

  const handlePrint = () => {
    if (isRTL) alert('سيتم تفعيل الطباعة عند ربط التقارير.');
    else alert('Print will be enabled when reports are connected.');
  };

  return (
    <div
      className={`${overlay} ${isDarkMode ? 'dark' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className={`${modalCard} ${managementMaxWidth} mx-auto`} onClick={(e) => e.stopPropagation()}>
        <ManagementHeader
          icon={<Scale className="w-8 h-8" />}
          title={isRTL ? 'التسوية المخزنية' : 'Inventory Settlement'}
          subtitle={isRTL ? 'بيانات التسوية المخزنية والأصناف المعدلة' : 'Settlement data and adjusted items'}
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

            {/* اختيار تسوية موجودة من الـ API */}
            <div className={`flex flex-wrap items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div>
                <button
                  type="button"
                  onClick={handleNew}
                  className={button.secondary}
                  disabled={loading}
                >
                  <Plus className="w-4 h-4" />
                  {isRTL ? 'تسوية جديدة' : 'New Adjustment'}
                </button>
              </div>
              <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <label className="text-sm font-medium text-gray-600 dark:text-slate-400 whitespace-nowrap">
                  {isRTL ? 'عرض تسوية موجودة:' : 'View existing adjustment:'}
                </label>
                <select
                  value={selectedAdjId === '' ? '' : selectedAdjId}
                  onChange={(e) => handleSelectAdjustment(e.target.value)}
                  className={form.select}
                  style={{ minWidth: 260 }}
                  disabled={loading || adjustments.length === 0}
                >
                  <option value="">
                    {loading
                      ? isRTL ? '... جارِ التحميل' : 'Loading...'
                      : adjustments.length === 0
                        ? isRTL ? 'لا توجد تسويات حالياً' : 'No adjustments yet'
                        : isRTL ? '-- اختر تسوية للعرض --' : '-- Select adjustment to view --'}
                  </option>
                  {adjustments.map((a) => (
                    <option key={a.adjId} value={a.adjId}>
                      #{a.adjNo} {a.adjDate ? `- ${a.adjDate.slice(0, 10)}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* تبويب واحد: بيانات التسوية المخزنية */}
            <div className="flex items-center gap-2 border-b border-gray-200 dark:border-slate-700 pb-3">
              <FileText className="w-5 h-5 text-rose-500 dark:text-rose-400" />
              <span className="font-semibold text-gray-900 dark:text-white">
                {isRTL ? 'بيانات التسوية المخزنية' : 'Inventory Settlement Data'}
              </span>
            </div>

            {/* بطاقة بيانات الرأس */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6 md:p-8">
              <div className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 ${isRTL ? 'md:text-right' : ''}`}>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'رقم التسوية' : 'Settlement Number'}</label>
                  <input type="text" value={settlementNumber} readOnly className={`${form.input} bg-gray-100 dark:bg-slate-700 cursor-not-allowed`} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'الفرع' : 'Branch'}</label>
                  <input type="text" value={branchName} readOnly className={`${form.input} bg-gray-100 dark:bg-slate-700 cursor-not-allowed`} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'مرجع الجرد' : 'Inventory Reference'}</label>
                  {selectedAdjId ? (
                    <input
                      type="text"
                      value={inventoryReference}
                      readOnly
                      className={`${form.input} bg-gray-100 dark:bg-slate-700 cursor-not-allowed`}
                    />
                  ) : (
                    <select
                      value={selectedTakingId}
                      onChange={(e) => handleSelectTaking(e.target.value)}
                      className={form.select}
                      disabled={loading || takings.length === 0}
                    >
                      <option value="">
                        {loading
                          ? isRTL ? '... جارِ التحميل' : 'Loading...'
                          : takings.length === 0
                            ? isRTL ? 'لا توجد مستندات جرد' : 'No stock taking documents'
                            : isRTL ? '-- اختر جرداً كمرجع --' : '-- Select taking as reference --'}
                      </option>
                      {takings.map((t) => (
                        <option key={t.takingId} value={t.takingId}>
                          {t.takingNo} {t.takingDate ? `- ${t.takingDate.slice(0, 10)}` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'حالة الجرد' : 'Taking Status'}</label>
                  <input
                    type="text"
                    value={selectedTakingId ? selectedTakingStatusLabel : (isRTL ? '--' : '--')}
                    readOnly
                    className={`${form.input} bg-gray-100 dark:bg-slate-700 cursor-not-allowed`}
                  />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'التاريخ' : 'Date'}</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} disabled={!canEdit} className={form.input} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'الحالة' : 'Status'}</label>
                  <input type="text" value={isRTL ? STATUS_LABELS[status].ar : STATUS_LABELS[status].en} readOnly className={`${form.input} bg-gray-100 dark:bg-slate-700`} />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'المستودع' : 'Warehouse'}</label>
                  <select
                    value={storeId}
                    onChange={(e) => setStoreId(e.target.value ? Number(e.target.value) : '')}
                    disabled={!canEdit || loading || stores.length === 0}
                    className={form.select}
                  >
                    <option value="">
                      {loading
                        ? isRTL ? '... جارِ التحميل' : 'Loading...'
                        : stores.length === 0
                          ? isRTL ? 'لا توجد مستودعات لهذا الفرع' : 'No warehouses for this branch'
                          : isRTL ? 'اختر المستودع' : 'Choose Warehouse'}
                    </option>
                    {stores.map((s) => (
                      <option key={s.storeId} value={s.storeId}>{s.storeName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'إجمالي الفروقات' : 'Total Differences'}</label>
                  <input type="text" readOnly value={totalDifferences.toFixed(2)} className={`${form.input} bg-gray-100 dark:bg-slate-700`} />
                </div>
                <div className="md:col-span-2 xl:col-span-4">
                  <label className={form.label(isRTL)}>{isRTL ? 'ملاحظات' : 'Notes'}</label>
                  <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} disabled={!canEdit} className={`${form.input} min-h-[70px] resize-y`} placeholder={isRTL ? 'ملاحظات' : 'Notes'} />
                </div>
              </div>
            </div>

            {/* جدول تفاصيل الأصناف المعدلة */}
            <div className={tableCard}>
              <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-slate-700">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">
                  {isRTL ? 'تفاصيل الأصناف المعدلة' : 'Details of Modified Items'}
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">
                  {isRTL ? 'اسحب رأس عمود هنا للتجميع حسب هذا العمود' : 'Drag a column header here to group by that column'}
                </p>
                {canEdit && (
                  <button type="button" onClick={handleAddLine} className={`${button.secondary} gap-2`}>
                    <Plus className="w-4 h-4" />
                    {isRTL ? 'إضافة صنف' : 'Add item'}
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                {lines.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 dark:text-slate-400">
                    <Scale className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p>{isRTL ? 'لم يتم إضافة أصناف للتسوية بعد.' : 'No items added to settlement yet.'}</p>
                    {canEdit && (
                      <button type="button" onClick={handleAddLine} className={`${button.secondary} mt-4 gap-2`}>
                        <Plus className="w-4 h-4" />
                        {isRTL ? 'إضافة صنف' : 'Add item'}
                      </button>
                    )}
                  </div>
                ) : (
                  <table className="w-full text-sm table-fixed">
                    <colgroup>
                      <col className="w-10" />
                      <col className="w-24" />
                      <col className="w-40" />
                      <col className="w-20" />
                      <col className="w-24" />
                      <col className="w-22" />
                      <col className="w-20" />
                      <col className="w-20" />
                      <col className="w-20" />
                      <col className="w-20" />
                      <col className="w-24" />
                      {canEdit && <col className="w-14" />}
                    </colgroup>
                    <thead>
                      <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
                        <th className="px-2 py-3 text-center">
                          {canEdit && (
                            <input type="checkbox" checked={lines.length > 0 && selectedLineIds.size === lines.length} onChange={toggleSelectAll} className="rounded border-gray-400" />
                          )}
                        </th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'الباركود' : 'Barcode'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'كود / اسم الصنف' : 'Code / Item name'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'الوحدة' : 'Unit'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'رقم التشغيلة' : 'Batch No.'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'الانتهاء' : 'Expiry'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'الكمية الأصلية' : 'Original Qty'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'فارق التسوية' : 'Settlement Diff.'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'الكمية الجردية' : 'Counted Qty'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'متوسط التكلفة' : 'Avg. Cost'}</th>
                        <th className={`px-2 py-3 font-semibold text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL ? 'إجمالي القيمة' : 'Total Value'}</th>
                        {canEdit && (
                          <th className="px-2 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'حذف' : 'Delete'}</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                      {lines.map((line) => (
                        <tr key={line.id} className="hover:bg-rose-50/60 dark:hover:bg-slate-800/60 transition-colors">
                          <td className="px-2 py-2 text-center">
                            {canEdit && (
                              <input type="checkbox" checked={selectedLineIds.has(line.id)} onChange={() => toggleLineSelection(line.id)} className="rounded border-gray-400" />
                            )}
                          </td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.barcode || '--'}</td>
                          <td className={`px-2 py-2 text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>{line.itemCode ? `${line.itemCode} / ${line.itemName}` : line.itemName}</td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.unitName}</td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.batchNumber || '--'}</td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.expiryDate || '--'}</td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.originalQuantity}</td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.settlementDifference}</td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.countedQuantity}</td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.averageCost.toFixed(2)}</td>
                          <td className={`px-2 py-2 text-gray-700 dark:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}>{line.totalValue.toFixed(2)}</td>
                          {canEdit && (
                            <td className="px-2 py-2 text-center">
                              <button type="button" onClick={() => handleDeleteLine(line.id)} className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded p-1" title={isRTL ? 'حذف' : 'Delete'}>
                                <Trash2 className="w-4 h-4 inline" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              {lines.length > 0 && (
                <div className={`px-4 py-3 border-t border-gray-200 dark:border-slate-700 flex ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span className="font-medium text-gray-700 dark:text-slate-300">
                    {isRTL ? 'الاجمالي :' : 'Total:'} {tableTotal.toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            {/* أزرار الإجراءات */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-4 md:p-6">
              <div className={`flex flex-wrap items-center gap-3 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                <button type="button" onClick={handleNew} className={button.secondary}>
                  <Plus className="w-4 h-4" />
                  {isRTL ? 'جديد' : 'New'}
                </button>
                <button type="button" onClick={handleSave} disabled={!canEdit} className={button.secondary}>
                  <Save className="w-4 h-4" />
                  {isRTL ? 'حفظ' : 'Save'}
                </button>
                <button type="button" onClick={handlePost} disabled={!selectedAdjId || isPosted || posting} className={button.primary}>
                  {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  {isRTL ? 'الترحيل' : 'Post'}
                </button>
                <button type="button" onClick={onClose} className={button.secondary}>
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="button" onClick={handlePrint} className={button.secondary}>
                  <Printer className="w-4 h-4" />
                  {isRTL ? 'طباعة' : 'Print'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
