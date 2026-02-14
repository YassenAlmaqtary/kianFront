import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Trash2 } from 'lucide-react';
import type { PriceList, BranchPriceList, PriceListItem, PriceLogEntry, CreatePriceListData, CreateBranchLinkData } from '../../types/pricing';
import { PricingHeader } from './PricingHeader';
import { PriceListsTab } from './PriceListsTab';
import { PriceListForm } from './PriceListForm';
import { BranchLinkTab } from './BranchLinkTab';
import { BranchLinkForm } from './BranchLinkForm';
import { CentralControlTab } from './CentralControlTab';
import { PriceLogTab } from './PriceLogTab';
import { ConfirmDialog } from '../ConfirmDialog';
import { toast } from '../Toast';
import { overlay, modalCard, managementMaxWidth, contentPadding } from '../ui/theme';
import { branchesApi, pricingCentralApi, authApi } from '../../lib/api';
import type { ApiDashboardItem } from '../../lib/api';
import { getPricingService, getBranchAssignmentsService } from '../../services/pricingService';

type TabId = 'lists' | 'branches' | 'central' | 'log';

const TABS: { id: TabId; labelAr: string; labelEn: string }[] = [
  { id: 'lists', labelAr: 'قوائم الأسعار', labelEn: 'Price Lists' },
  { id: 'branches', labelAr: 'ربط الفروع', labelEn: 'Link Branches' },
  { id: 'central', labelAr: 'التحكم المركزي', labelEn: 'Central Control' },
  { id: 'log', labelAr: 'السجل', labelEn: 'Log' },
];


const STATIC_PRICE_ITEMS: PriceListItem[] = [
  { itemId: 1, itemName: 'تمر ملكي', unit: 'علبة', cost: 5, currentPrice: 7, newPrice: 7, profit: 2, profitMarginPercent: 28.57, startDate: '02/03/2026', endDate: '02/26/2026' },
  { itemId: 2, itemName: 'حليب الربيع حجم وسط', unit: 'كرتونة', cost: 30, currentPrice: 42, newPrice: 42, profit: 12, profitMarginPercent: 28.57, startDate: '10/24/2025', endDate: '01/15/2026' },
  { itemId: 3, itemName: 'صنف تجريبي', unit: 'وحدة', cost: 3, currentPrice: 4, newPrice: 4, profit: 1, profitMarginPercent: 25, startDate: '01/01/2026', endDate: '12/31/2026' },
  { itemId: 4, itemName: 'صنف رابع', unit: 'علبة', cost: 144, currentPrice: 199, newPrice: 199, profit: 55, profitMarginPercent: 27.64, startDate: '02/01/2026', endDate: '02/28/2026' },
];

const STATIC_LOG: PriceLogEntry[] = [
  { id: 1, itemName: 'حليب الربيع حجم وسط', listName: 'قائمة اسعار التجزئة', oldPrice: 192, newPrice: 195, date: '2/10/2026', user: 'مستخدم كيان' },
  { id: 2, itemName: 'حليب الربيع حجم وسط', listName: 'قائمة اسعار التجزئة', oldPrice: 195, newPrice: 199, date: '04:18 10/02/2026', user: 'مستخدم كيان' },
];

function mapDashboardItemToPriceListItem(d: ApiDashboardItem): PriceListItem {
  const cost = Number(d.unitCost) || 0;
  const currentPrice = Number(d.currentPrice) || 0;
  const profit = currentPrice - cost;
  const profitMarginPercent = currentPrice ? (profit / currentPrice) * 100 : 0;
  const formatDate = (s: string | null) => {
    if (!s) return '';
    try {
      const date = new Date(s);
      return isNaN(date.getTime()) ? s : date.toISOString().slice(0, 10);
    } catch {
      return s;
    }
  };
  return {
    itemId: d.productId,
    itemName: d.proName || '',
    unit: d.unitName || '',
    cost,
    currentPrice,
    newPrice: currentPrice,
    profit,
    profitMarginPercent,
    startDate: formatDate(d.startDate),
    endDate: formatDate(d.endDate),
    uomId: d.uomId,
    minPrice: d.minPrice ?? currentPrice,
  };
}

