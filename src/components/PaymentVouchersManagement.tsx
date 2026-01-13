import React, { useState, useEffect } from 'react';
import {
    Plus, Search, Eye, Edit, Trash2, CheckCircle, XCircle, DollarSign, Calendar
} from 'lucide-react';
import { paymentVouchersApi, PaymentVoucher, usersApi } from '../lib/api';
import { PaymentVoucherForm } from './PaymentVoucherForm';

interface PaymentVouchersManagementProps {
    language?: 'ar' | 'en';
    isDarkMode?: boolean;
    onClose?: () => void;
}

export const PaymentVouchersManagement: React.FC<PaymentVouchersManagementProps> = ({
    language = 'ar',
    isDarkMode = true,
    onClose
}) => {
    const [vouchers, setVouchers] = useState<PaymentVoucher[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState<'all' | 'draft' | 'posted'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [selectedVoucherId, setSelectedVoucherId] = useState<number | null>(null);
    const [isViewMode, setIsViewMode] = useState(false);
    const [userMap, setUserMap] = useState<Record<string, string>>({});

    const isRTL = language === 'ar';

    useEffect(() => {
        fetchLookups();
        fetchVouchers();
    }, [filterType]);

    const fetchLookups = async () => {
        try {
            const users = await usersApi.getAll();
            const map: Record<string, string> = {};
            users.forEach(u => {
                map[u.userId.toString()] = u.userName;
            });
            setUserMap(map);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchVouchers = async () => {
        setLoading(true);
        try {
            let data = await paymentVouchersApi.getAll();

            // Filter based on status
            if (filterType === 'posted') {
                data = data.filter(v => v.status === 1);
            } else if (filterType === 'draft') {
                data = data.filter(v => v.status === 0);
            }

            setVouchers(data);
        } catch (error) {
            console.error('Error fetching vouchers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm(isRTL ? 'هل أنت متأكد من حذف هذا السند؟' : 'Are you sure you want to delete this voucher?')) {
            try {
                await paymentVouchersApi.delete(id);
                fetchVouchers();
            } catch (error) {
                console.error('Error deleting voucher:', error);
            }
        }
    };

    const handlePost = async (id: number, userId: string) => {
        if (window.confirm(isRTL ? 'هل أنت متأكد من ترحيل هذا السند؟ لا يمكن تعديله بعد الترحيل.' : 'Are you sure you want to post this voucher? It cannot be edited after posting.')) {
            try {
                await paymentVouchersApi.post(id, userId);
                fetchVouchers();
            } catch (error) {
                console.error('Error posting voucher:', error);
            }
        }
    };

    const filteredVouchers = vouchers.filter(voucher =>
        voucher.voucherId.toString().includes(searchTerm) ||
        voucher.voucherDate?.includes(searchTerm) ||
        voucher.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (userMap[voucher.userId || ''] || voucher.userId || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getVoucherTypeName = (type: number) => {
        switch (type) {
            case 0: return isRTL ? 'نقدي' : 'Cash';
            case 1: return isRTL ? 'بنكي' : 'Bank';
            case 2: return isRTL ? 'شيك' : 'Check';
            default: return '';
        }
    };

    const getStatusBadge = (status: number, postedDate?: string) => {
        if (status === 1 && postedDate) {
            return (
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-black px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-900/50 w-fit">
                    <CheckCircle size={14} />
                    {isRTL ? 'مرحل' : 'Posted'}
                </span>
            );
        } else if (status === 2) {
            return (
                <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 text-xs font-black px-3 py-1.5 bg-rose-50 dark:bg-rose-900/20 rounded-xl border border-rose-100 dark:border-rose-900/50 w-fit">
                    <XCircle size={14} />
                    {isRTL ? 'ملغي' : 'Cancelled'}
                </span>
            );
        }
        return (
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-black px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 w-fit">
                <DollarSign size={14} />
                {isRTL ? 'مسودة' : 'Draft'}
            </span>
        );
    };

    return (
        <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
            onClick={(e) => {
                if (e.target === e.currentTarget && onClose) onClose();
            }}
        >
            <div
                className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Standard Premium Header */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-12 text-white relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner border border-white/20">
                                <DollarSign className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tight leading-none mb-1">
                                    {isRTL ? 'سندات الصرف' : 'Payment Vouchers'}
                                </h2>
                                <p className="text-sm font-medium opacity-80">
                                    {isRTL ? 'إدارة سندات الصرف والمدفوعات المالية' : 'Manage payment vouchers and financial disbursements'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => { setSelectedVoucherId(null); setIsViewMode(false); setShowForm(true); }}
                                className="bg-white text-emerald-700 hover:bg-emerald-50 px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all duration-300 shadow-lg hover:shadow-xl active:scale-95"
                            >
                                <Plus size={20} strokeWidth={3} />
                                {isRTL ? 'سند جديد' : 'New Voucher'}
                            </button>
                            {onClose && (
                                <button
                                    onClick={onClose}
                                    className="p-3 hover:bg-white/10 rounded-2xl transition-all duration-300 group"
                                >
                                    <XCircle className="w-7 h-7 text-white/80 group-hover:text-white" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
                    <div className="space-y-6">
                        {/* Search & Filters Container */}
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700/50 flex flex-wrap gap-4 items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700 w-full max-w-lg shadow-inner focus-within:ring-2 focus-within:ring-emerald-500 transition-all">
                                <Search className="text-slate-400 group-focus-within:text-emerald-500" size={20} />
                                <input
                                    type="text"
                                    placeholder={isRTL ? 'بحث برقم السند، التاريخ، أو الوصف...' : 'Search by voucher ID, date, or description...'}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-transparent border-none text-slate-900 dark:text-white focus:outline-none w-full placeholder-slate-400 font-medium"
                                />
                            </div>

                            <div className="flex gap-2 bg-slate-200/50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
                                <button
                                    onClick={() => setFilterType('all')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'all' ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-md' : 'text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400'}`}
                                >
                                    {isRTL ? 'الكل' : 'All'}
                                </button>
                                <button
                                    onClick={() => setFilterType('draft')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'draft' ? 'bg-slate-500 text-white shadow-md shadow-slate-500/20' : 'text-slate-500 hover:text-slate-600'}`}
                                >
                                    {isRTL ? 'مسودة' : 'Draft'}
                                </button>
                                <button
                                    onClick={() => setFilterType('posted')}
                                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${filterType === 'posted' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' : 'text-slate-500 hover:text-emerald-500'}`}
                                >
                                    {isRTL ? 'مرحل' : 'Posted'}
                                </button>
                            </div>
                        </div>

                        {/* List - Standard Modern Table */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden active:shadow-emerald-500/10 transition-shadow">
                            {loading ? (
                                <div className="p-20 text-center">
                                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-500/20 border-t-emerald-500 mb-4"></div>
                                    <p className="text-slate-500 font-bold">{isRTL ? 'جاري التحميل...' : 'Loading vouchers...'}</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto overflow-y-auto">
                                    <table className={`w-full ${isRTL ? 'text-right' : 'text-left'}`}>
                                        <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                                            <tr>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'رقم السند' : 'ID'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'التاريخ' : 'Date'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'النوع' : 'Type'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'الوصف' : 'Description'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'المبلغ' : 'Amount'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'الحالة' : 'Status'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'المستخدم' : 'User'}</th>
                                                <th className="px-6 py-5 font-black text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">{isRTL ? 'الإجراءات' : 'Actions'}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {filteredVouchers.map((voucher) => (
                                                <tr key={voucher.voucherId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <span className="font-bold text-emerald-600 dark:text-emerald-400">#{voucher.voucherId}</span>
                                                    </td>
                                                    <td className="px-6 py-4 font-medium text-slate-600 dark:text-slate-300">
                                                        <div className="flex items-center gap-2">
                                                            <Calendar size={14} className="text-slate-400" />
                                                            {voucher.voucherDate?.split('T')[0]}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <span className="px-3 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded-full font-bold border border-teal-200 dark:border-teal-900/50">
                                                            {getVoucherTypeName(voucher.voucherType)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                                                        {voucher.description || '-'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="font-black text-emerald-600 dark:text-emerald-400">{voucher.totalAmount?.toLocaleString()}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(voucher.status, voucher.postedDate)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-slate-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-xs border border-emerald-200 dark:border-slate-700">
                                                                {(userMap[voucher.userId || ''] || voucher.userId || 'U')[0].toUpperCase()}
                                                            </div>
                                                            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                                                {userMap[voucher.userId || ''] || voucher.userId}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => { setSelectedVoucherId(voucher.voucherId); setIsViewMode(true); setShowForm(true); }}
                                                                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-emerald-500 transition-all active:scale-90"
                                                                title={isRTL ? 'عرض التفاصيل' : 'View Details'}
                                                            >
                                                                <Eye size={20} />
                                                            </button>
                                                            {voucher.status === 0 && (
                                                                <>
                                                                    <button
                                                                        onClick={() => { setSelectedVoucherId(voucher.voucherId); setIsViewMode(false); setShowForm(true); }}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-indigo-500 transition-all active:scale-90"
                                                                        title={isRTL ? 'تعديل' : 'Edit'}
                                                                    >
                                                                        <Edit size={20} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(voucher.voucherId)}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-rose-500 transition-all active:scale-90"
                                                                        title={isRTL ? 'حذف' : 'Delete'}
                                                                    >
                                                                        <Trash2 size={20} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handlePost(voucher.voucherId, voucher.userId)}
                                                                        className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-emerald-600 transition-all active:scale-90"
                                                                        title={isRTL ? 'ترحيل' : 'Post'}
                                                                    >
                                                                        <CheckCircle size={20} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {filteredVouchers.length === 0 && (
                                                <tr>
                                                    <td colSpan={8} className="px-6 py-20 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full mb-3">
                                                                <DollarSign size={40} className="text-slate-300 dark:text-slate-600" />
                                                            </div>
                                                            <p className="text-slate-500 font-bold text-lg">
                                                                {isRTL ? 'لا توجد سندات للعرض' : 'No vouchers found'}
                                                            </p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Footer Summary */}
                        <div className="flex items-center justify-between px-2 pt-2 text-sm">
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-bold">
                                <span>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'}</span>
                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400">
                                    {filteredVouchers.length}
                                </span>
                            </div>
                            <div className="text-slate-400 italic">
                                {isRTL ? 'آخر تحديث: ' : 'Last updated: '} {new Date().toLocaleTimeString()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showForm && (
                <PaymentVoucherForm
                    voucherId={selectedVoucherId}
                    isViewMode={isViewMode}
                    onClose={() => { setShowForm(false); setSelectedVoucherId(null); }}
                    onSave={() => { setShowForm(false); fetchVouchers(); }}
                    language={language}
                    isDarkMode={isDarkMode}
                />
            )}
        </div>
    );
};
