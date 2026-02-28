import React, { useState, useMemo } from 'react';
import {
  ArrowRightLeft,
  Warehouse,
  Calendar,
  User as UserIcon,
  FileText,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Printer,
  ClipboardList,
} from 'lucide-react';
import type { InventoryTransferLine, InventoryStoreLookup } from '../../types/inventoryTransfer';
import { overlay, modalCard, managementMaxWidth, contentPadding, tableCard, form, button } from '../ui/theme';
import { ManagementHeader } from '../ui';

/** مخازن تجريبية (سيتم استبدالها ببيانات من API لاحقاً) */
const STATIC_STORES: InventoryStoreLookup[] = [
  { id: 1, nameAr: 'مخزن رئيسي - الرياض', nameEn: 'Main Warehouse - Riyadh' },
  { id: 2, nameAr: 'مخزن فرع 1', nameEn: 'Branch 1 Warehouse' },
  { id: 3, nameAr: 'مخزن فرع 2', nameEn: 'Branch 2 Warehouse' },
];

/** أصناف تجريبية للبحث السريع داخل تفاصيل التحويل */
const STATIC_ITEMS: { id: number; itemNumber: string; nameAr: string; nameEn: string; defaultUnit: string }[] = [
  { id: 1, itemNumber: '1001', nameAr: 'فوار سولبادين', nameEn: 'Solpadeine Effervescent', defaultUnit: 'علبة' },
  { id: 2, itemNumber: '2001', nameAr: 'حليب الربيع', nameEn: 'Al Rabie Milk', defaultUnit: 'كرتون' },
  { id: 3, itemNumber: '3001', nameAr: 'شاحن جوال', nameEn: 'Phone Charger', defaultUnit: 'قطعة' },
];

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

