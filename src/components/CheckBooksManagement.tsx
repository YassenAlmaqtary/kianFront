import React, { useState, useEffect } from 'react';
import {
    BookOpen, Plus, Edit2, Trash2, RefreshCw, X, Search,
    Power, Check, AlertCircle, Calendar, AlertTriangle
} from 'lucide-react';
import { checkBooksApi, CheckBook, BankAccount, banksApi } from '../lib/api';
import { toast } from './Toast';

interface CheckBooksManagementProps {
    language: 'ar' | 'en';
    isDarkMode: boolean;
    onClose: () => void;
}

const CheckBooksManagement: React.FC<CheckBooksManagementProps> = ({ language, isDarkMode, onClose }) => {
    const [checkBooks, setCheckBooks] = useState<CheckBook[]>([]);
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingCheckBook, setEditingCheckBook] = useState<CheckBook | null>(null);
    const [formData, setFormData] = useState<Partial<CheckBook>>({
        checkBookNumber: '',
        checkBookName: '',
        bankAccountID: 0,
        startCheckNumber: 1,
        endCheckNumber: 100,
        alertBeforeEnd: 5,
        issueDate: new Date().toISOString().split('T')[0],
        status: 1,
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [checkBooksData, banksData] = await Promise.all([
                checkBooksApi.getAll(),
                banksApi.getAll()
            ]);

            // Calculate remaining checks
            const processedCheckBooks = checkBooksData.map(cb => ({
                ...cb,
                remainingChecks: cb.endCheckNumber - cb.currentCheckNumber + 1
            }));

            setCheckBooks(processedCheckBooks);

            // TODO: Filter bank accounts with SupportsChecks = true when that's available
            // For now, using all banks
            setBankAccounts([]);
        } catch (error) {
            console.error('Error loading data:', error);
            alert(language === 'ar' ? 'خطأ في تحميل البيانات' : 'Error loading data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.bankAccountID || formData.bankAccountID === 0) {
            alert(language === 'ar' ? 'يجب اختيار الحساب البنكي' : 'Please select bank account');
            return;
        }

        if ((formData.startCheckNumber || 0) >= (formData.endCheckNumber || 0)) {
            alert(language === 'ar' ? 'رقم الشيك الأخير يجب أن يكون أكبر من رقم الشيك الأول' : 'End check number must be greater than start check number');
            return;
        }

        setLoading(true);
        try {
            if (editingCheckBook) {
                await checkBooksApi.update(editingCheckBook.checkBookID, formData);
                toast.updateSuccess(language === 'ar' ? 'دفتر الشيكات' : 'Check Book');
            } else {
                await checkBooksApi.create(formData);
                toast.addSuccess(language === 'ar' ? 'دفتر الشيكات' : 'Check Book');
            }
            await loadData();
            handleCloseForm();
            alert(language === 'ar' ? 'تم الحفظ بنجاح' : 'Saved successfully');
        } catch (error: any) {
            console.error('Error saving checkbook:', error);
            const message = error?.message || (language === 'ar' ? 'خطأ في الحفظ' : 'Error saving');
            alert(message);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (checkBook: CheckBook) => {
        setEditingCheckBook(checkBook);
        setFormData({
            checkBookNumber: checkBook.checkBookNumber,
            checkBookName: checkBook.checkBookName || '',
            bankAccountID: checkBook.bankAccountID,
            startCheckNumber: checkBook.startCheckNumber,
            endCheckNumber: checkBook.endCheckNumber,
            alertBeforeEnd: checkBook.alertBeforeEnd,
            issueDate: checkBook.issueDate.split('T')[0],
            status: checkBook.status,
        });
        setShowForm(true);
    };

    const handleDelete = async (checkBookID: number) => {
        if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) {
            return;
        }

        try {
            await checkBooksApi.delete(checkBookID);
            await loadData();
            toast.deleteSuccess(language === 'ar' ? 'دفتر الشيكات' : 'Check Book');
        } catch (error: any) {
            console.error('Error deleting checkbook:', error);
            const message = error?.message || (language === 'ar' ? 'خطأ في الحذف. قد يحتوي الدفتر على شيكات صادرة.' : 'Error deleting. CheckBook may have issued checks.');
            alert(message);
        }
    };

    const handleToggleStatus = async (checkBookID: number) => {
        try {
            await checkBooksApi.toggleStatus(checkBookID);
            await loadData();
        } catch (error) {
            console.error('Error toggling status:', error);
            alert(language === 'ar' ? 'خطأ في تغيير الحالة' : 'Error toggling status');
        }
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingCheckBook(null);
        setFormData({
            checkBookNumber: '',
            checkBookName: '',
            bankAccountID: 0,
            startCheckNumber: 1,
            endCheckNumber: 100,
            alertBeforeEnd: 5,
            issueDate: new Date().toISOString().split('T')[0],
            status: 1,
        });
    };

    const getStatusLabel = (status: number) => {
        const labels = {
            1: language === 'ar' ? 'نشط' : 'Active',
            2: language === 'ar' ? 'منتهي' : 'Finished',
            3: language === 'ar' ? 'ملغي' : 'Cancelled',
            4: language === 'ar' ? 'محجوز' : 'Reserved',
        };
        return labels[status as keyof typeof labels] || language === 'ar' ? 'غير معروف' : 'Unknown';
    };

    const getStatusColor = (status: number) => {
        switch (status) {
            case 1: return 'bg-green-100 text-green-700';
            case 2: return 'bg-gray-100 text-gray-700';
            case 3: return 'bg-red-100 text-red-700';
            case 4: return 'bg-yellow-100 text-yellow-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const filteredCheckBooks = checkBooks.filter(cb =>
        cb.checkBookNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (cb.checkBookName && cb.checkBookName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (cb.bankAccount?.accountName && cb.bankAccount.accountName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const activeCheckBooks = checkBooks.filter(cb => cb.status === 1).length;
    const lowStockCheckBooks = checkBooks.filter(cb => cb.status === 1 && (cb.remainingChecks || 0) <= cb.alertBeforeEnd).length;
    const totalRemainingChecks = checkBooks.filter(cb => cb.status === 1).reduce((sum, cb) => sum + (cb.remainingChecks || 0), 0);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-3">
                        <BookOpen className="w-8 h-8 text-blue-600" />
                        <h2 className="text-2xl font-bold text-gray-800">
                            {language === 'ar' ? 'إدارة دفاتر الشيكات' : 'CheckBooks Management'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Stats */}
                <div className="px-6 py-4 bg-gray-50 border-b grid grid-cols-4 gap-4">
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'إجمالي الدفاتر' : 'Total CheckBooks'}</div>
                        <div className="text-2xl font-bold text-blue-600">{checkBooks.length}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'الدفاتر النشطة' : 'Active CheckBooks'}</div>
                        <div className="text-2xl font-bold text-green-600">{activeCheckBooks}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'إجمالي الشيكات المتبقية' : 'Total Remaining Checks'}</div>
                        <div className="text-2xl font-bold text-purple-600">{totalRemainingChecks}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm flex items-center gap-2">
                        <AlertTriangle className="w-6 h-6 text-orange-500" />
                        <div>
                            <div className="text-sm text-gray-600">{language === 'ar' ? 'دفاتر قريبة من النفاد' : 'Low Stock'}</div>
                            <div className="text-2xl font-bold text-orange-600">{lowStockCheckBooks}</div>
                        </div>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="p-4 border-b flex flex-wrap items-center gap-3">
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        <Plus className="w-4 h-4" />
                        {language === 'ar' ? 'إضافة دفتر' : 'Add CheckBook'}
                    </button>
                    <button
                        onClick={loadData}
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
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'رقم الدفتر' : 'Book #'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'اسم الدفتر' : 'Name'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'البنك' : 'Bank'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'الحساب' : 'Account'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'النطاق' : 'Range'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'الشيكات المتبقية' : 'Remaining'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'تاريخ الإصدار' : 'Issue Date'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{language === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredCheckBooks.map((cb) => {
                                    const isLowStock = cb.status === 1 && (cb.remainingChecks || 0) <= cb.alertBeforeEnd;
                                    const rowClass = cb.status === 2 || cb.status === 3
                                        ? 'bg-red-50'
                                        : isLowStock
                                            ? 'bg-yellow-50'
                                            : 'hover:bg-gray-50';

                                    return (
                                        <tr key={cb.checkBookID} className={rowClass}>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{cb.checkBookNumber}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{cb.checkBookName || '-'}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{cb.bankAccount?.bank?.bankName || '-'}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{cb.bankAccount?.accountName || '-'}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600">{cb.startCheckNumber} - {cb.endCheckNumber}</td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${isLowStock ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {isLowStock && <AlertTriangle className="w-3 h-3" />}
                                                    {cb.remainingChecks}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {new Date(cb.issueDate).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(cb.status)}`}>
                                                    {cb.status === 1 && <Check className="w-3 h-3" />}
                                                    {cb.status === 3 && <AlertCircle className="w-3 h-3" />}
                                                    {getStatusLabel(cb.status)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleEdit(cb)}
                                                        className="p-1 hover:bg-blue-100 rounded"
                                                        title={language === 'ar' ? 'تعديل' : 'Edit'}
                                                    >
                                                        <Edit2 className="w-4 h-4 text-blue-600" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleStatus(cb.checkBookID)}
                                                        className="p-1 hover:bg-yellow-100 rounded"
                                                        title={language === 'ar' ? 'تغيير الحالة' : 'Toggle Status'}
                                                    >
                                                        <Power className="w-4 h-4 text-yellow-600" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(cb.checkBookID)}
                                                        className="p-1 hover:bg-red-100 rounded"
                                                        title={language === 'ar' ? 'حذف' : 'Delete'}
                                                    >
                                                        <Trash2 className="w-4 h-4 text-red-600" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Form Modal */}
                {showForm && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-auto">
                            <div className="flex items-center justify-between p-6 border-b">
                                <h3 className="text-xl font-bold">
                                    {editingCheckBook
                                        ? (language === 'ar' ? 'تعديل دفتر شيكات' : 'Edit CheckBook')
                                        : (language === 'ar' ? 'إضافة دفتر شيكات' : 'Add CheckBook')
                                    }
                                </h3>
                                <button onClick={handleCloseForm} className="p-2 hover:bg-gray-100 rounded-full">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'الحساب البنكي' : 'Bank Account'} <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            required
                                            value={formData.bankAccountID}
                                            onChange={(e) => setFormData({ ...formData, bankAccountID: parseInt(e.target.value) })}
                                            className="w-full border rounded p-2"
                                        >
                                            <option value={0}>{language === 'ar' ? '-- اختر الحساب --' : '-- Select Account --'}</option>
                                            {bankAccounts.map(ba => (
                                                <option key={ba.bankAccountID} value={ba.bankAccountID}>
                                                    {ba.accountName} - {ba.accountNumber}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'رقم الدفتر' : 'Book Number'} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.checkBookNumber}
                                            onChange={(e) => setFormData({ ...formData, checkBookNumber: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'اسم الدفتر' : 'Book Name'}
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.checkBookName}
                                            onChange={(e) => setFormData({ ...formData, checkBookName: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'رقم الشيك الأول' : 'Start Check #'} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            value={formData.startCheckNumber}
                                            onChange={(e) => setFormData({ ...formData, startCheckNumber: parseInt(e.target.value) })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'رقم الشيك الأخير' : 'End Check #'} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            value={formData.endCheckNumber}
                                            onChange={(e) => setFormData({ ...formData, endCheckNumber: parseInt(e.target.value) })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'تنبيه قبل' : 'Alert Before'}
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.alertBeforeEnd}
                                            onChange={(e) => setFormData({ ...formData, alertBeforeEnd: parseInt(e.target.value) })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'تاريخ الإصدار' : 'Issue Date'}
                                        </label>
                                        <input
                                            type="date"
                                            value={formData.issueDate}
                                            onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'الحالة' : 'Status'}
                                        </label>
                                        <div className="flex gap-4">
                                            {[
                                                { value: 1, label: language === 'ar' ? 'نشط' : 'Active' },
                                                { value: 3, label: language === 'ar' ? 'ملغي' : 'Cancelled' },
                                                { value: 4, label: language === 'ar' ? 'محجوز' : 'Reserved' },
                                            ].map(status => (
                                                <label key={status.value} className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        name="status"
                                                        value={status.value}
                                                        checked={formData.status === status.value}
                                                        onChange={(e) => setFormData({ ...formData, status: parseInt(e.target.value) })}
                                                        className="w-4 h-4"
                                                    />
                                                    <span className="text-sm text-gray-700">{status.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 pt-4 border-t">
                                    <button
                                        type="button"
                                        onClick={handleCloseForm}
                                        className="px-4 py-2 border rounded hover:bg-gray-50"
                                    >
                                        {language === 'ar' ? 'إلغاء' : 'Cancel'}
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                        ) : (
                                            editingCheckBook ? (language === 'ar' ? 'تحديث' : 'Update') : (language === 'ar' ? 'حفظ' : 'Save')
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CheckBooksManagement;
