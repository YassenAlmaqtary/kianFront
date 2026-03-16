import React from 'react';
import { ClipboardList } from 'lucide-react';
import type { InventoryCountDocument, InventoryCountStatus } from '../../types/inventoryCount';

interface InventoryCountDocumentsTableProps {
  language: 'ar' | 'en';
  documents: InventoryCountDocument[];
  loading: boolean;
  selectedId: number | null;
  onSelect: (id: number) => void;
}

function getStatusLabel(status: InventoryCountStatus, isRTL: boolean): string {
  if (isRTL) {
    switch (status) {
      case 'draft':
        return 'مسودة';
      case 'approved':
        return 'معتمد';
      case 'cancelled':
        return 'ملغي';
      default:
        return status;
    }
  }
  switch (status) {
    case 'draft':
      return 'Draft';
    case 'approved':
      return 'Approved';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}

function getRowClass(status: InventoryCountStatus): string {
  switch (status) {
    case 'approved':
      return 'bg-emerald-50/80 dark:bg-emerald-900/20';
    case 'cancelled':
      return 'bg-slate-100 dark:bg-slate-800/80';
    case 'draft':
    default:
      return 'bg-amber-50/80 dark:bg-amber-900/20';
  }
}

export function InventoryCountDocumentsTable({
  language,
  documents,
  loading,
  selectedId,
  onSelect,
}: InventoryCountDocumentsTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
        {isRTL ? 'جاري تحميل مستندات الجرد...' : 'Loading inventory count documents...'}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="py-10 text-center text-slate-500 dark:text-slate-400">
        <ClipboardList className="w-10 h-10 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
        <p className="text-sm">
          {isRTL ? 'لا توجد مستندات جرد مطابقة لخيارات العرض.' : 'No inventory count documents for the selected filters.'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
      <table className="w-full text-xs md:text-sm">
        <thead>
          <tr className="bg-slate-100 dark:bg-slate-700/80">
            <th className="px-3 py-1.5 md:py-2 text-right font-semibold text-slate-700 dark:text-slate-200">
              {isRTL ? 'رقم الجرد' : 'Count No.'}
            </th>
            <th className="px-3 py-1.5 md:py-2 text-right font-semibold text-slate-700 dark:text-slate-200">
              {isRTL ? 'المستودع' : 'Store'}
            </th>
            <th className="px-3 py-1.5 md:py-2 text-right font-semibold text-slate-700 dark:text-slate-200">
              {isRTL ? 'نوع الجرد' : 'Type'}
            </th>
            <th className="px-3 py-1.5 md:py-2 text-right font-semibold text-slate-700 dark:text-slate-200">
              {isRTL ? 'تاريخ الجرد' : 'Count date'}
            </th>
            <th className="px-3 py-1.5 md:py-2 text-right font-semibold text-slate-700 dark:text-slate-200">
              {isRTL ? 'المسؤول' : 'Responsible'}
            </th>
            <th className="px-3 py-1.5 md:py-2 text-right font-semibold text-slate-700 dark:text-slate-200">
              {isRTL ? 'منشئ المستند' : 'Created by'}
            </th>
            <th className="px-3 py-1.5 md:py-2 text-right font-semibold text-slate-700 dark:text-slate-200">
              {isRTL ? 'الحالة' : 'Status'}
            </th>
            <th className="px-3 py-1.5 md:py-2 text-right font-semibold text-slate-700 dark:text-slate-200">
              {isRTL ? 'ملاحظات' : 'Notes'}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
          {documents.map((doc) => {
            const baseRow = getRowClass(doc.status);
            const isSelected = selectedId === doc.id;
            const selectedRing = isSelected
              ? 'ring-1 ring-rose-400 dark:ring-rose-500 shadow-sm'
              : 'hover:bg-slate-50 dark:hover:bg-slate-800/50';
            return (
              <tr
                key={doc.id}
                onClick={() => onSelect(doc.id)}
                className={`${baseRow} ${selectedRing} cursor-pointer transition-colors text-[11px] md:text-[13px]`}
              >
                <td className="px-3 py-1.5 md:py-2 font-mono text-slate-800 dark:text-slate-50 whitespace-nowrap">
                  {doc.countNumber}
                </td>
                <td className="px-3 py-1.5 md:py-2 text-slate-800 dark:text-slate-50 whitespace-nowrap">
                  {doc.storeName}
                </td>
                <td className="px-3 py-1.5 md:py-2 text-slate-700 dark:text-slate-100 whitespace-nowrap">{doc.countType}</td>
                <td className="px-3 py-1.5 md:py-2 text-slate-700 dark:text-slate-100 whitespace-nowrap">{doc.countDate}</td>
                <td className="px-3 py-1.5 md:py-2 text-slate-700 dark:text-slate-100 whitespace-nowrap">{doc.responsibleName}</td>
                <td className="px-3 py-1.5 md:py-2 text-slate-700 dark:text-slate-100 whitespace-nowrap">{doc.createdByName}</td>
                <td className="px-3 py-1.5 md:py-2 text-slate-700 dark:text-slate-100 whitespace-nowrap">
                  {getStatusLabel(doc.status, isRTL)}
                </td>
                <td className="px-3 py-1.5 md:py-2 text-slate-600 dark:text-slate-200 truncate max-w-xs">
                  {doc.notes ?? ''}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

