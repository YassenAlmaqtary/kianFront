import React, { useState, useMemo, useCallback } from 'react';
import {
  PackageCheck,
  Search,
  Calendar,
  User as UserIcon,
  FileText,
  Eye,
  List,
  ChevronLeft,
  ChevronRight,
  ChevronFirst,
  ChevronLast,
  Printer,
  Loader2,
  ClipboardList,
} from 'lucide-react';
import type { ReceivingTransferHeader, ReceivingTransferLine } from '../../types/inventoryTransfer';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard, form, button } from '../ui/theme';
import { ManagementHeader } from '../ui';

/** تحويلات تجريبية للبحث والتنقل (ستُستبدل بجلب من API) */
const STATIC_TRANSFERS: ReceivingTransferHeader[] = [
  {
    id: 1,
    transferNumber: '1',
    transferDate: '2026-02-25',
    fromStoreNameAr: 'مخزن رئيسي - الرياض',
    fromStoreNameEn: 'Main Warehouse - Riyadh',
    toStoreNameAr: 'مخزن فرع 1',
    toStoreNameEn: 'Branch 1 Warehouse',
    requestedBy: 'مستخدم كيان',
    status: 'pending',
  },
  {
    id: 2,
    transferNumber: '2',
    transferDate: '2026-02-24',
    fromStoreNameAr: 'مخزن فرع 1',
    fromStoreNameEn: 'Branch 1 Warehouse',
    toStoreNameAr: 'مخزن فرع 2',
    toStoreNameEn: 'Branch 2 Warehouse',
    status: 'received',
  },
];

/** تفاصيل تجريبية لتحويل واحد (ستُستبدل بجلب من API حسب رقم التحويل) */
const STATIC_LINES: ReceivingTransferLine[] = [
  { id: 1, itemNumber: '1001', itemName: 'فوار سولبادين', unit: 'علبة', quantityOrdered: 20, quantityReceived: 0, unitPrice: 15.5 },
  { id: 2, itemNumber: '2001', itemName: 'حليب الربيع', unit: 'كرتون', quantityOrdered: 10, quantityReceived: 0, unitPrice: 22 },
  { id: 3, itemNumber: '3001', itemName: 'شاحن جوال', unit: 'قطعة', quantityOrdered: 5, quantityReceived: 0, unitPrice: 45 },
];

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

