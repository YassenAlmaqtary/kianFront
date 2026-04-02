import { useState, useCallback, useEffect } from 'react';
import type {
  InventoryCountItem,
  StoreLookup,
  InventoryCountDocument,
  InventoryCountStatus,
  BranchLookup,
} from '../../types/inventoryCount';
import { InventoryCountHeader } from './InventoryCountHeader';
import { InventoryCountFilters } from './InventoryCountFilters';
import { InventoryCountDocumentsTable } from './InventoryCountDocumentsTable';
import { InventoryCountNewDocumentForm, type NewInventoryCountValues } from './InventoryCountNewDocumentForm';
import { overlay, modalCard, tableCard, managementMaxWidth, contentPadding } from '../ui/theme';
import { branchesApi } from '../../lib/api/endpoints/branches';
import { storesApi } from '../../lib/api/endpoints/stores';
import { stockTakingApi, type StockTakingDto } from '../../lib/api/endpoints/stockTaking';
import { usersApi, type ApiUser } from '../../lib/api/endpoints/users';
import { toast } from '../Toast';

interface InventoryCountManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
  onOpenSettlement?: (takingId: number) => void;
}


export function InventoryCountManagement({
  language,
  isDarkMode: _isDarkMode,
  onClose,
  onOpenSettlement,
}: InventoryCountManagementProps) {
  const isRTL = language === 'ar';
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [branches, setBranches] = useState<BranchLookup[]>([]);
  const [stores, setStores] = useState<StoreLookup[]>([]);
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('0');
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState<InventoryCountDocument[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [, setItems] = useState<InventoryCountItem[]>([]);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  /** عند النقر على صف الجدول: فتح نفس واجهة المسودة لتحرير/اعتماد/إلغاء المستند */
  const [editingDocumentId, setEditingDocumentId] = useState<number | null>(null);

  /** تحويل كائنات StockTaking القادمة من الـ API إلى شكل الجدول في الواجهة */
  const mapStockTakingToDocuments = useCallback(
    (data: StockTakingDto[], statusIdNumber: number, usersById: Map<number, ApiUser>): InventoryCountDocument[] =>
      (data ?? []).map((d: StockTakingDto, idx: number) => {
        const statusText = (d.statusName ?? '').toLowerCase();
        let status: InventoryCountStatus = 'draft';
        if (statusText.includes('معتمد') || statusText.includes('approved') || statusIdNumber === 2) {
          status = 'approved';
        } else if (statusText.includes('ملغي') || statusText.includes('cancel') || statusIdNumber === 3) {
          status = 'cancelled';
        }

        const responsibleUser =
          (d.responsibleUserId != null && usersById.get(d.responsibleUserId)) || undefined;
        const createdByUser =
          (d.createdByUserId != null && usersById.get(d.createdByUserId)) || undefined;

        const responsibleName =
          responsibleUser?.userName ?? d.responsibleName ?? '';
        return {
          id: d.takingId ?? idx + 1,
          countNumber: d.takingNo ?? '',
          storeName: d.storeName ?? '',
          countType: d.takingTypeName ?? '',
          countDate: d.takingDate ? d.takingDate.slice(0, 10) : '',
          responsibleName,
          // إذا لم يعد الـ API اسم منشئ المستند، نستخدم نفس اسم المسؤول
          createdByName: createdByUser?.userName ?? d.createdByUserName ?? responsibleName,
          status,
          notes: d.notes ?? undefined,
        };
      }),
    [],
  );

  /** تحميل الفروع من الـ API */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const branchRes = await branchesApi.getAll().catch(() => []);
        if (cancelled || !Array.isArray(branchRes)) return;
        const mapped: BranchLookup[] = branchRes.map((b) => ({
          id: b.branchId ?? b.id,
          nameAr: b.branchName ?? '',
          nameEn: b.branchName ?? '',
        }));
        setBranches(mapped.filter((b) => b.id != null));
      } catch {
        setBranches([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /** جلب المخازن حسب الفرع المختار من API المخازن */
  const loadStoresByBranch = useCallback(
    async (branchIdValue: number | null) => {
      if (branchIdValue == null || branchIdValue <= 0) {
        setStores([]);
        setSelectedStoreId(null);
        return;
      }
      try {
        const storeRes = await storesApi.getByBranchId(branchIdValue);
        const list: StoreLookup[] = storeRes.map((s) => ({
          id: s.storeId,
          nameAr: s.storeName ?? '',
          nameEn: s.storeName ?? '',
        }));
        setStores(list);
        setSelectedStoreId((prev) => (list.some((s) => s.id === prev) ? prev : null));
      } catch {
        setStores([]);
        setSelectedStoreId(null);
      }
    },
    [],
  );

  useEffect(() => {
    loadStoresByBranch(selectedBranchId);
  }, [selectedBranchId, loadStoresByBranch]);

  /** استعلام مستندات الجرد من API StockTaking/search عند الضغط على زر "عرض" */
  const handleShow = useCallback(async () => {
    setLoading(true);
    setDocuments([]);
    try {
      const fromIso = fromDate ? new Date(fromDate).toISOString() : undefined;
      const toIso = toDate ? new Date(toDate).toISOString() : undefined;
      const statusIdNumber = Number(statusFilter) || 0;

      const data = await stockTakingApi.search({
        fromDate: fromIso,
        toDate: toIso,
        branchId: selectedBranchId ?? null,
        storeId: selectedStoreId ?? null,
        statusId: statusIdNumber > 0 ? statusIdNumber : null,
      });

      // جلب أسماء المستخدمين للمسؤول ومنشئ المستند (إن وُجدت معرّفاتهم)
      const userIds = Array.from(
        new Set(
          (data ?? [])
            .flatMap((d) => [d.responsibleUserId, d.createdByUserId])
            .filter((id): id is number => typeof id === 'number' && id > 0),
        ),
      );
      const users: ApiUser[] = userIds.length > 0 ? await usersApi.getAll().catch(() => []) : [];
      const usersById = new Map<number, ApiUser>();
      for (const u of users) {
        usersById.set(u.userId, u);
      }

      const mapped = mapStockTakingToDocuments(data ?? [], statusIdNumber, usersById);

      setDocuments(mapped);
      setSelectedDocId(mapped[0]?.id ?? null);
      if (mapped.length > 0) setItems([]);
    } catch (e) {
      console.error(e);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, selectedBranchId, selectedStoreId, statusFilter, mapStockTakingToDocuments]);

  // تحميل أولي للبيانات من API GET /StockTaking عند فتح الشاشة
  useEffect(() => {
    if (initialLoaded) return;
    setInitialLoaded(true);
    (async () => {
      setLoading(true);
      try {
        const data = await stockTakingApi.getAll();

        // جلب أسماء المستخدمين إن وُجدت معرفاتهم في البيانات
        const userIds = Array.from(
          new Set(
            (data ?? [])
              .flatMap((d) => [d.responsibleUserId, d.createdByUserId])
              .filter((id): id is number => typeof id === 'number' && id > 0),
          ),
        );
        const users: ApiUser[] = userIds.length > 0 ? await usersApi.getAll().catch(() => []) : [];
        const usersById = new Map<number, ApiUser>();
        for (const u of users) {
          usersById.set(u.userId, u);
        }

        const mapped = mapStockTakingToDocuments(data ?? [], 0, usersById);
        setDocuments(mapped);
        setSelectedDocId(mapped[0]?.id ?? null);
        if (mapped.length > 0) setItems([]);
      } catch (e) {
        console.error(e);
        setDocuments([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [initialLoaded, mapStockTakingToDocuments]);

  const handlePrint = useCallback(() => {
    if (documents.length === 0) {
      toast.warning(
        isRTL ? 'الطباعة' : 'Print',
        isRTL ? 'لا توجد مستندات للطباعة. اضغط "عرض" أولاً.' : 'No documents to print. Click "Display" first.',
      );
    } else {
      window.print();
    }
  }, [documents.length, isRTL]);

  const handleExportExcel = useCallback(() => {
    if (documents.length === 0) {
      toast.warning(
        isRTL ? 'التصدير' : 'Export',
        isRTL ? 'لا توجد مستندات للتصدير. اضغط "عرض" أولاً.' : 'No documents to export. Click "Display" first.',
      );
    } else {
      toast.info(
        isRTL ? 'التصدير إلى Excel' : 'Export to Excel',
        isRTL ? 'سيتم تفعيل التصدير عند ربط الـ API' : 'Export will be enabled when API is connected',
      );
    }
  }, [documents.length, isRTL]);

  /** بدء إنشاء مستند جرد جديد (يفتح شاشة الإضافة) */
  const handleNewDocument = useCallback(() => {
    setIsCreatingNew(true);
  }, []);

  /** توليد رقم مستند جديد مشابه للنظام القديم */
  const generateNextDocumentNumber = useCallback(() => {
    const baseId = documents.length > 0 ? documents[documents.length - 1].id : 0;
    const nextId = (baseId ?? 0) + 1;
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return {
      nextId,
      number: `ST-${yyyy}${mm}${dd}-${String(nextId).padStart(4, '0')}`,
      date: `${yyyy}-${mm}-${dd}`,
    };
  }, [documents.length]);

  /** حفظ المستند الجديد أو إنهاء التحرير (اعتماد/إلغاء/حفظ مسودة) */
  const handleSaveNewDocument = useCallback(
    (values: NewInventoryCountValues, status: InventoryCountStatus) => {
      if (editingDocumentId != null) {
        handleShow().finally(() => {
          setEditingDocumentId(null);
          setIsCreatingNew(false);
        });
        return;
      }
      const { nextId, number, date } = generateNextDocumentNumber();
      const selectedStore =
        (values.storeId != null && stores.find((s) => s.id === values.storeId)) ||
        (stores.length > 0 ? stores[0] : undefined);

      const storeName = selectedStore
        ? isRTL
          ? selectedStore.nameAr
          : selectedStore.nameEn
        : '';

      const newDoc: InventoryCountDocument = {
        id: nextId,
        countNumber: number,
        storeName,
        countType: values.countType === 'full' ? (isRTL ? 'جرد كلي' : 'Full count') : (isRTL ? 'جرد جزئي' : 'Partial count'),
        countDate: values.date || date,
        responsibleName: values.responsibleName || (isRTL ? 'مستخدم كيان' : 'Kayan user'),
        createdByName: values.responsibleName || (isRTL ? 'مستخدم كيان' : 'Kayan user'),
        status,
        notes: values.notes ?? '',
      };

      setDocuments((prev) => [...prev, newDoc]);
      setSelectedDocId(nextId);
      setItems([]);
      setIsCreatingNew(false);
    },
    [editingDocumentId, handleShow, generateNextDocumentNumber, isRTL, stores],
  );

  /** فتح تفاصيل المستند المحدد (نفس واجهة إنشاء مسودة) */
  const handleEditSelected = useCallback(() => {
    if (selectedDocId == null) return;
    setEditingDocumentId(selectedDocId);
  }, [selectedDocId]);

  /** عند اختيار صف في الجدول: فتح تفاصيل المستند */
  const handleSelectDocument = useCallback((id: number | null) => {
    setSelectedDocId(id);
    setEditingDocumentId(id);
  }, []);

  return (
    <div
      className={overlay}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div
        className={`${modalCard} ${managementMaxWidth} w-full mx-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <InventoryCountHeader language={language} onClose={onClose} />

        <div className={`flex-1 overflow-y-auto ${contentPadding}`}>
          <div className="w-full max-w-none mx-auto space-y-6">
            {isCreatingNew || editingDocumentId != null ? (
              <InventoryCountNewDocumentForm
                language={language}
                branches={branches}
                stores={stores}
                selectedBranchId={selectedBranchId}
                selectedStoreId={selectedStoreId}
                onSelectedBranchChange={setSelectedBranchId}
                onSelectedStoreChange={setSelectedStoreId}
                generatedNumber={generateNextDocumentNumber().number}
                onCancel={() => {
                  setIsCreatingNew(false);
                  setEditingDocumentId(null);
                }}
                onSubmit={handleSaveNewDocument}
                documentId={editingDocumentId ?? undefined}
                onOpenSettlement={onOpenSettlement}
              />
            ) :
             (
              <>
                <InventoryCountFilters
                  language={language}
                  fromDate={fromDate}
                  toDate={toDate}
                  onFromDateChange={setFromDate}
                  onToDateChange={setToDate}
                  selectedBranchId={selectedBranchId}
                  onSelectedBranchChange={setSelectedBranchId}
                  selectedStoreId={selectedStoreId}
                  onSelectedStoreChange={setSelectedStoreId}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  branches={branches}
                  stores={stores}
                  loading={loading}
                  onShow={handleShow}
                  onNewDocument={handleNewDocument}
                  onEditSelected={handleEditSelected}
                  hasSelection={selectedDocId != null}
                  onPrint={handlePrint}
                  onExportExcel={handleExportExcel}
                />

                <div className={tableCard}>
                  <InventoryCountDocumentsTable
                    language={language}
                    documents={documents}
                    loading={loading}
                    selectedId={selectedDocId}
                    onSelect={handleSelectDocument}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
