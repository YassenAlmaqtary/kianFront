import React, { useState, useEffect } from 'react';
import {
    Building2, Plus, Edit2, Trash2, RefreshCw, X, Search,
    Power, Eye, Download, Printer, Check, AlertCircle
} from 'lucide-react';
import { banksApi, Bank } from '../lib/api';
import { toast } from './Toast';

interface BanksManagementProps {
    language: 'ar' | 'en';
    isDarkMode: boolean;
    onClose: () => void;
}

const BanksManagement: React.FC<BanksManagementProps> = ({ language, isDarkMode, onClose }) => {
    const [banks, setBanks] = useState<Bank[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingBank, setEditingBank] = useState<Bank | null>(null);
    const [formData, setFormData] = useState<Partial<Bank>>({
        bankName: '',
        bankCode: '',
        swiftCode: '',
        contactPerson: '',
        phone: '',
        email: '',
        website: '',
        isActive: true,
    });

    useEffect(() => {
        loadBanks();
    }, []);

    const loadBanks = async () => {
        setLoading(true);
        try {
            const data = await banksApi.getAll();
            setBanks(data);
        } catch (error) {
            console.error('Error loading banks:', error);
            alert(language === 'ar' ? 'خطأ في تحميل البيانات' : 'Error loading data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // تحقق من البيانات المطلوبة
            if (!formData.bankName || formData.bankName.trim() === '') {
                alert(language === 'ar' ? 'اسم البنك مطلوب' : 'Bank name is required');
                setLoading(false);
                return;
            }

            // الحصول على معرف المستخدم الحالي من localStorage
            const userDataStr = localStorage.getItem('user_data');
            let userId = 1; // قيمة افتراضية
            if (userDataStr) {
                try {
                    const userData = JSON.parse(userDataStr);
                    userId = userData.userId || userData.id || 1;
                } catch {
                    console.warn('Could not parse user data from localStorage');
                }
            }

            // تجهيز البيانات للإرسال
            const dataToSend = {
                ...formData,
                // تنظيف حقل الموقع - إرسال undefined إذا كان فارغاً أو غير صالح
                website: formData.website && formData.website.trim() !== ''
                    ? (formData.website.startsWith('http') ? formData.website : `https://${formData.website}`)
                    : undefined,
                // إضافة الحقول المطلوبة من الـ Backend
                createdBy: userId,
            };

            console.log('📤 Sending bank data:', dataToSend);

            if (editingBank) {
                // إضافة الحقول المطلوبة للتعديل
                const updateData = {
                    ...dataToSend,
                    bankID: editingBank.bankID,
                    modifiedBy: userId,
                };
                await banksApi.update(editingBank.bankID, updateData);
                toast.updateSuccess(language === 'ar' ? 'البنك' : 'Bank');
            } else {
                await banksApi.create(dataToSend);
                toast.addSuccess(language === 'ar' ? 'البنك' : 'Bank');
            }
            await loadBanks();
            handleCloseForm();
            alert(language === 'ar' ? 'تم الحفظ بنجاح' : 'Saved successfully');
        } catch (error: any) {
            console.error('Error saving bank:', error);
            // عرض رسالة الخطأ التفصيلية
            const errorMessage = error?.message || (language === 'ar' ? 'خطأ في الحفظ' : 'Error saving');
            alert(`${language === 'ar' ? 'خطأ في الحفظ' : 'Error saving'}: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (bank: Bank) => {
        setEditingBank(bank);
        setFormData({
            bankName: bank.bankName,
            bankCode: bank.bankCode || '',
            swiftCode: bank.swiftCode || '',
            contactPerson: bank.contactPerson || '',
            phone: bank.phone || '',
            email: bank.email || '',
            website: bank.website || '',
            isActive: bank.isActive,
        });
        setShowForm(true);
    };

    const handleDelete = async (bankID: number) => {
        if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) {
            return;
        }

        try {
            await banksApi.delete(bankID);
            await loadBanks();
            toast.deleteSuccess(language === 'ar' ? 'البنك' : 'Bank');
        } catch (error: any) {
            console.error('Error deleting bank:', error);
            const message = error?.message || (language === 'ar' ? 'خطأ في الحذف' : 'Error deleting');
            alert(message);
        }
    };

    const handleToggleStatus = async (bankID: number) => {
        try {
            await banksApi.toggleStatus(bankID);
            await loadBanks();
        } catch (error) {
            console.error('Error toggling status:', error);
            alert(language === 'ar' ? 'خطأ في تغيير الحالة' : 'Error toggling status');
        }
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingBank(null);
        setFormData({
            bankName: '',
            bankCode: '',
            swiftCode: '',
            contactPerson: '',
            phone: '',
            email: '',
            website: '',
            isActive: true,
        });
    };

    const filteredBanks = banks.filter(bank =>
        bank.bankName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (bank.bankCode && bank.bankCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (bank.swiftCode && bank.swiftCode.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const activeBanks = banks.filter(b => b.isActive).length;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-3">
                        <Building2 className="w-8 h-8 text-blue-600" />
                        <h2 className="text-2xl font-bold text-gray-800">
                            {language === 'ar' ? 'إدارة البنوك' : 'Banks Management'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Stats */}
                <div className="px-6 py-4 bg-gray-50 border-b grid grid-cols-3 gap-4">
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'إجمالي البنوك' : 'Total Banks'}</div>
                        <div className="text-2xl font-bold text-blue-600">{banks.length}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'البنوك النشطة' : 'Active Banks'}</div>
                        <div className="text-2xl font-bold text-green-600">{activeBanks}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-sm text-gray-600">{language === 'ar' ? 'البنوك غير النشطة' : 'Inactive Banks'}</div>
                        <div className="text-2xl font-bold text-red-600">{banks.length - activeBanks}</div>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="p-4 border-b flex flex-wrap items-center gap-3">
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        <Plus className="w-4 h-4" />
                        {language === 'ar' ? 'إضافة بنك' : 'Add Bank'}
                    </button>
                    <button
                        onClick={loadBanks}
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
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        {language === 'ar' ? 'اسم البنك' : 'Bank Name'}
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        {language === 'ar' ? 'الرمز' : 'Code'}
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        {language === 'ar' ? 'رمز السويفت' : 'Swift Code'}
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        {language === 'ar' ? 'جهة الاتصال' : 'Contact'}
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        {language === 'ar' ? 'الهاتف' : 'Phone'}
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        {language === 'ar' ? 'الحالة' : 'Status'}
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        {language === 'ar' ? 'الإجراءات' : 'Actions'}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredBanks.map((bank) => (
                                    <tr key={bank.bankID} className={`hover:bg-gray-50 ${!bank.isActive ? 'bg-red-50' : ''}`}>
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{bank.bankName}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{bank.bankCode || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{bank.swiftCode || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{bank.contactPerson || '-'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{bank.phone || '-'}</td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${bank.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {bank.isActive ? (
                                                    <><Check className="w-3 h-3" /> {language === 'ar' ? 'نشط' : 'Active'}</>
                                                ) : (
                                                    <><AlertCircle className="w-3 h-3" /> {language === 'ar' ? 'غير نشط' : 'Inactive'}</>
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(bank)}
                                                    className="p-1 hover:bg-blue-100 rounded"
                                                    title={language === 'ar' ? 'تعديل' : 'Edit'}
                                                >
                                                    <Edit2 className="w-4 h-4 text-blue-600" />
                                                </button>
                                                <button
                                                    onClick={() => handleToggleStatus(bank.bankID)}
                                                    className="p-1 hover:bg-yellow-100 rounded"
                                                    title={language === 'ar' ? 'تغيير الحالة' : 'Toggle Status'}
                                                >
                                                    <Power className="w-4 h-4 text-yellow-600" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(bank.bankID)}
                                                    className="p-1 hover:bg-red-100 rounded"
                                                    title={language === 'ar' ? 'حذف' : 'Delete'}
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-600" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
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
                                    {editingBank
                                        ? (language === 'ar' ? 'تعديل بنك' : 'Edit Bank')
                                        : (language === 'ar' ? 'إضافة بنك' : 'Add Bank')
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
                                            {language === 'ar' ? 'اسم البنك' : 'Bank Name'} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.bankName}
                                            onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'رمز البنك' : 'Bank Code'}
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankCode}
                                            onChange={(e) => setFormData({ ...formData, bankCode: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'رمز السويفت' : 'Swift Code'}
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.swiftCode}
                                            onChange={(e) => setFormData({ ...formData, swiftCode: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'جهة الاتصال' : 'Contact Person'}
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.contactPerson}
                                            onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'الهاتف' : 'Phone'}
                                        </label>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {language === 'ar' ? 'الموقع الإلكتروني' : 'Website'}
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.website}
                                            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                            placeholder={language === 'ar' ? 'مثال: www.bank.com' : 'e.g. www.bank.com'}
                                            className="w-full border rounded p-2"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={formData.isActive}
                                                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                                className="w-4 h-4"
                                            />
                                            <span className="text-sm font-medium text-gray-700">
                                                {language === 'ar' ? 'نشط' : 'Active'}
                                            </span>
                                        </label>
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
                                            editingBank ? (language === 'ar' ? 'تحديث' : 'Update') : (language === 'ar' ? 'حفظ' : 'Save')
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

export default BanksManagement;
