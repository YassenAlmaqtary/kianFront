import React from 'react';
import { Search } from 'lucide-react';
import type { GeneralLedger } from '../../lib/api';

interface RowWithBalance extends GeneralLedger {
  runningBalance: number;
}

interface GeneralLedgerReportTableProps {
  language: 'ar' | 'en';
  fromDate: string;
  openingBalance: number;
  reportData: GeneralLedger[];
  processedData: RowWithBalance[];
  periodTotals: { debit: number; credit: number };
  finalBalance: number;
}

export function GeneralLedgerReportTable({
  language,
  fromDate,
  openingBalance,
  reportData,
  processedData,
  periodTotals,
  finalBalance,
}: GeneralLedgerReportTableProps) {
  const isRTL = language === 'ar';
  return (
    <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead>
            <tr className="bg-slate-50/80">
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">{isRTL ? 'تاريخ' : 'Date'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">{isRTL ? 'رقم القيد' : 'Entry #'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed w-1/3">{isRTL ? 'البيان' : 'Description'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">{isRTL ? 'مدين' : 'Debit'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">{isRTL ? 'دائن' : 'Credit'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 uppercase tracking-widest leading-relaxed">{isRTL ? 'الرصيد' : 'Balance'}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-50">
            {reportData.length > 0 && (
              <tr className="bg-amber-50/30 font-bold border-b border-amber-100/50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{new Date(fromDate).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US')}</td>
                <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-400">-</td>
                <td className="px-6 py-4 text-sm text-amber-800">{isRTL ? 'رصيد أول المدة' : 'Opening Balance'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-600">-</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-600">-</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold font-mono border ${openingBalance >= 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                    {Math.abs(openingBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    <span className="text-[10px] opacity-75">{openingBalance >= 0 ? (isRTL ? 'مدين' : 'DR') : (isRTL ? 'دائن' : 'CR')}</span>
                  </div>
                </td>
              </tr>
            )}
            {processedData.length > 0 ? (
              processedData.map((row) => (
                <tr key={row.ledgerID} className="group hover:bg-slate-50/80 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-600">{new Date(row.transactionDate).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US')}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 group-hover:bg-indigo-100 transition-colors">#{row.entryID}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-700 leading-relaxed">{row.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-600">{row.debit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-600">{row.credit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold font-mono border ${row.runningBalance >= 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                      {Math.abs(row.runningBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      <span className="text-[10px] opacity-75">{row.runningBalance >= 0 ? (isRTL ? 'مدين' : 'DR') : (isRTL ? 'دائن' : 'CR')}</span>
                    </div>
                  </td>
                </tr>
              ))
            ) : reportData.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="p-4 bg-slate-50 rounded-full mb-4">
                      <Search className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-500 font-medium">{isRTL ? 'لا توجد بيانات متاحة' : 'No data available'}</p>
                    <p className="text-slate-400 text-sm mt-1">{isRTL ? 'حاول تغيير معايير البحث' : 'Try changing the filters'}</p>
                  </div>
                </td>
              </tr>
            ) : null}
          </tbody>
          {reportData.length > 0 && (
            <tfoot className="bg-slate-50/50">
              <tr>
                <td colSpan={3} className="px-6 py-6 text-center text-sm font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'الإجمالي النهائي' : 'Grand Total'}</td>
                <td className="px-6 py-6 text-sm font-black font-mono text-slate-800 border-t-2 border-slate-200">{periodTotals.debit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                <td className="px-6 py-6 text-sm font-black font-mono text-slate-800 border-t-2 border-slate-200">{periodTotals.credit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                <td className="px-6 py-6 border-t-2 border-slate-200">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-md font-black font-mono shadow-sm ${finalBalance >= 0 ? 'bg-emerald-600 text-white shadow-emerald-200' : 'bg-rose-600 text-white shadow-rose-200'}`}>
                    {Math.abs(finalBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    <span className="text-xs opacity-90">{finalBalance >= 0 ? (isRTL ? 'مدين' : 'DR') : (isRTL ? 'دائن' : 'CR')}</span>
                  </div>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
