import React from 'react';
import { FileText, Printer, Download } from 'lucide-react';
import { getHeaderGradient, button } from '../ui/theme';

interface GeneralLedgerReportHeaderProps {
  language: 'ar' | 'en';
}

export function GeneralLedgerReportHeader({ language }: GeneralLedgerReportHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <div className={`${getHeaderGradient('accounting')} rounded-[2rem] shadow-xl overflow-hidden`}>
      <div className="p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-6">
          <div className="p-4 bg-white/15 backdrop-blur-xl rounded-2xl shadow-inner border border-white/20 ring-1 ring-white/10">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
              {isRTL ? 'دفتر الأستاذ العام' : 'General Ledger Report'}
            </h1>
            <p className="text-white/90 font-medium flex items-center gap-2 text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {isRTL
                ? 'استعراض تفصيلي لحركة الحسابات والأرصدة'
                : 'Detailed review of account transactions and balances'}
            </p>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button className={`${button.headerAction} flex-1 md:flex-none justify-center`}>
            <Printer className="w-5 h-5" />
            <span>{isRTL ? 'طباعة' : 'Print'}</span>
          </button>
          <button className={`${button.headerAction} flex-1 md:flex-none justify-center`}>
            <Download className="w-5 h-5" />
            <span>{isRTL ? 'تصدير' : 'Export'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
