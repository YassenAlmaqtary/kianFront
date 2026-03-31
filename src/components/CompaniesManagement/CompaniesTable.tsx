import { Edit, Trash2, Building2, Loader2, Globe, Hash, FileText, Calendar } from 'lucide-react';
import type { Company } from '../../types/companies';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';

function formatDate(value: string | null | undefined): string {
  if (value == null || value === '') return '-';
  try {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString('ar-SA');
  } catch {
    return value;
  }
}

interface CompaniesTableProps {
  companies: Company[];
  language: 'ar' | 'en';
  loading: boolean;
  deleting: number | null;
  onEdit: (company: Company) => void;
  onDelete: (company: Company) => void;
}

export function CompaniesTable({ companies, language, loading, deleting, onEdit, onDelete }: CompaniesTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-500 dark:text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm">{isRTL ? 'جاري تحميل الشركات...' : 'Loading companies...'}</span>
      </div>
    );
  }

  if (companies.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
          <Building2 className="w-8 h-8 text-gray-400 dark:text-slate-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
          {isRTL ? 'لا توجد بيانات' : 'No data found'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          {isRTL ? 'ابدأ بإضافة البيانات باستخدام زر "إضافة جديد"' : 'Start by adding data using the "Add New" button'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
          <tr>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">#</th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الاسم بالعربية' : 'Arabic Name'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الاسم بالإنجليزية' : 'English Name'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الموقع الإلكتروني' : 'Website'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'كود الشركة' : 'Company Code'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'السجل التجاري' : 'Commercial Reg.'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الرقم الضريبي' : 'Tax Number'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'عملة أساسية' : 'Base Currency'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'بداية السنة المالية' : 'Fiscal Year Start'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'نهاية السنة المالية' : 'Fiscal Year End'}
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
              {isRTL ? 'الإجراءات' : 'Actions'}
            </th>
          </tr>
        </thead>
        <PermissionGate moduleKey="companies" permissionKey={PERMISSIONS.VIEW}>
          <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
            {companies.map((c, idx) => (
              <tr key={c.companyId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="font-semibold text-gray-900 dark:text-white">{c.companyArName}</div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-gray-700 dark:text-slate-200">{c.companyEnName ?? '-'}</td>
                <td className="px-6 py-4 text-sm">
                  {c.websiteAddress ? (
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-gray-400" />
                      <a
                        href={c.websiteAddress.startsWith('http') ? c.websiteAddress : `https://${c.websiteAddress}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {c.websiteAddress}
                      </a>
                    </div>
                  ) : (
                    <span className="text-gray-400 dark:text-slate-500">-</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                  {c.companyCode ? (
                    <div className="flex items-center gap-1">
                      <Hash className="w-4 h-4 text-gray-400" />
                      {c.companyCode}
                    </div>
                  ) : '-'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                  {c.commercialRegister ? (
                    <div className="flex items-center gap-1">
                      <FileText className="w-4 h-4 text-gray-400" />
                      {c.commercialRegister}
                    </div>
                  ) : '-'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">{c.taxNumber ?? '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                  {c.baseCurrencyId != null ? c.baseCurrencyId : '-'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {formatDate(c.fiscalYearStart)}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {formatDate(c.fiscalYearEnd)}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <PermissionGate moduleKey="companies" permissionKey={PERMISSIONS.EDIT}>
                      <button
                        onClick={() => onEdit(c)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                        title={isRTL ? 'تعديل' : 'Edit'}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </PermissionGate>
                    <PermissionGate moduleKey="companies" permissionKey={PERMISSIONS.DELETE}>
                      <button
                        onClick={() => onDelete(c)}
                        disabled={deleting === c.companyId}
                        className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50"
                        title={isRTL ? 'حذف' : 'Delete'}
                      >
                        {deleting === c.companyId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </PermissionGate>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </PermissionGate>
      </table>
    </div>
  );
}
