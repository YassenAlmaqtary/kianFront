import React from 'react';
import { ChevronDown } from 'lucide-react';
import { form } from '../ui/theme';

interface InventoryMatchToolbarProps {
  language: 'ar' | 'en';
  operationNumber: number;
  onOperationNumberChange: (v: number) => void;
  operationOptions: { id: number; label: string }[];
}

export function InventoryMatchToolbar({
  language,
  operationNumber,
  onOperationNumberChange,
  operationOptions,
}: InventoryMatchToolbarProps) {
  const isRTL = language === 'ar';

  return (
    <div
      className={`flex flex-wrap items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}
    >
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
        {isRTL ? 'رقم العملية:' : 'Operation Number:'}
      </label>
      <div className="relative w-32">
        <select
          className={form.select}
          value={operationNumber}
          onChange={(e) => onOperationNumberChange(Number(e.target.value))}
        >
          {operationOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none`}
        />
      </div>
    </div>
  );
}