function toISODateString(s: string): string {
  if (!s) return new Date().toISOString();
  try {
    const d = new Date(s);
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  } catch {
    return new Date().toISOString();
  }
}

/** مفتاح فريد للصف (itemId + uomId) لاستخدامه في تتبع الصفوف المعدّلة */
function getCentralRowKey(row: { itemId: number; uomId?: number }): string {
  return `${row.itemId}-${row.uomId ?? 'n'}`;
}

interface PricingManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function PricingManagement({ language, isDarkMode, onClose }: PricingManagementProps) {
  const isRTL = language === 'ar';
  const [activeTab, setActiveTab] = useState<TabId>('lists');

  // استخدام pricingService بدلاً من API مباشرة
  const pricingService = useMemo(() => getPricingService(language), [language]);
  const branchAssignmentsService = useMemo(() => getBranchAssignmentsService(language), [language]);

  const [priceLists, setPriceLists] = useState<PriceList[]>([]);
  const [priceListsLoading, setPriceListsLoading] = useState(true);
  const [isPriceListFormOpen, setIsPriceListFormOpen] = useState(false);
  const [editingPriceList, setEditingPriceList] = useState<PriceList | null>(null);
  const [priceListFormSaving, setPriceListFormSaving] = useState(false);
  const [priceListFormError, setPriceListFormError] = useState<string | null>(null);
  const [priceListToDelete, setPriceListToDelete] = useState<PriceList | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [branchLinks, setBranchLinks] = useState<BranchPriceList[]>([]);
  const [branches, setBranches] = useState<{ id: number; branchId: number; branchName: string }[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [isBranchLinkFormOpen, setIsBranchLinkFormOpen] = useState(false);
  const [editingBranchLink, setEditingBranchLink] = useState<BranchPriceList | null>(null);
  const [branchLinkFormSaving, setBranchLinkFormSaving] = useState(false);
  const [branchLinkFormError, setBranchLinkFormError] = useState<string | null>(null);
  const [branchLinkToDelete, setBranchLinkToDelete] = useState<BranchPriceList | null>(null);
  const [deletingBranchLink, setDeletingBranchLink] = useState<number | null>(null);

  const [centralItems, setCentralItems] = useState<PriceListItem[]>(() => STATIC_PRICE_ITEMS.map((i) => ({ ...i })));
  const [centralLoading, setCentralLoading] = useState(false);
  /** صفوف تم تعديلها (سعر أو تاريخ) — يُحفظ عند الضغط على "حفظ" الصفوف المعدّلة فقط */
  const [dirtyCentralRowKeys, setDirtyCentralRowKeys] = useState<Set<string>>(new Set());
  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState('');
  const [percentValue, setPercentValue] = useState(0);
  const [saving, setSaving] = useState(false);

  const [logEntries] = useState<PriceLogEntry[]>(STATIC_LOG);

  // جلب قوائم الأسعار من Service
  useEffect(() => {
    let cancelled = false;
    setPriceListsLoading(true);
    pricingService
      .loadAll()
      .then((lists) => {
        if (cancelled) return;
        setPriceLists(lists);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('فشل جلب قوائم الأسعار:', err);
          setPriceListFormError(err instanceof Error ? err.message : 'فشل جلب قوائم الأسعار');
        }
      })
      .finally(() => {
        if (!cancelled) setPriceListsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pricingService]);

  // تعيين أول قائمة أسعار عند التحميل للتحكم المركزي
  useEffect(() => {
    if (priceLists.length > 0 && selectedListId === null) {
      setSelectedListId(priceLists[0].id);
    }
  }, [priceLists, selectedListId]);

  // جلب بيانات التحكم المركزي من API مع الفلترة حسب القائمة والفرع
  useEffect(() => {
    if (activeTab !== 'central') return;
    let cancelled = false;
    setCentralLoading(true);
    const params: { priceListId?: number; branchId?: number } = {};
    if (selectedListId != null && selectedListId !== undefined && !Number.isNaN(Number(selectedListId))) {
      params.priceListId = Number(selectedListId);
    }
    if (selectedBranchId != null && selectedBranchId !== undefined && !Number.isNaN(Number(selectedBranchId))) {
      params.branchId = Number(selectedBranchId);
    }
    pricingCentralApi
      .getDashboard(params)
      .then((data) => {
        if (cancelled) return;
        setCentralItems(data.map(mapDashboardItemToPriceListItem));
        setDirtyCentralRowKeys(new Set());
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('فشل جلب بيانات التحكم المركزي:', err);
          setCentralItems([]);
        }
      })
      .finally(() => {
        if (!cancelled) setCentralLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedListId, selectedBranchId]);

  // جلب الفروع
  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.warn('لا يوجد توكن - لن يتم جلب الفروع');
      return;
    }

    setBranchesLoading(true);
    branchesApi
      .getAll()
      .then((apiBranches) => {
        if (cancelled) return;
        const mappedBranches = apiBranches.map((b) => ({ 
          id: b.id, 
          branchId: b.branchId ?? b.id, 
          branchName: b.branchName 
        }));
        setBranches(mappedBranches);
        console.log('✅ تم جلب الفروع بنجاح:', mappedBranches.length, 'فرع');
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('❌ فشل جلب الفروع:', err);
          setBranchLinkFormError(err instanceof Error ? err.message : 'فشل جلب الفروع');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setBranchesLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // جلب ربط الفروع بقوائم الأسعار من Service
  useEffect(() => {
    let cancelled = false;
    setBranchesLoading(true);
    branchAssignmentsService
      .loadAll()
      .then((assignments) => {
        if (cancelled) return;
        setBranchLinks(assignments);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('فشل جلب ربط الفروع:', err);
          setBranchLinkFormError(err instanceof Error ? err.message : 'فشل جلب ربط الفروع');
        }
      })
      .finally(() => {
        if (!cancelled) setBranchesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [branchAssignmentsService]);

  /** تطبيق نسبة زيادة على جميع الأصناف في التحكم المركزي */
  const handleApplyPercentIncrease = useCallback(() => {
    if (percentValue === 0) return;
    setCentralItems((prev) => {
      const next = prev.map((row) => {
        const newPrice = row.currentPrice * (1 + Math.abs(percentValue) / 100);
        const profit = newPrice - row.cost;
        const margin = newPrice ? (profit / newPrice) * 100 : 0;
        return { ...row, newPrice, profit, profitMarginPercent: margin };
      });
      setDirtyCentralRowKeys(() => new Set(next.map((row) => getCentralRowKey(row))));
      return next;
    });
  }, [percentValue]);

  /** تطبيق نسبة نقص على جميع الأصناف في التحكم المركزي */
  const handleApplyPercentDecrease = useCallback(() => {
    if (percentValue === 0) return;
    setCentralItems((prev) => {
      const next = prev.map((row) => {
        const newPrice = Math.max(0, row.currentPrice * (1 - Math.abs(percentValue) / 100));
        const profit = newPrice - row.cost;
        const margin = newPrice ? (profit / newPrice) * 100 : 0;
        return { ...row, newPrice, profit, profitMarginPercent: margin };
      });
      setDirtyCentralRowKeys(() => new Set(next.map((row) => getCentralRowKey(row))));
      return next;
    });
  }, [percentValue]);

  const handleNewPriceChange = useCallback(
    (index: number, value: number, rowKey?: string) => {
      if (rowKey) setDirtyCentralRowKeys((keys) => new Set(keys).add(rowKey));
      setCentralItems((prev) => {
        const filtered = prev.filter((row) => !searchText || row.itemName.toLowerCase().includes(searchText.toLowerCase()));
        const row = filtered[index];
        if (!row) return prev;
        const itemId = row.itemId;
        const uomId = row.uomId;
        const profit = value - row.cost;
        const margin = value ? (profit / value) * 100 : 0;
        return prev.map((r) =>
          r.itemId === itemId && (uomId == null ? r.uomId == null : r.uomId === uomId)
            ? { ...r, newPrice: value, profit, profitMarginPercent: margin }
            : r
        );
      });
    },
    [searchText]
  );

  const handleStartDateChange = useCallback(
    (index: number, value: string, rowKey?: string) => {
      if (rowKey) setDirtyCentralRowKeys((keys) => new Set(keys).add(rowKey));
      setCentralItems((prev) => {
        const filtered = prev.filter((row) => !searchText || row.itemName.toLowerCase().includes(searchText.toLowerCase()));
        const row = filtered[index];
        if (!row) return prev;
        const itemId = row.itemId;
        const uomId = row.uomId;
        return prev.map((r) =>
          r.itemId === itemId && (uomId == null ? r.uomId == null : r.uomId === uomId) ? { ...r, startDate: value || '' } : r
        );
      });
    },
    [searchText]
  );

  const handleEndDateChange = useCallback(
    (index: number, value: string, rowKey?: string) => {
      if (rowKey) setDirtyCentralRowKeys((keys) => new Set(keys).add(rowKey));
      setCentralItems((prev) => {
        const filtered = prev.filter((row) => !searchText || row.itemName.toLowerCase().includes(searchText.toLowerCase()));
        const row = filtered[index];
        if (!row) return prev;
        const itemId = row.itemId;
        const uomId = row.uomId;
        return prev.map((r) =>
          r.itemId === itemId && (uomId == null ? r.uomId == null : r.uomId === uomId) ? { ...r, endDate: value || '' } : r
        );
      });
    },
    [searchText]
  );

  const handleSaveCentral = useCallback(async () => {
    const listId = selectedListId ?? 0;
    if (!listId || listId === 0) {
      toast.warning(isRTL ? 'يرجى اختيار قائمة أسعار' : 'Select a price list', isRTL ? 'اختر قائمة أسعار من القائمة أعلاه' : 'Please select a price list from the dropdown above');
      return;
    }

    // استخدام معرف المستخدم المصادق عليه عند تسجيل الدخول فقط
    const currentUser = authApi.getCurrentUser();
    const userId = currentUser?.id ? Number(currentUser.id) : 0;
    if (!userId) {
      toast.warning(isRTL ? 'يجب تسجيل الدخول' : 'Log in required', isRTL ? 'يجب تسجيل الدخول أولاً' : 'Please log in first');
      return;
    }

    // حفظ الصفوف المعدّلة فقط (صف صف) عبر POST /api/Pricing/update-price
    const toUpdate = centralItems.filter((row) => dirtyCentralRowKeys.has(getCentralRowKey(row)));
    if (toUpdate.length === 0) {
      toast.warning(isRTL ? 'لا توجد تغييرات' : 'No changes', isRTL ? 'عدّل السعر أو التاريخ في أي صف ثم اضغط حفظ.' : 'Edit price or date in a row first, then click Save.');
      return;
    }
    setSaving(true);
    try {
      for (const row of toUpdate) {
        const payload = {
          productId: row.itemId,
          priceListId: listId,
          uomId: row.uomId ?? 0,
          newPrice: row.newPrice,
          minPrice: row.minPrice ?? row.currentPrice,
          startDate: toISODateString(row.startDate),
          endDate: toISODateString(row.endDate),
        };
        await pricingCentralApi.updatePrice(userId, payload);
      }
      setCentralItems((prev) =>
        prev.map((r) =>
          toUpdate.some((u) => getCentralRowKey(u) === getCentralRowKey(r)) ? { ...r, currentPrice: r.newPrice } : r
        )
      );
      setDirtyCentralRowKeys((prev) => {
        const next = new Set(prev);
        toUpdate.forEach((row) => next.delete(getCentralRowKey(row)));
        return next;
      });
      toast.saveSuccess();
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error ? err.message : isRTL ? 'فشل حفظ التغييرات' : 'Failed to save changes';
      toast.saveError(msg);
    } finally {
      setSaving(false);
    }
  }, [selectedListId, centralItems, dirtyCentralRowKeys, isRTL]);

  const openAddPriceListForm = useCallback(() => {
    setEditingPriceList(null);
    setPriceListFormError(null);
    setIsPriceListFormOpen(true);
  }, []);

  const openEditPriceListForm = useCallback((list: PriceList) => {
    setEditingPriceList(list);
    setPriceListFormError(null);
    setIsPriceListFormOpen(true);
  }, []);

  const handlePriceListFormSubmit = useCallback(
    async (data: CreatePriceListData) => {
      setPriceListFormError(null);
      setPriceListFormSaving(true);
      try {
        // التحقق من البيانات
        const validation = pricingService.validateForm(data);
        if (!validation.isValid) {
          setPriceListFormError(validation.error || '');
          setPriceListFormSaving(false);
          return;
        }

        if (editingPriceList) {
          // تحديث قائمة موجودة
          const updated = await pricingService.update(editingPriceList.id, data);
          setPriceLists((prev) => prev.map((p) => (p.id === editingPriceList.id ? updated : p)));
          toast.updateSuccess(isRTL ? 'قائمة الأسعار' : 'Price list');
        } else {
          // إضافة قائمة جديدة
          const created = await pricingService.create(data);
          setPriceLists((prev) => [...prev, created]);
          toast.addSuccess(isRTL ? 'قائمة الأسعار' : 'Price list');
        }
        setIsPriceListFormOpen(false);
        setEditingPriceList(null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : (isRTL ? 'فشل حفظ قائمة الأسعار' : 'Failed to save price list');
        setPriceListFormError(msg);
        toast.saveError(msg);
      } finally {
        setPriceListFormSaving(false);
      }
    },
    [editingPriceList, pricingService, isRTL]
  );

  const closePriceListForm = useCallback(() => {
    if (!priceListFormSaving) {
      setIsPriceListFormOpen(false);
      setEditingPriceList(null);
      setPriceListFormError(null);
    }
  }, [priceListFormSaving]);

  const openAddBranchLinkForm = useCallback(() => {
    // التأكد من جلب الفروع إذا لم تكن موجودة
    if (branches.length === 0 && !branchesLoading) {
      const token = localStorage.getItem('auth_token');
      if (token) {
        setBranchesLoading(true);
        branchesApi
          .getAll()
          .then((apiBranches) => {
            setBranches(apiBranches.map((b) => ({ 
              id: b.id, 
              branchId: b.branchId ?? b.id, 
              branchName: b.branchName 
            })));
            console.log('✅ تم جلب الفروع عند فتح النموذج:', apiBranches.length, 'فرع');
          })
          .catch((err) => {
            console.error('❌ فشل جلب الفروع:', err);
            setBranchLinkFormError(err instanceof Error ? err.message : 'فشل جلب الفروع');
          })
          .finally(() => {
            setBranchesLoading(false);
          });
      }
    }
    setEditingBranchLink(null);
    setBranchLinkFormError(null);
    setIsBranchLinkFormOpen(true);
  }, [branches.length, branchesLoading]);

  const openEditBranchLinkForm = useCallback((row: BranchPriceList) => {
    setEditingBranchLink(row);
    setBranchLinkFormError(null);
    setIsBranchLinkFormOpen(true);
  }, []);

  const handleBranchLinkFormSubmit = useCallback(
    async (data: CreateBranchLinkData) => {
      setBranchLinkFormError(null);
      setBranchLinkFormSaving(true);
      try {
        // التحقق من البيانات
        const validation = branchAssignmentsService.validateForm(data);
        if (!validation.isValid) {
          setBranchLinkFormError(validation.error || '');
          setBranchLinkFormSaving(false);
          return;
        }

        if (editingBranchLink) {
          // تحديث ربط موجود
          const updated = await branchAssignmentsService.update(editingBranchLink.id, data);
          setBranchLinks((prev) => prev.map((r) => (r.id === editingBranchLink.id ? updated : r)));
          toast.updateSuccess(isRTL ? 'ربط الفرع' : 'Branch link');
        } else {
          // إضافة ربط جديد
          const created = await branchAssignmentsService.create(data);
          setBranchLinks((prev) => [...prev, created]);
          toast.addSuccess(isRTL ? 'ربط الفرع' : 'Branch link');
        }
        setIsBranchLinkFormOpen(false);
        setEditingBranchLink(null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : (isRTL ? 'فشل حفظ ربط الفرع' : 'Failed to save branch link');
        setBranchLinkFormError(msg);
        toast.saveError(msg);
      } finally {
        setBranchLinkFormSaving(false);
      }
    },
    [editingBranchLink, branchAssignmentsService, isRTL]
  );

  const closeBranchLinkForm = useCallback(() => {
    if (!branchLinkFormSaving) {
      setIsBranchLinkFormOpen(false);
      setEditingBranchLink(null);
      setBranchLinkFormError(null);
    }
  }, [branchLinkFormSaving]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!priceListToDelete) return;
    setDeleting(priceListToDelete.id);
    try {
      await pricingService.delete(priceListToDelete.id);
      setPriceLists((prev) => prev.filter((p) => p.id !== priceListToDelete.id));
      setPriceListToDelete(null);
      toast.deleteSuccess(isRTL ? 'قائمة الأسعار' : 'Price list');
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل حذف قائمة الأسعار' : 'Failed to delete price list');
      toast.deleteError(msg);
    } finally {
      setDeleting(null);
    }
  }, [priceListToDelete, pricingService, isRTL]);

  const handleBranchLinkDeleteConfirm = useCallback(async () => {
    if (!branchLinkToDelete) return;
    setDeletingBranchLink(branchLinkToDelete.id);
    try {
      await branchAssignmentsService.delete(branchLinkToDelete.id);
      setBranchLinks((prev) => prev.filter((r) => r.id !== branchLinkToDelete.id));
      setBranchLinkToDelete(null);
      toast.deleteSuccess(isRTL ? 'ربط الفرع' : 'Branch link');
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل حذف ربط الفرع' : 'Failed to delete branch link');
      toast.deleteError(msg);
    } finally {
      setDeletingBranchLink(null);
    }
  }, [branchLinkToDelete, branchAssignmentsService, isRTL]);

  const filteredCentralItems = centralItems.filter((row) => {
    if (searchText && !row.itemName.toLowerCase().includes(searchText.toLowerCase())) return false;
    return true;
  });

  /** تصدير بيانات التحكم المركزي إلى ملف Excel (CSV يفتح في Excel) */
  const handleExportExcel = useCallback(
    (items: PriceListItem[]) => {
      const isRTL = language === 'ar';
      const headers = isRTL
        ? ['الصنف', 'الوحدة', 'التكلفة', 'السعر الحالي', 'السعر الجديد', 'الربح', 'هامش الربح %', 'تاريخ البداية', 'تاريخ النهاية']
        : ['Item', 'Unit', 'Cost', 'Current Price', 'New Price', 'Profit', 'Margin %', 'Start Date', 'End Date'];
      const escape = (v: string | number) => {
        const s = String(v);
        if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
        return s;
      };
      const rows = items.map((row) =>
        [
          row.itemName,
          row.unit,
          row.cost.toFixed(2),
          row.currentPrice.toFixed(2),
          row.newPrice.toFixed(2),
          row.profit.toFixed(2),
          row.profitMarginPercent.toFixed(2),
          row.startDate?.slice(0, 10) ?? '',
          row.endDate?.slice(0, 10) ?? '',
        ].map(escape).join(',')
      );
      const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `central-control-pricing-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(isRTL ? 'تم التصدير' : 'Exported', isRTL ? 'تم تنزيل الملف بنجاح' : 'File downloaded successfully');
    },
    [language]
  );

  return (
    <div
      className={overlay}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div className={`${modalCard} ${managementMaxWidth} mx-auto`} dir={isRTL ? 'rtl' : 'ltr'} onClick={(e) => e.stopPropagation()}>
        <PricingHeader language={language} onClose={onClose} />

        <div className="border-b border-gray-200 dark:border-slate-700">
          <nav className={`flex gap-1 ${contentPadding} pb-0`} aria-label={isRTL ? 'تبويبات' : 'Tabs'}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium rounded-t-xl transition-colors ${
                  activeTab === tab.id
                    ? 'bg-rose-500 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`}
              >
                {isRTL ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </nav>
        </div>

        <div className={`flex-1 overflow-y-auto ${contentPadding} ${isRTL ? 'text-right' : 'text-left'}`}>
          <div className={`${managementMaxWidth} mx-auto`}>
            {activeTab === 'lists' && (
              <PriceListsTab
                language={language}
                lists={priceLists}
                loading={priceListsLoading}
                onAdd={openAddPriceListForm}
                onEdit={openEditPriceListForm}
                onDelete={(list) => {
                  setPriceListToDelete(list);
                }}
              />
            )}

            {activeTab === 'branches' && (
              <BranchLinkTab
                language={language}
                rows={branchLinks}
                loading={branchesLoading}
                onAdd={openAddBranchLinkForm}
                onEdit={openEditBranchLinkForm}
                onDelete={(row) => {
                  setBranchLinkToDelete(row);
                }}
              />
            )}

            {activeTab === 'central' && (
              <CentralControlTab
                language={language}
                priceLists={priceLists}
                selectedListId={selectedListId}
                onSelectedListChange={setSelectedListId}
                branches={branches}
                selectedBranchId={selectedBranchId}
                onSelectedBranchChange={setSelectedBranchId}
                searchText={searchText}
                onSearchChange={setSearchText}
                percentValue={percentValue}
                onPercentValueChange={setPercentValue}
                onApplyPercentIncrease={handleApplyPercentIncrease}
                onApplyPercentDecrease={handleApplyPercentDecrease}
                onExportExcel={() => handleExportExcel(filteredCentralItems)}
                items={filteredCentralItems}
                onNewPriceChange={handleNewPriceChange}
                onStartDateChange={handleStartDateChange}
                onEndDateChange={handleEndDateChange}
                onSave={handleSaveCentral}
                saving={saving}
                loading={centralLoading}
              />
            )}

            {activeTab === 'log' && <PriceLogTab language={language} entries={logEntries} loading={false} />}
          </div>
        </div>
      </div>

      <PriceListForm
        isOpen={isPriceListFormOpen}
        editingList={editingPriceList}
        language={language}
        saving={priceListFormSaving}
        error={priceListFormError}
        onClose={closePriceListForm}
        onSubmit={handlePriceListFormSubmit}
      />

      <BranchLinkForm
        isOpen={isBranchLinkFormOpen}
        editingLink={editingBranchLink}
        branches={branches}
        priceLists={priceLists}
        language={language}
        saving={branchLinkFormSaving}
        error={branchLinkFormError}
        onClose={closeBranchLinkForm}
        onSubmit={handleBranchLinkFormSubmit}
      />

      {priceListToDelete && (
        <ConfirmDialog
          isOpen={!!priceListToDelete}
          onClose={() => setPriceListToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف قائمة الأسعار "${priceListToDelete.nameAr}"؟`
              : `Are you sure you want to delete the price list "${priceListToDelete.nameAr}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === priceListToDelete.id}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
        />
      )}

      {branchLinkToDelete && (
        <ConfirmDialog
          isOpen={!!branchLinkToDelete}
          onClose={() => setBranchLinkToDelete(null)}
          onConfirm={handleBranchLinkDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف ربط الفرع "${branchLinkToDelete.branchName}" مع القائمة "${branchLinkToDelete.priceListName}"؟`
              : `Are you sure you want to delete the branch link "${branchLinkToDelete.branchName}" with price list "${branchLinkToDelete.priceListName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deletingBranchLink === branchLinkToDelete.id}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
        />
      )}
    </div>
  );
}
