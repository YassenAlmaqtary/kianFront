import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Calendar, Loader2, X, Lock, Unlock } from 'lucide-react';
import { fiscalYearsApi, FiscalYear, CreateFiscalYearData } from '../lib/api';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from './Toast';

interface FiscalYearsManagementProps {
    language: 'ar' | 'en';
    onClose?: () => void;
}

export function FiscalYearsManagement({ language, onClose }: FiscalYearsManagementProps) {
    const [fiscalYears, setFiscalYears] = useState<FiscalYear[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingYear, setEditingYear] = useState<FiscalYear | null>(null);
    const [yearToDelete, setYearToDelete] = useState<FiscalYear | null>(null);
    const [deleting, setDeleting] = useState<number | null>(null);
    const [togglingStatus, setTogglingStatus] = useState<number | null>(null);

    const [formData, setFormData] = useState<CreateFiscalYearData>({
        year: new Date().getFullYear(),
        startDate: '',
        endDate: '',
        isClosed: false,
        description: '',
    });

    const isRTL = language === 'ar';

    useEffect(() => {
        if (showForm) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [showForm]);

    useEffect(() => {
        loadFiscalYears();
    }, [isRTL]);

    const loadFiscalYears = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fiscalYearsApi.getAll();
            setFiscalYears(data);
        } catch (e: any) {
            console.error('Error loading fiscal years:', e);
            setError(e?.message || (isRTL ? 'فشل في جلب السنوات المالية من الخادم' : 'Failed to load fiscal years from server'));
        } finally {
            setLoading(false);
        }
    };

    const filtered = fiscalYears.filter((fy) => {
        const term = searchTerm.toLowerCase();
        return (
            fy.year.toString().includes(term) ||
            (fy.description?.toLowerCase().includes(term) || '') ||
            fy.startDate.toLowerCase().includes(term) ||
            fy.endDate.toLowerCase().includes(term)
        );
    });

    const resetForm = () => {
        setEditingYear(null);
        const currentYear = new Date().getFullYear();
        setFormData({
            year: currentYear,
            startDate: `${currentYear}-01-01`,
            endDate: `${currentYear}-12-31`,
            isClosed: false,
            description: '',
        });
    };

    const formatDate = (dateString: string): string => {
        try {
            const date = new Date(dateString);
            return date.toISOString().split('T')[0];
        } catch {
            return dateString;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.year || !formData.startDate || !formData.endDate) {
            setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            const cleanData: CreateFiscalYearData = {
                year: Number(formData.year),
                startDate: new Date(formData.startDate).toISOString(),
                endDate: new Date(formData.endDate).toISOString(),
                isClosed: formData.isClosed,
                description: formData.description?.trim() || null,
            };

            if (editingYear) {
                const updated = await fiscalYearsApi.update(editingYear.fiscalYearId, cleanData);
                setFiscalYears((prev) => prev.map(fy => fy.fiscalYearId === editingYear.fiscalYearId ? updated : fy));
                setShowForm(false);
                setEditingYear(null);
                resetForm();
                toast.updateSuccess(isRTL ? 'السنة المالية' : 'Fiscal Year');
                toast.updateSuccess(isRTL ? 'السنة المالية' : 'Fiscal Year');
            } else {
                const created = await fiscalYearsApi.create(cleanData);
                setFiscalYears((prev) => [created, ...prev]);
                setShowForm(false);
                resetForm();
                toast.addSuccess(isRTL ? 'السنة المالية' : 'Fiscal Year');
                toast.addSuccess(isRTL ? 'السنة المالية' : 'Fiscal Year');
            }
        } catch (e: any) {
            console.error('Error saving fiscal year:', e);
            setError(e?.message || (isRTL ? 'فشل في حفظ بيانات السنة المالية' : 'Failed to save fiscal year'));
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!yearToDelete) return;

        setDeleting(yearToDelete.fiscalYearId);
        setError(null);
        try {
            await fiscalYearsApi.delete(yearToDelete.fiscalYearId);
            setFiscalYears((prev) => prev.filter(fy => fy.fiscalYearId !== yearToDelete.fiscalYearId));
            setYearToDelete(null);
            toast.deleteSuccess(isRTL ? 'السنة المالية' : 'Fiscal Year');
        } catch (e: any) {
            console.error('Error deleting fiscal year:', e);
            setError(e?.message || (isRTL ? 'فشل في حذف السنة المالية' : 'Failed to delete fiscal year'));
        } finally {
            setDeleting(null);
        }
    };

    const handleToggleStatus = async (fy: FiscalYear) => {
        setTogglingStatus(fy.fiscalYearId);
        setError(null);
        try {
            let updated: FiscalYear;
            if (fy.isClosed) {
                updated = await fiscalYearsApi.reopen(fy.fiscalYearId);
            } else {
                updated = await fiscalYearsApi.close(fy.fiscalYearId);
            }
            setFiscalYears((prev) => prev.map(p => p.fiscalYearId === fy.fiscalYearId ? updated : p));
        } catch (e: any) {
            console.error('Error toggling year status:', e);
            setError(e?.message || (isRTL ? 'فشل في تغيير حالة السنة المالية' : 'Failed to toggle fiscal year status'));
        } finally {
            setTogglingStatus(null);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget && onClose) {
                    onClose();
                }
            }}
        >
            <div
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600/90 to-blue-800/90 p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                                <Calendar className="w-8 h-8" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-bold">
                                    {isRTL ? 'إدارة السنوات المالية' : 'Fiscal Years Management'}
                                </h2>
                                <p className="text-sm opacity-90 mt-1">
                                    {isRTL
                                        ? 'إضافة وتعديل السنوات المالية في نظام KAYAN ERP'
                                        : 'Add and manage fiscal years in KAYAN ERP system'}
                                </p>
                            </div>
                        </div>
                        {onClose && (
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-7xl mx-auto space-y-6">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex-1 max-w-md">
                                <div className="relative">
                                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder={isRTL ? 'بحث بالسنة أو التاريخ...' : 'Search by year, date...'}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pr-12 pl-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    resetForm();
                                    setShowForm(true);
                                }}
                                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
                            >
                                <Plus className="w-5 h-5" />
                                <span className="font-medium">{isRTL ? 'إضافة سنة جديدة' : 'Add New Year'}</span>
                            </button>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 px-4 py-3 text-sm flex items-center justify-between gap-4">
                                <span>{error}</span>
                                <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
                            </div>
                        )}

                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                            {loading ? (
                                <div className="flex items-center justify-center py-16 gap-3 text-gray-500">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span className="text-sm">{isRTL ? 'جاري تحميل البيانات...' : 'Loading data...'}</span>
                                </div>
                            ) : filtered.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                                        <Calendar className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
                                        {isRTL ? 'لا توجد بيانات' : 'No data found'}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-slate-400">
                                        {isRTL ? 'ابدأ بإضافة سنة مالية جديدة' : 'Start by adding a new fiscal year'}
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-right" dir={isRTL ? 'rtl' : 'ltr'}>
                                        <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
                                            <tr>
                                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">#</th>
                                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                                                    {isRTL ? 'السنة' : 'Year'}
                                                </th>
                                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                                                    {isRTL ? 'تاريخ البداية' : 'Start Date'}
                                                </th>
                                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                                                    {isRTL ? 'تاريخ النهاية' : 'End Date'}
                                                </th>
                                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase">
                                                    {isRTL ? 'الحالة' : 'Status'}
                                                </th>
                                                <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-slate-300 uppercase text-center">
                                                    {isRTL ? 'الإجراءات' : 'Actions'}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                            {filtered.map((fy, idx) => (
                                                <tr key={fy.fiscalYearId} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{idx + 1}</td>
                                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">
                                                        {fy.year}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                                                        {formatDate(fy.startDate)}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200">
                                                        {formatDate(fy.endDate)}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${fy.isClosed
                                                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                                                            : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                                            }`}>
                                                            {fy.isClosed ? (isRTL ? 'مغلقة' : 'Closed') : (isRTL ? 'مفتوحة' : 'Open')}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button
                                                                onClick={() => handleToggleStatus(fy)}
                                                                className={`p-2 rounded-lg transition-colors ${fy.isClosed
                                                                    ? 'text-orange-600 hover:bg-orange-50 dark:text-orange-300 dark:hover:bg-orange-900/40'
                                                                    : 'text-green-600 hover:bg-green-50 dark:text-green-300 dark:hover:bg-green-900/40'
                                                                    }`}
                                                                title={fy.isClosed ? (isRTL ? 'إعادة فتح' : 'Reopen') : (isRTL ? 'إغلاق' : 'Close')}
                                                                disabled={togglingStatus === fy.fiscalYearId}
                                                            >
                                                                {togglingStatus === fy.fiscalYearId ? (
                                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                                ) : fy.isClosed ? (
                                                                    <Unlock className="w-4 h-4" />
                                                                ) : (
                                                                    <Lock className="w-4 h-4" />
                                                                )}
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setEditingYear(fy);
                                                                    setFormData({
                                                                        year: fy.year,
                                                                        startDate: formatDate(fy.startDate),
                                                                        endDate: formatDate(fy.endDate),
                                                                        isClosed: fy.isClosed,
                                                                        description: fy.description || '',
                                                                    });
                                                                    setShowForm(true);
                                                                }}
                                                                className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                                                                title={isRTL ? 'تعديل' : 'Edit'}
                                                            >
                                                                <Edit className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => setYearToDelete(fy)}
                                                                className="p-2 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                                                title={isRTL ? 'حذف' : 'Delete'}
                                                                disabled={deleting === fy.fiscalYearId || fy.isClosed}
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Add/Edit Form Modal */}
                {showForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white text-center">
                                <h3 className="text-2xl font-bold">
                                    {editingYear ? (isRTL ? 'تعديل سنة مالية' : 'Edit Fiscal Year') : (isRTL ? 'إضافة سنة مالية جديد' : 'Add New Fiscal Year')}
                                </h3>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                                            {isRTL ? 'رقم السنة' : 'Year Number'} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.year}
                                            onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                                            {isRTL ? 'الحالة' : 'Status'}
                                        </label>
                                        <div className="flex items-center gap-2 mt-2">
                                            <input
                                                type="checkbox"
                                                id="isClosed"
                                                checked={formData.isClosed}
                                                onChange={(e) => setFormData({ ...formData, isClosed: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded"
                                            />
                                            <label htmlFor="isClosed" className="text-sm dark:text-slate-300">
                                                {isRTL ? 'سنة مغلقة' : 'Closed Year'}
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                                            {isRTL ? 'تاريخ البداية' : 'Start Date'} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={formData.startDate}
                                            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                                            {isRTL ? 'تاريخ النهاية' : 'End Date'} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={formData.endDate}
                                            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
                                        {isRTL ? 'الوصف' : 'Description'}
                                    </label>
                                    <textarea
                                        value={formData.description || ''}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={3}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2"
                                    >
                                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                        <span>{editingYear ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowForm(false);
                                            resetForm();
                                        }}
                                        className="flex-1 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 px-6 py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors font-medium"
                                        disabled={saving}
                                    >
                                        {isRTL ? 'إلغاء' : 'Cancel'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Dialog */}
                {yearToDelete && (
                    <ConfirmDialog
                        isOpen={!!yearToDelete}
                        onClose={() => setYearToDelete(null)}
                        onConfirm={handleDeleteConfirm}
                        title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
                        message={
                            isRTL
                                ? `هل أنت متأكد من حذف السنة المالية "${yearToDelete.year}"؟ هذا الإجراء قد يؤثر على الفترات المحاسبية المرتبطة بها.`
                                : `Are you sure you want to delete the fiscal year "${yearToDelete.year}"? This action might affect associated accounting periods.`
                        }
                        confirmText={isRTL ? 'حذف' : 'Delete'}
                        cancelText={isRTL ? 'إلغاء' : 'Cancel'}
                        confirmButtonColor="red"
                        isLoading={deleting === yearToDelete.fiscalYearId}
                        isRTL={isRTL}
                        icon={<Trash2 className="w-6 h-6" />}
                    />
                )}
            </div>
        </div>
    );
}