interface InventoryTransferManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function InventoryTransferManagement({
  language,
  isDarkMode,
  onClose,
}: InventoryTransferManagementProps) {
  const isRTL = language === 'ar';

  // بيانات رأس التحويل
  const [transferNumber] = useState<string>('مسودة مؤقتة');
  const [transferDate, setTransferDate] = useState<string>(todayIso());
  const [fromStoreId, setFromStoreId] = useState<number | null>(1);
  const [toStoreId, setToStoreId] = useState<number | null>(2);
  const [requestedBy, setRequestedBy] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // تفاصيل الأصناف
  const [lines, setLines] = useState<InventoryTransferLine[]>([]);
  const [nextLineId, setNextLineId] = useState<number>(1);

  // نموذج إضافة سطر جديد
  const [selectedItemId, setSelectedItemId] = useState<number | ''>('');
  const [lineQuantity, setLineQuantity] = useState<string>('');
  const [lineUnit, setLineUnit] = useState<string>('');

  const fromStore = useMemo(
    () => STATIC_STORES.find((s) => s.id === fromStoreId) || null,
    [fromStoreId],
  );
  const toStore = useMemo(
    () => STATIC_STORES.find((s) => s.id === toStoreId) || null,
    [toStoreId],
  );

  const canAddLine = useMemo(() => {
    return Boolean(selectedItemId && Number(lineQuantity) > 0);
  }, [selectedItemId, lineQuantity]);

  const handleAddLine = () => {
    if (!canAddLine || !selectedItemId) return;
    const item = STATIC_ITEMS.find((i) => i.id === selectedItemId);
    if (!item) return;

    const newLine: InventoryTransferLine = {
      id: nextLineId,
      itemNumber: item.itemNumber,
      itemName: isRTL ? item.nameAr : item.nameEn,
      unit: lineUnit || item.defaultUnit,
      quantity: Number(lineQuantity),
    };

    setLines((prev) => [...prev, newLine]);
    setNextLineId((id) => id + 1);
    setSelectedItemId('');
    setLineQuantity('');
    setLineUnit('');
  };

  const handleDeleteLine = (id: number) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const handleSaveDraft = () => {
    const message = isRTL
      ? 'سيتم حفظ التحويل كمشروع مسودة عند ربط الشاشة مع الـ API.'
      : 'Transfer will be saved as draft once API is connected.';
    alert(message);
  };

  const handleApprove = () => {
    const message = isRTL
      ? 'سيتم اعتماد التحويل وترحيله للمخزون عند ربط الـ API.'
      : 'Transfer will be posted to inventory once API is connected.';
    alert(message);
  };

  const handlePrint = () => {
    const message = isRTL
      ? 'سيتم تفعيل الطباعة عند ربط الشاشة بالتقارير لاحقاً.'
      : 'Printing will be enabled once reports are connected.';
    alert(message);
  };

  const totalQuantity = useMemo(
    () => lines.reduce((sum, l) => sum + (Number.isFinite(l.quantity) ? l.quantity : 0), 0),
    [lines],
  );

  const storesOptions = STATIC_STORES.map((s) => ({
    value: s.id,
    label: isRTL ? s.nameAr : s.nameEn,
  }));

  return (
    <div
      className={`${overlay} ${isDarkMode ? 'dark' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className={`${modalCard} ${managementMaxWidth} mx-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <ManagementHeader
          title={isRTL ? 'التحويل المخزني' : 'Inventory Transfer'}
          subtitle={
            isRTL
              ? 'إنشاء وتحريك الأصناف بين المخازن بتجربة استخدام حديثة'
              : 'Create and move items between warehouses with a modern UX'
          }
          icon={<ArrowRightLeft className="w-8 h-8" />}
          isRTL={isRTL}
          onClose={onClose}
          section="inventory"
        />

        <div className={`flex-1 overflow-y-auto ${contentPadding} custom-scrollbar`}>
          <div className={`${managementMaxWidth} mx-auto space-y-6`}>
            {/* بطاقة بيانات رأس التحويل */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6 md:p-8">
              <div className={`flex items-center gap-3 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-400">
                  <Warehouse className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-bold text-gray-800 dark:text-slate-200">
                    {isRTL ? 'بيانات التحويل' : 'Transfer Details'}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {isRTL
                      ? 'حدد المخزن المصدر والمخزن المستلم ومعلومات التحويل الأساسية.'
                      : 'Choose source and destination warehouses and basic transfer info.'}
                  </p>
                </div>
              </div>

              <div className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 ${isRTL ? 'md:text-right' : ''}`}>
                <div>
                  <label className={form.label(isRTL)}>
                    {isRTL ? 'رقم التحويل' : 'Transfer No.'}
                  </label>
                  <input
                    type="text"
                    value={transferNumber}
                    disabled
                    className={`${form.input} bg-gray-100 dark:bg-slate-700 cursor-not-allowed`}
                  />
                </div>

                <div>
                  <label className={form.label(isRTL)}>
                    {isRTL ? 'تاريخ التحويل' : 'Transfer Date'}
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={transferDate}
                      onChange={(e) => setTransferDate(e.target.value)}
                      className={form.input}
                    />
                    <Calendar
                      className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-4' : 'right-4'}`}
                    />
                  </div>
                </div>

                <div>
                  <label className={form.label(isRTL)}>
                    {isRTL ? 'إسم المستخدم' : 'User'}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={requestedBy}
                      onChange={(e) => setRequestedBy(e.target.value)}
                      placeholder={isRTL ? 'مثال: مستخدم كيان' : 'e.g. Kayan user'}
                      className={form.input}
                    />
                    <UserIcon
                      className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-4' : 'right-4'}`}
                    />
                  </div>
                </div>

                <div>
                  <label className={form.label(isRTL)}>
                    {isRTL ? 'من مخزن' : 'From Store'}
                  </label>
                  <select
                    className={form.select}
                    value={fromStoreId ?? ''}
                    onChange={(e) => setFromStoreId(e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">{isRTL ? '- اختر المخزن -' : '- Select store -'}</option>
                    {storesOptions.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={form.label(isRTL)}>
                    {isRTL ? 'إلى مخزن' : 'To Store'}
                  </label>
                  <select
                    className={form.select}
                    value={toStoreId ?? ''}
                    onChange={(e) => setToStoreId(e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">{isRTL ? '- اختر المخزن -' : '- Select store -'}</option>
                    {storesOptions.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 xl:col-span-3">
                  <label className={form.label(isRTL)}>
                    {isRTL ? 'ملاحظات' : 'Notes'}
                  </label>
                  <div className="relative">
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      className={`${form.input} min-h-[80px] resize-y`}
                      placeholder={
                        isRTL
                          ? 'أي ملاحظات إضافية عن سبب التحويل أو طبيعة الأصناف...'
                          : 'Any additional notes about this transfer...'
                      }
                    />
                    <FileText
                      className={`w-4 h-4 text-slate-400 absolute top-3 ${isRTL ? 'left-4' : 'right-4'}`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* بطاقة تفاصيل الأصناف */}
            <div className={tableCard}>
              <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-slate-700 flex flex-col gap-4">
                <div className={`flex items-center justify-between gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-xl text-rose-600 dark:text-rose-300">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                        {isRTL ? 'تفاصيل الأصناف في التحويل' : 'Items included in this transfer'}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {isRTL
                          ? 'أضف الأصناف والكميات التي سيتم تحويلها بين المخازن.'
                          : 'Add items and quantities to be transferred between warehouses.'}
                      </p>
                    </div>
                  </div>

                  <div className={`flex items-center gap-2 text-xs sm:text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200 font-semibold">
                      {isRTL ? 'إجمالي الكمية:' : 'Total Qty:'}{' '}
                      <span className="font-black">{totalQuantity}</span>
                    </span>
                  </div>
                </div>

                {/* نموذج إضافة سطر جديد */}
                <div className={`grid grid-cols-1 md:grid-cols-5 gap-3 ${isRTL ? 'md:text-right' : ''}`}>
                  <div className="md:col-span-2">
                    <label className={form.label(isRTL)}>
                      {isRTL ? 'اختر الصنف' : 'Select Item'}
                    </label>
                    <select
                      className={form.select}
                      value={selectedItemId}
                      onChange={(e) =>
                        setSelectedItemId(e.target.value ? Number(e.target.value) : '')
                      }
                    >
                      <option value="">{isRTL ? '- اختر الصنف -' : '- Select item -'}</option>
                      {STATIC_ITEMS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.itemNumber} - {isRTL ? item.nameAr : item.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={form.label(isRTL)}>
                      {isRTL ? 'الوحدة' : 'Unit'}
                    </label>
                    <input
                      type="text"
                      value={lineUnit}
                      onChange={(e) => setLineUnit(e.target.value)}
                      placeholder={isRTL ? 'مثال: علبة' : 'e.g. box'}
                      className={form.input}
                    />
                  </div>

                  <div>
                    <label className={form.label(isRTL)}>
                      {isRTL ? 'الكمية' : 'Quantity'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={lineQuantity}
                      onChange={(e) => setLineQuantity(e.target.value)}
                      className={form.input}
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleAddLine}
                      disabled={!canAddLine}
                      className={`${button.primary} w-full justify-center`}
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-sm font-semibold">
                        {isRTL ? 'إضافة للصنف' : 'Add Item'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* جدول التفاصيل */}
              <div className="p-4 sm:p-6">
                {lines.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                    <ClipboardList className="w-10 h-10 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p className="text-sm">
                      {isRTL
                        ? 'لم يتم إضافة أي أصناف بعد. استخدم النموذج أعلاه لإضافة أول صنف.'
                        : 'No items added yet. Use the form above to add the first item.'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-600">
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            #
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'رقم الصنف' : 'Item No.'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'اسم الصنف' : 'Item Name'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'الوحدة' : 'Unit'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'الكمية' : 'Quantity'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'من مخزن' : 'From'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'إلى مخزن' : 'To'}
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">
                            {isRTL ? 'إجراء' : 'Action'}
                          </th>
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
                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                              {line.quantity}
                            </td>
                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                              {fromStore ? (isRTL ? fromStore.nameAr : fromStore.nameEn) : '-'}
                            </td>
                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                              {toStore ? (isRTL ? toStore.nameAr : toStore.nameEn) : '-'}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => handleDeleteLine(line.id)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 px-3 py-1.5 rounded-lg"
                              >
                                <Trash2 className="w-3 h-3" />
                                {isRTL ? 'حذف' : 'Delete'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* شريط الأزرار السفلي */}
            <div
              className={`flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-sm ${isRTL ? 'md:flex-row-reverse' : ''
                }`}
            >
              <div className={`flex flex-wrap items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className={button.secondary}
                >
                  <Save className="w-4 h-4" />
                  <span>{isRTL ? 'حفظ كمشروع' : 'Save as Draft'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  className={button.primary}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isRTL ? 'اعتماد التحويل' : 'Approve Transfer'}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className={button.secondary}
                >
                  <Printer className="w-4 h-4" />
                  <span>{isRTL ? 'طباعة التحويل' : 'Print Transfer'}</span>
                </button>
              </div>

              <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {isRTL
                    ? 'هذه الشاشة تجريبية حالياً، وسيتم ربطها بقاعدة البيانات وواجهات API قريباً.'
                    : 'This screen is currently demo-only and will be connected to APIs soon.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

