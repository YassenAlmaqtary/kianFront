import React from 'react';
import { Search } from 'lucide-react';
import type { TrialBalanceDto } from '../../types/trialBalanceReport';

interface TrialBalanceReportTableProps {
  language: 'ar' | 'en';
  data: TrialBalanceDto[];
  totals: { opening: number; debit: number; credit: number; balance: number };
}

export function TrialBalanceReportTable({ language, data, totals }: TrialBalanceReportTableProps) {
  const isRTL = language === 'ar';
  return (
    <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-600">
          <thead>
            <tr className="bg-slate-50/80 dark:bg-slate-700/50">
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-relaxed">{isRTL ? 'رقم الحساب' : 'Account Code'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-relaxed w-1/4">{isRTL ? 'اسم الحساب' : 'Account Name'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-relaxed">{isRTL ? 'رصيد افتتاحي' : 'Opening Bal'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-relaxed">{isRTL ? 'حركة مدين' : 'Period Debit'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-relaxed">{isRTL ? 'حركة دائن' : 'Period Credit'}</th>
              <th className="px-6 py-5 text-right text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-relaxed">{isRTL ? 'الرصيد الختامي' : 'Ending Bal'}</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-50 dark:divide-slate-700">
            {data.length > 0 ? (
              data.map((row, idx) => (
                <tr key={`${row.accCode}-${idx}`} className="group hover:bg-slate-50/80 dark:hover:bg-slate-700/50 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 group-hover:bg-green-100 dark:group-hover:bg-green-900/50 transition-colors">
                      {String(row.accCode)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">{isRTL ? row.accName : (row.accName2 || row.accName)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-500">{row.openingBalance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-600">{row.totalDebit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold font-mono text-slate-600">{row.totalCredit?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold font-mono border ${row.netBalance >= 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                      {Math.abs(row.netBalance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      <span className="text-[10px] opacity-75">{(row.netBalance ?? 0) >= 0 ? (isRTL ? 'مدين' : 'DR') : (isRTL ? 'دائن' : 'CR')}</span>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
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
            )}
          </tbody>
          <tfoot className="bg-slate-50/50 dark:bg-slate-700/30">
            <tr>
              <td colSpan={2} className="px-6 py-6 text-center text-sm font-black text-slate-500 uppercase tracking-widest">{isRTL ? 'الإجمالي النهائي' : 'Grand Total'}</td>
              <td className="px-6 py-6 text-sm font-black font-mono text-slate-500 border-t-2 border-slate-200">{totals.opening.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              <td className="px-6 py-6 text-sm font-black font-mono text-slate-800 border-t-2 border-slate-200">{totals.debit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              <td className="px-6 py-6 text-sm font-black font-mono text-slate-800 border-t-2 border-slate-200">{totals.credit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              <td className="px-6 py-6 border-t-2 border-slate-200">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-md font-black font-mono shadow-sm ${totals.balance >= 0 ? 'bg-emerald-600 text-white shadow-emerald-200' : 'bg-rose-600 text-white shadow-rose-200'}`}>
                  {Math.abs(totals.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  <span className="text-xs opacity-90">{totals.balance >= 0 ? (isRTL ? 'مدين' : 'DR') : (isRTL ? 'دائن' : 'CR')}</span>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