function timeNow(): string {
  return new Date().toLocaleTimeString('ar-SA', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

interface InventoryTransferReceivingManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function InventoryTransferReceivingManagement({
  language,
  isDarkMode,
  onClose,
}: InventoryTransferReceivingManagementProps) {
  const isRTL = language === 'ar';

  // رأس التحويل والبحث
  const [transferNumberInput, setTransferNumberInput] = useState<string>('1');
  const [transferDateFilter, setTransferDateFilter] = useState<string>(todayIso());
  const [actualReceiptDate, setActualReceiptDate] = useState<string>(todayIso());
  const [userNameDisplay] = useState<string>(isRTL ? 'مستخدم كيان' : 'Kian User');
  const [showUnreceivedOnly, setShowUnreceivedOnly] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(timeNow);

  // التحويل المحدد وتفاصيله
  const [selectedTransferId, setSelectedTransferId] = useState<number | null>(1);
  const [lines, setLines] = useState<ReceivingTransferLine[]>([]);
  const [notes, setNotes] = useState<string>('');

  const selectedTransfer = useMemo(
    () => STATIC_TRANSFERS.find((t) => t.id === selectedTransferId) ?? null,
    [selectedTransferId],
  );

  const filteredTransfers = useMemo(() => {
    let list = [...STATIC_TRANSFERS];
    if (showUnreceivedOnly) list = list.filter((t) => t.status !== 'received');
    return list;
  }, [showUnreceivedOnly]);

  const currentIndex = useMemo(
    () => filteredTransfers.findIndex((t) => t.id === selectedTransferId),
    [filteredTransfers, selectedTransferId],
  );
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex >= 0 && currentIndex < filteredTransfers.length - 1;

  const count = lines.length;
  const totalValue = useMemo(
    () => lines.reduce((sum, l) => sum + (l.quantityReceived ?? 0) * (l.unitPrice ?? 0), 0),
    [lines],
  );
  const receivedCount = useMemo(
    () => STATIC_TRANSFERS.filter((t) => t.status === 'received').length,
    [],
  );
  const unreceivedCount = useMemo(
    () => STATIC_TRANSFERS.filter((t) => t.status !== 'received').length,
    [],
  );

  const handleSearch = useCallback(() => {
    setLoading(true);
    const num = transferNumberInput.trim();
    const found = STATIC_TRANSFERS.find((t) => t.transferNumber === num);
    setTimeout(() => {
      if (found) {
        setSelectedTransferId(found.id);
        setLines(STATIC_LINES.map((l) => ({ ...l, quantityReceived: 0 })));
      } else {
        setSelectedTransferId(null);
        setLines([]);
      }
      setLoading(false);
    }, 300);
  }, [transferNumberInput]);

  const handleUnreceivedClick = useCallback(() => {
    setShowUnreceivedOnly((v) => !v);
    if (filteredTransfers.length > 0 && !selectedTransferId) {
      setSelectedTransferId(filteredTransfers[0].id);
      setLines(STATIC_LINES.map((l) => ({ ...l, quantityReceived: 0 })));
    }
  }, [filteredTransfers, selectedTransferId]);

  const goFirst = () => {
    if (filteredTransfers.length === 0) return;
    setSelectedTransferId(filteredTransfers[0].id);
    setLines(STATIC_LINES.map((l) => ({ ...l, quantityReceived: 0 })));
  };
  const goPrev = () => {
    if (!canGoPrev) return;
    const prev = filteredTransfers[currentIndex - 1];
    setSelectedTransferId(prev.id);
    setLines(STATIC_LINES.map((l) => ({ ...l, quantityReceived: 0 })));
  };
  const goNext = () => {
    if (!canGoNext) return;
    const next = filteredTransfers[currentIndex + 1];
    setSelectedTransferId(next.id);
    setLines(STATIC_LINES.map((l) => ({ ...l, quantityReceived: 0 })));
  };
  const goLast = () => {
    if (filteredTransfers.length === 0) return;
    setSelectedTransferId(filteredTransfers[filteredTransfers.length - 1].id);
    setLines(STATIC_LINES.map((l) => ({ ...l, quantityReceived: 0 })));
  };

  const handleReceiveAndPrint = () => {
    const msg = isRTL
      ? 'سيتم تنفيذ استلام التحويل وطباعة الوثيقة عند ربط الشاشة مع الـ API.'
      : 'Receive and print will be executed when API is connected.';
    alert(msg);
  };

  React.useEffect(() => {
    const t = setInterval(() => setCurrentTime(timeNow()), 1000);
    return () => clearInterval(t);
  }, []);

  React.useEffect(() => {
    if (selectedTransferId != null) {
      setLines(STATIC_LINES.map((l) => ({ ...l, quantityReceived: l.quantityReceived ?? 0 })));
    } else {
      setLines([]);
    }
  }, [selectedTransferId]);

  return (
    <div
      className={`${overlay} ${isDarkMode ? 'dark' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className={`${modalCard} ${managementMaxWidth} mx-auto`} onClick={(e) => e.stopPropagation()}>
        <ManagementHeader
          title={isRTL ? 'استلام التحويلات المخزنية' : 'Receiving Inventory Transfers'}
          subtitle={
            isRTL
              ? 'استلام أوامر التحويل في المخزن المستلم وطباعة الوثائق'
              : 'Receive transfer orders at destination warehouse and print documents'
          }
          icon={<PackageCheck className="w-8 h-8" />}
          isRTL={isRTL}
          onClose={onClose}
          section="inventory"
        />

        <div className={`flex-1 overflow-y-auto ${contentPadding} custom-scrollbar`}>
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            {/* بطاقة البحث والفلتر */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6">
              <div className={`flex flex-wrap items-end gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div className="w-32">
                  <label className={form.label(isRTL)}>{isRTL ? 'رقم التحويل' : 'Transfer No.'}</label>
                  <input
                    type="text"
                    value={transferNumberInput}
                    onChange={(e) => setTransferNumberInput(e.target.value)}
                    className={form.input}
                    placeholder="1"
                  />
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'إسم المستخدم' : 'User'}</label>
                  <div className="flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-300">
                    <UserIcon className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium">{userNameDisplay}</span>
                  </div>
                </div>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'تاريخ التحويل' : 'Transfer Date'}</label>
                  <input
                    type="date"
                    value={transferDateFilter}
                    onChange={(e) => setTransferDateFilter(e.target.value)}
                    className={form.input}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={loading}
                  className={`${button.primary} gap-2 min-w-[100px]`}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                  {isRTL ? 'بحث' : 'Search'}
                </button>
                <div>
                  <label className={form.label(isRTL)}>{isRTL ? 'تاريخ الاستلام الفعلي' : 'Actual Receipt Date'}</label>
                  <input
                    type="date"
                    value={actualReceiptDate}
                    onChange={(e) => setActualReceiptDate(e.target.value)}
                    className={form.input}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleUnreceivedClick}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium border-2 transition-all ${
                    showUnreceivedOnly
                      ? 'bg-rose-500 text-white border-rose-500'
                      : 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-slate-300 hover:border-rose-400'
                  }`}
                >
                  <List className="w-5 h-5" />
                  <Eye className="w-5 h-5" />
                  {isRTL ? 'تحويلات لم يتم استلامها' : 'Unreceived transfers'}
                </button>
                <div className={`flex items-center gap-2 ${isRTL ? 'mr-auto' : 'ml-auto'}`}>
                  <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-sm font-mono">
                    {currentTime}
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-sm font-medium">
                    {new Date().toLocaleDateString(isRTL ? 'ar-SA' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, ':')}
                  </div>
                </div>
              </div>
            </div>

            {/* منطقة عرض تفاصيل التحويل */}
            <div className={tableCard}>
              <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                <h3 className="text-base font-semibold text-gray-800 dark:text-slate-200">
                  {isRTL ? 'تفاصيل التحويل' : 'Transfer details'}
                  {selectedTransfer && (
                    <span className="text-sm font-normal text-gray-500 dark:text-slate-400">
                      {' '}
                      — {isRTL ? selectedTransfer.fromStoreNameAr : selectedTransfer.fromStoreNameEn} → {isRTL ? selectedTransfer.toStoreNameAr : selectedTransfer.toStoreNameEn}
                    </span>
                  )}
                </h3>
              </div>
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
                  <span className={isRTL ? 'mr-3' : 'ml-3'}>{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
                </div>
              ) : lines.length === 0 ? (
                <div className="py-16 text-center text-gray-500 dark:text-slate-400">
                  <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                  <p>{isRTL ? 'اختر تحويلاً من خلال رقم التحويل أو زر "تحويلات لم يتم استلامها"' : 'Select a transfer by number or "Unreceived transfers" button'}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
                        <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">#</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'رقم الصنف' : 'Item No.'}</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'اسم الصنف' : 'Item Name'}</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الوحدة' : 'Unit'}</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الكمية المطلوبة' : 'Qty Ordered'}</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'الكمية المستلمة' : 'Qty Received'}</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">{isRTL ? 'السعر' : 'Price'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                      {lines.map((line, idx) => (
                        <tr key={line.id} className="hover:bg-rose-50/50 dark:hover:bg-slate-800/50">
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{idx + 1}</td>
                          <td className="px-4 py-3 font-mono text-gray-700 dark:text-gray-300">{line.itemNumber}</td>
                          <td className="px-4 py-3 text-gray-900 dark:text-white">{line.itemName}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{line.unit}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{line.quantityOrdered}</td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min={0}
                              max={line.quantityOrdered}
                              value={line.quantityReceived}
                              onChange={(e) => {
                                const v = Math.min(line.quantityOrdered, Math.max(0, Number(e.target.value) || 0));
                                setLines((prev) => prev.map((l) => (l.id === line.id ? { ...l, quantityReceived: v } : l)));
                              }}
                              className={`${form.input} w-20 text-center`}
                            />
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{line.unitPrice ?? '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* تذييل: الملخص والتنقل والإجراء الرئيسي */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-6">
              <div className={`flex flex-col lg:flex-row gap-6 ${isRTL ? 'lg:flex-row-reverse' : ''}`}>
                <div className={`flex flex-wrap items-center gap-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'العدد' : 'Count'}</label>
                    <input type="text" readOnly value={count} className={`${form.input} w-24 bg-gray-50 dark:bg-slate-700`} />
                  </div>
                  <div>
                    <label className={form.label(isRTL)}>{isRTL ? 'إجمالي القيمة' : 'Total Value'}</label>
                    <input type="text" readOnly value={totalValue.toFixed(2)} className={`${form.input} w-32 bg-gray-50 dark:bg-slate-700`} />
                  </div>
                  <div className="flex items-end gap-1">
                    <button type="button" onClick={goFirst} disabled={!canGoPrev} className="p-2 rounded-lg border border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-50">
                      <ChevronFirst className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={goPrev} disabled={!canGoPrev} className="p-2 rounded-lg border border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-50">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={goNext} disabled={!canGoNext} className="p-2 rounded-lg border border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-50">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={goLast} disabled={!canGoNext} className="p-2 rounded-lg border border-gray-300 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-50">
                      <ChevronLast className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className={`flex flex-wrap items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-slate-400">{isRTL ? 'التحويلات المستلمة' : 'Received'}</span>
                    <span className="px-3 py-1 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 font-bold">{receivedCount}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-slate-400">{isRTL ? 'تحويلات غير مستلمة' : 'Unreceived'}</span>
                    <span className="px-3 py-1 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 font-bold">{unreceivedCount}</span>
                  </div>
                </div>

                <div className={`flex-1 min-w-0 flex flex-col gap-2 ${isRTL ? 'text-right' : ''}`}>
                  <label className={form.label(isRTL)}>{isRTL ? 'ملاحظة' : 'Note'}</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className={`${form.input} min-h-[60px] resize-y`}
                    placeholder={isRTL ? 'ملاحظات الاستلام...' : 'Receipt notes...'}
                  />
                </div>

                <div className="flex items-end">
                  <button type="button" onClick={handleReceiveAndPrint} className={`${button.primary} gap-2 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 min-w-[200px]`}>
                    <Printer className="w-5 h-5" />
                    {isRTL ? 'استلام وطباعة التحويل' : 'Receive and print transfer'}
                  </button>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-500 dark:text-slate-400 text-center">
              {isRTL ? 'الشاشة جاهزة لربطها مع واجهات API لاحقاً (بحث تحويلات، تحميل التفاصيل، تنفيذ الاستلام والطباعة).' : 'Screen ready for API integration (search transfers, load details, receive and print).'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
