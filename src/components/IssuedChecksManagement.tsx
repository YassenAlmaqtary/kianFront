import React, { useState, useEffect } from 'react';
import {
    FileText, Plus, Edit2, Trash2, RefreshCw, X, Search,
    CheckCircle, XCircle, AlertCircle, Ban, TrendingDown,
    Calendar, DollarSign, Filter
} from 'lucide-react';
import { issuedChecksApi, IssuedCheck } from '../lib/api';
import { toast } from './Toast';

interface IssuedChecksManagementProps {
    language: 'ar' | 'en';
    isDarkMode: boolean;
    onClose: () => void;
}

const IssuedChecksManagement: React.FC<IssuedChecksManagementProps> = ({ language, isDarkMode, onClose }) => {
    const [checks, setChecks] = useState<IssuedCheck[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<number | null>(null);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    useEffect(() => {
        loadChecks();
    }, []);

    const loadChecks = async () => {
        setLoading(true);
        try {
            const data = await issuedChecksApi.getAll();
            setChecks(data);
        } catch (error) {
            console.error('Error loading checks:', error);
            alert(language === 'ar' ? 'خطأ في تحميل البيانات' : 'Error loading data');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (checkID: number) => {
        if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) {
            return;
        }

        try {
            await issuedChecksApi.delete(checkID);
            await loadChecks();
            toast.deleteSuccess(language === 'ar' ? 'الشيك' : 'Check');
        } catch (error: any) {
            console.error('Error deleting check:', error);
            const message = error?.message || (language === 'ar' ? 'خطأ في الحذف' : 'Error deleting');
            alert(message);
        }
    };

    const handlePost = async (checkID: number) => {
        try {
            await issuedChecksApi.post(checkID, 1); // TODO: Get actual user ID
            await loadChecks();
            alert(language === 'ar' ? 'تم الترحيل بنجاح' : 'Posted successfully');
        } catch (error: any) {
            alert(error?.message || (language === 'ar' ? 'خطأ في الترحيل' : 'Error posting'));
        }
    };

    const handlePay = async (checkID: number) => {
        const paymentDate = prompt(language === 'ar' ? 'تاريخ السداد (YYYY-MM-DD):' : 'Payment Date (YYYY-MM-DD):');
        if (!paymentDate) return;

        try {
            await issuedChecksApi.pay(checkID, paymentDate, null, 1); // TODO: Get actual user ID
            await loadChecks();
            alert(language === 'ar' ? 'تم تسجيل السداد بنجاح' : 'Payment recorded successfully');
        } catch (error: any) {
            alert(error?.message || (language === 'ar' ? 'خطأ في السداد' : 'Error recording payment'));
        }
    };

    const handleCancel = async (checkID: number) => {
        const reason = prompt(language === 'ar' ? 'سبب الإلغاء:' : 'Cancellation reason:');
        if (!reason) return;

        try {
            await issuedChecksApi.cancel(checkID, reason, 1); // TODO: Get actual user ID
            await loadChecks();
            alert(language === 'ar' ? 'تم إلغاء الشيك بنجاح' : 'Check cancelled successfully');
        } catch (error: any) {
            alert(error?.message || (language === 'ar' ? 'خطأ في الإلغاء' : 'Error cancelling'));
        }
    };

    const handleApprove = async (checkID: number) => {
        try {
            await issuedChecksApi.approve(checkID, 1); // TODO: Get actual user ID
            await loadChecks();
            alert(language === 'ar' ? 'تم اعتماد الشيك بنجاح' : 'Check approved successfully');
        } catch (error: any) {
            alert(error?.message || (language === 'ar' ? 'خطأ في الاعتماد' : 'Error approving'));
        }
    };

    const getStatusLabel = (status: number) => {
        const labels = {
            1: language === 'ar' ? 'صادر' : 'Issued',
            2: language === 'ar' ? 'مسدد' : 'Paid',
            3: language === 'ar' ? 'ملغي' : 'Cancelled',
            4: language === 'ar' ? 'مرتجع' : 'Bounced',
            5: language === 'ar' ? 'محجوز' : 'Reserved',
        };
        return labels[status as keyof typeof labels] || language === 'ar' ? 'غير معروف' : 'Unknown';
    };

    const getStatusColor = (status: number) => {
        switch (status) {
            case 1: return 'bg-blue-100 text-blue-700';
            case 2: return 'bg-green-100 text-green-700';
            case 3: return 'bg-red-100 text-red-700';
            case 4: return 'bg-orange-100 text-orange-700';
            case 5: return 'bg-yellow-100 text-yellow-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getApprovalLabel = (status?: number) => {
        if (!status) return '-';
        const labels = {
            1: language === 'ar' ? 'معلق' : 'Pending',
            2: language === 'ar' ? 'معتمد' : 'Approved',
            3: language === 'ar' ? 'مرفوض' : 'Rejected',
        };
        return labels[status as keyof typeof labels] || '-';
    };

    const filteredChecks = checks.filter(check => {
        const matchesSearch =
            check.checkNumber.toString().includes(searchTerm) ||
            check.payeeName.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === null || check.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const stats = {
        total: checks.length,
        issued: checks.filter(c => c.status === 1).length,
        paid: checks.filter(c => c.status === 2).length,
        cancelled: checks.filter(c => c.status === 3).length,
        totalAmount: checks.reduce((sum, c) => sum + c.amount, 0),
        issuedAmount: checks.filter(c => c.status === 1).reduce((sum, c) => sum + c.amount, 0),
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-3">
                        <FileText className="w-8 h-8 text-blue-600" />
                        <h2 className="text-2xl font-bold text-gray-800">
                            {language === 'ar' ? 'إدارة الشيكات الصادرة' : 'Issued Checks Management'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Stats Dashboard */}
                <div className="px-6 py-4 bg-gray-50 border-b grid grid-cols-5 gap-4">
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'إجمالي الشيكات' : 'Total Checks'}</div>
                        <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'صادر' : 'Issued'}</div>
                        <div className="text-2xl font-bold text-blue-600">{stats.issued}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'مسدد' : 'Paid'}</div>
                        <div className="text-2xl font-bold text-green-600">{stats.paid}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'المبلغ الإجمالي' : 'Total Amount'}</div>
                        <div className="text-2xl font-bold text-purple-600">{stats.totalAmount.toLocaleString()}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'مبلغ صادر' : 'Issued Amount'}</div>
                        <div className="text-2xl font-bold text-orange-600">{stats.issuedAmount.toLocaleString()}</div>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="p-4 border-b flex flex-wrap items-center gap-3">
                    <button
                        onClick={loadChecks}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        {language === 'ar' ? 'تحديث' : 'Refresh'}
                    </button>

                    <div className="flex-1 max-w-md">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder={language === 'ar' ? 'بحث...' : 'Search...'}
                                className="w-full pl-10 pr-4 py-2 border rounded"
                            />
                        </div>
                    </div>

                    <select
                        value={filterStatus || ''}
                        onChange={(e) => setFilterStatus(e.target.value ? parseInt(e.target.value) : null)}
                        className="px-4 py-2 border rounded"
                    >
                        <option value="">{language === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
                        <option value="1">{language === 'ar' ? 'صادر' : 'Issued'}</option>
                        <option value="2">{language === 'ar' ? 'مسدد' : 'Paid'}</option>
                        <option value="3">{language === 'ar' ? 'ملغي' : 'Cancelled'}</option>
                        <option value="4">{language === 'ar' ? 'مرتجع' : 'Bounced'}</option>
                    </select>
                </div>

                {/* Table */}
                <div className="flex-1 overflow-auto p-6">
                    {loading ? (
                        <div className="flex items-center justify-center h-full">
                            <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'رقم الشيك' : 'Check #'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'التاريخ' : 'Date'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'المستفيد' : 'Payee'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'المبلغ' : 'Amount'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'البنك' : 'Bank'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'الاعتماد' : 'Approval'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'مرحل' : 'Posted'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredChecks.map((check) => {
                                    const rowClass = check.status === 2
                                        ? 'bg-green-50'
                                        : check.status === 3 || check.status === 4
                                            ? 'bg-red-50'
                                            : 'hover:bg-gray-50';

                                    return (
                                        <tr key={check.checkID} className={rowClass}>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{check.checkNumber}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {new Date(check.checkDate).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{check.payeeName}</td>
                                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                                <div className="flex items-center gap-1">
                                                    <DollarSign className="w-3 h-3" />
                                                    {check.amount.toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {check.checkBook?.bankAccount?.bank?.bankName || '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(check.status)}`}>
                                                    {check.status === 1 && <FileText className="w-3 h-3" />}
                                                    {check.status === 2 && <CheckCircle className="w-3 h-3" />}
                                                    {check.status === 3 && <XCircle className="w-3 h-3" />}
                                                    {check.status === 4 && <TrendingDown className="w-3 h-3" />}
                                                    {getStatusLabel(check.status)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{getApprovalLabel(check.approvalStatus)}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded text-xs ${check.isPosted ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                    {check.isPosted ? (language === 'ar' ? 'نعم' : 'Yes') : (language === 'ar' ? 'لا' : 'No')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    {check.status === 1 && !check.isPosted && (
                                                        <>
                                                            <button
                                                                onClick={() => handleApprove(check.checkID)}
                                                                className="p-1 hover:bg-green-100 rounded"
                                                                title={language === 'ar' ? 'اعتماد' : 'Approve'}
                                                            >
                                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                            </button>
                                                            <button
                                                                onClick={() => handlePost(check.checkID)}
                                                                className="p-1 hover:bg-blue-100 rounded"
                                                                title={language === 'ar' ? 'ترحيل' : 'Post'}
                                                            >
                                                                <FileText className="w-4 h-4 text-blue-600" />
                                                            </button>
                                                            <button
                                                                onClick={() => handlePay(check.checkID)}
                                                                className="p-1 hover:bg-green-100 rounded"
                                                                title={language === 'ar' ? 'سداد' : 'Pay'}
                                                            >
                                                                <DollarSign className="w-4 h-4 text-green-600" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleCancel(check.checkID)}
                                                                className="p-1 hover:bg-red-100 rounded"
                                                                title={language === 'ar' ? 'إلغاء' : 'Cancel'}
                                                            >
                                                                <Ban className="w-4 h-4 text-red-600" />
                                                            </button>
                                                        </>
                                                    )}
                                                    {check.status === 1 && !check.isPosted && (
                                                        <button
                                                            onClick={() => handleDelete(check.checkID)}
                                                            className="p-1 hover:bg-red-100 rounded"
                                                            title={language === 'ar' ? 'حذف' : 'Delete'}
                                                        >
                                                            <Trash2 className="w-4 h-4 text-red-600" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default IssuedChecksManagement;
