
import React, { useState, useEffect } from 'react';
import {
    Building2, Plus, Edit2, Trash2, RefreshCw, X, Search,
    Power, Check, Wallet, Ban
} from 'lucide-react';
import {
    bankAccountsApi, banksApi, branchesApi, currenciesApi, accountsApi, costCentersApi,
    BankAccount, Bank, Branch, Currency, Account, CostCenter, CreateBankAccountData
} from '../lib/api';
import { toast } from './Toast';

interface BankAccountsManagementProps {
    language: 'ar' | 'en';
    isDarkMode: boolean;
    onClose: () => void;
}

const BankAccountsManagement: React.FC<BankAccountsManagementProps> = ({ language, isDarkMode, onClose }) => {
    // State for Data
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
    const [banks, setBanks] = useState<Bank[]>([]);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [glAccounts, setGlAccounts] = useState<Account[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);

    // State for UI
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterBankID, setFilterBankID] = useState<number | ''>('');
    const [showForm, setShowForm] = useState(false);
    const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);

    // Form Data
    const initialFormData: CreateBankAccountData = {
        bankID: 0,
        branchID: 0,
        accountName: '',
        accountNumber: '',
        iban: '',
        accountType: 1, // 1=Current, 2=Savings, etc.
        accountStatus: 1, // 1=Active
        gl_AccountID: 0,
        currencyID: 0,
        allowMultiCurrency: false,
        exchangeRatePolicy: 1,
        defaultCostCenter: undefined,
        exchangeDiffAccountID: undefined,
        openingBalance: 0,
        openingBalanceDate: new Date().toISOString().split('T')[0],
        openingBalanceVoucher: '',
        supportsChecks: false,
        supportsTransfers: true,
        supportsReconciliation: true,
        isHidden: false,
        notes: '',
        createdBy: 0,
        swiftCode: '',
        requireCheckApproval: false,
    };

    const [formData, setFormData] = useState<CreateBankAccountData>(initialFormData);

    // Load initial data
    useEffect(() => {
        loadInitialData();
        loadBankAccounts();
    }, []);

    const loadInitialData = async () => {
        try {
            const [banksData, branchesData, currenciesData, glAccountsData, costCentersData] = await Promise.all([
                banksApi.getAll(),
                branchesApi.getAll(),
                currenciesApi.getAll(),
                accountsApi.getAll(),
                costCentersApi.getAll()
            ]);
            setBanks(banksData);
            setBranches(branchesData);
            setCurrencies(currenciesData);
            setGlAccounts(glAccountsData);
            setCostCenters(costCentersData);
        } catch (error) {
            console.error('Error loading lookup data:', error);
            toast.error(language === 'ar' ? 'خطأ في تحميل البيانات المرجعية' : 'Error loading lookup data');
        }
    };

    const loadBankAccounts = async () => {
        setLoading(true);
        try {
            const data = await bankAccountsApi.getAll(filterBankID !== '' ? filterBankID : undefined);
            setBankAccounts(data);
        } catch (error) {
            console.error('Error loading bank accounts:', error);
            toast.error(language === 'ar' ? 'خطأ في تحميل حسابات البنوك' : 'Error loading bank accounts');
        } finally {
            setLoading(false);
        }
    };

    // Filter effect
    useEffect(() => {
        loadBankAccounts();
    }, [filterBankID]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Get User ID
            const userDataStr = localStorage.getItem('user');
            let userId = 1;
            if (userDataStr) {
                try {
                    const userData = JSON.parse(userDataStr);
                    userId = Number(userData.id) || 1;
                } catch { }
            }

            const dataToSend = {
                ...formData,
                createdBy: userId, // Ensure userId is set
            };

            // Basic Validation
            if (!dataToSend.bankID || !dataToSend.branchID || !dataToSend.accountName || !dataToSend.accountNumber || !dataToSend.gl_AccountID || !dataToSend.currencyID) {
                toast.error(language === 'ar' ? 'يرجى تعبئة جميع الحقول المطلوبة' : 'Please fill all required fields');
                setLoading(false);
                return;
            }

            if (editingAccount) {
                await bankAccountsApi.update(editingAccount.bankAccountID, {
                    ...dataToSend,
                    bankAccountID: editingAccount.bankAccountID,
                    modifiedBy: userId
                });
                toast.updateSuccess(language === 'ar' ? 'الحساب البنكي' : 'Bank Account');
            } else {
                await bankAccountsApi.create(dataToSend);
                toast.addSuccess(language === 'ar' ? 'الحساب البنكي' : 'Bank Account');
            }

            await loadBankAccounts();
            handleCloseForm();
        } catch (error: any) {
            console.error('Error saving bank account:', error);
            const msg = error?.message || (language === 'ar' ? 'خطأ في الحفظ' : 'Error saving');
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (account: BankAccount) => {
        setEditingAccount(account);
        setFormData({
            bankID: account.bankID,
            branchID: account.branchID,
            accountName: account.accountName,
            accountNumber: account.accountNumber,
            iban: account.iban || '',
            accountType: account.accountType,
            accountStatus: account.accountStatus,
            gl_AccountID: account.gl_AccountID,
            currencyID: account.currencyID,
            allowMultiCurrency: account.allowMultiCurrency,
            exchangeRatePolicy: account.exchangeRatePolicy,
            defaultCostCenter: account.defaultCostCenter,
            exchangeDiffAccountID: account.exchangeDiffAccountID,
            openingBalance: account.openingBalance,
            openingBalanceDate: account.openingBalanceDate.split('T')[0],
            openingBalanceVoucher: account.openingBalanceVoucher || '',
            supportsChecks: account.supportsChecks,
            supportsTransfers: account.supportsTransfers,
            supportsReconciliation: account.supportsReconciliation,
            isHidden: account.isHidden,
            notes: account.notes || '',
            createdBy: account.createdBy,
            swiftCode: account.swiftCode || '',
            requireCheckApproval: account.requireCheckApproval,
        });
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) return;

        try {
            await bankAccountsApi.delete(id);
            toast.deleteSuccess(language === 'ar' ? 'الحساب البنكي' : 'Bank Account');
            loadBankAccounts();
        } catch (error: any) {
            toast.error(error.message);
        }
    };

    const handleToggleStatus = async (id: number) => {
        try {
            await bankAccountsApi.toggleStatus(id);
            loadBankAccounts();
            toast.success(language === 'ar' ? 'تم تغيير الحالة بنجاح' : 'Status updated successfully');
        } catch (error: any) {
            toast.error(error.message);
        }
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingAccount(null);
        setFormData(initialFormData);
    };

    // Derived Data
    const filteredAccounts = bankAccounts.filter(acc =>
        acc.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.accountNumber.includes(searchTerm)
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className={`${isDarkMode ? 'bg-slate-800' : 'bg-white'} rounded-lg shadow-xl w-full max-w-7xl h-[95vh] flex flex-col transition-colors duration-300`}>
                {/* Header */}
                <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                    <div className="flex items-center gap-3">
                        <Wallet className="w-6 h-6 text-blue-600" />
                        <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                            {language === 'ar' ? 'إدارة الحسابات البنكية' : 'Bank Accounts Management'}
                        </h2>
                    </div>
                    <button onClick={onClose} className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-slate-700 text-slate-400 hover:text-white' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'}`}>
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Toolbar */}
                <div className={`p-4 border-b ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-gray-50 border-gray-200'} flex flex-wrap items-center gap-3`}>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        <Plus className="w-4 h-4" />
                        {language === 'ar' ? 'إضافة حساب' : 'Add Account'}
                    </button>

                    <div className={`flex items-center gap-2 border rounded px-3 py-2 ${isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'}`}>
                        <Building2 className={`w-4 h-4 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`} />
                        <select
                            value={filterBankID}
                            onChange={(e) => setFilterBankID(e.target.value ? Number(e.target.value) : '')}
                            className={`bg-transparent outline-none text-sm min-w-[150px] ${isDarkMode ? 'text-white' : 'text-gray-900'} [&>option]:text-black`}
                        >
                            <option value="">{language === 'ar' ? 'الكل (البنوك)' : 'All Banks'}</option>
                            {banks.map(bank => (
                                <option key={bank.bankID} value={bank.bankID}>{bank.bankName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="relative flex-1 max-w-md">
                        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-slate-400' : 'text-gray-400'}`} />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={language === 'ar' ? 'بحث عن حساب...' : 'Search accounts...'}
                            className={`w-full pl-10 pr-4 py-2 border rounded ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-white border-gray-300 text-gray-900'}`}
                        />
                    </div>
                </div>

                {/* Main Content - List */}
                <div className="flex-1 overflow-auto p-4">
                    <table className="w-full min-w-[800px] border-collapse">
                        <thead className={`${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'} sticky top-0`}>
                            <tr>
                                <th className={`p-3 text-start text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-gray-600'}`}>{language === 'ar' ? 'اسم الحساب / الرقم' : 'Account Name / Number'}</th>
                                <th className={`p-3 text-start text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-gray-600'}`}>{language === 'ar' ? 'البنك' : 'Bank'}</th>
                                <th className={`p-3 text-start text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-gray-600'}`}>{language === 'ar' ? 'العملة' : 'Currency'}</th>
                                <th className={`p-3 text-start text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-gray-600'}`}>{language === 'ar' ? 'الرصيد الحالي' : 'Current Balance'}</th>
                                <th className={`p-3 text-start text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-gray-600'}`}>{language === 'ar' ? 'الحالة' : 'Status'}</th>
                                <th className={`p-3 text-start text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-gray-600'}`}>{language === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${isDarkMode ? 'divide-slate-700' : 'divide-gray-200'}`}>
                            {filteredAccounts.map(account => {
                                const bank = banks.find(b => b.bankID === account.bankID);
                                const currency = currencies.find(c => c.id === account.currencyID);
                                return (
                                    <tr key={account.bankAccountID} className={`${isDarkMode ? 'hover:bg-slate-700/50' : 'hover:bg-gray-50'}`}>
                                        <td className="p-3">
                                            <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{account.accountName}</div>
                                            <div className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>{account.accountNumber}</div>
                                        </td>
                                        <td className={`p-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>{bank?.bankName || '-'}</td>
                                        <td className={`p-3 text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>{currency?.currencyShorcut || currency?.currencyName || '-'}</td>
                                        <td className={`p-3 text-sm font-semibold ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                                            {account.currentBalance.toLocaleString()} {currency?.currencyShorcut}
                                        </td>
                                        <td className="p-3">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${account.accountStatus === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {account.accountStatus === 1 ? (
                                                    <><Check className="w-3 h-3" /> {language === 'ar' ? 'نشط' : 'Active'}</>
                                                ) : (
                                                    <><Ban className="w-3 h-3" /> {language === 'ar' ? 'متوقف' : 'Inactive'}</>
                                                )}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleEdit(account)} className={`p-1 rounded ${isDarkMode ? 'hover:bg-slate-700 text-blue-400' : 'hover:bg-blue-100 text-blue-600'}`} title={language === 'ar' ? 'تعديل' : 'Edit'}>
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleToggleStatus(account.bankAccountID)} className={`p-1 rounded ${isDarkMode ? 'hover:bg-slate-700 text-yellow-400' : 'hover:bg-yellow-100 text-yellow-600'}`} title={language === 'ar' ? 'تغيير الحالة' : 'Toggle Status'}>
                                                    <Power className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(account.bankAccountID)} className={`p-1 rounded ${isDarkMode ? 'hover:bg-slate-700 text-red-400' : 'hover:bg-red-100 text-red-600'}`} title={language === 'ar' ? 'حذف' : 'Delete'}>
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredAccounts.length === 0 && (
                                <tr>
                                    <td colSpan={6} className={`p-8 text-center ${isDarkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                                        {language === 'ar' ? 'لا توجد حسابات بنكية' : 'No bank accounts found'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
                    <div className={`${isDarkMode ? 'bg-slate-800' : 'bg-white'} rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-auto flex flex-col`}>
                        <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                            <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {editingAccount
                                    ? (language === 'ar' ? 'تعديل حساب بنكي' : 'Edit Bank Account')
                                    : (language === 'ar' ? 'إضافة حساب بنكي جديد' : 'Add New Bank Account')}
                            </h3>
                            <button onClick={handleCloseForm} className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Section 1: Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'اسم الحساب' : 'Account Name'} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.accountName}
                                        onChange={e => setFormData({ ...formData, accountName: e.target.value })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    />
                                </div>
                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'رقم الحساب' : 'Account Number'} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.accountNumber}
                                        onChange={e => setFormData({ ...formData, accountNumber: e.target.value })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'البنك' : 'Bank'} <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={formData.bankID}
                                        onChange={e => setFormData({ ...formData, bankID: Number(e.target.value) })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    >
                                        <option value="">{language === 'ar' ? 'اختر البنك' : 'Select Bank'}</option>
                                        {banks.map(b => (
                                            <option key={b.bankID} value={b.bankID}>{b.bankName}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'الفرع' : 'Branch'} <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={formData.branchID}
                                        onChange={e => setFormData({ ...formData, branchID: Number(e.target.value) })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    >
                                        <option value="">{language === 'ar' ? 'اختر الفرع' : 'Select Branch'}</option>
                                        {branches.map(b => (
                                            <option key={b.branchId} value={b.branchId}>{b.branchName}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>IBAN</label>
                                    <input
                                        type="text"
                                        value={formData.iban || ''}
                                        onChange={e => setFormData({ ...formData, iban: e.target.value })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>Swift Code</label>
                                    <input
                                        type="text"
                                        value={formData.swiftCode || ''}
                                        onChange={e => setFormData({ ...formData, swiftCode: e.target.value })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'حالة الحساب' : 'Account Status'}
                                    </label>
                                    <select
                                        value={formData.accountStatus}
                                        onChange={e => setFormData({ ...formData, accountStatus: Number(e.target.value) })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    >
                                        <option value={1}>{language === 'ar' ? 'مفعل' : 'Active'}</option>
                                        <option value={2}>{language === 'ar' ? 'موقوف' : 'Inactive'}</option>
                                    </select>
                                </div>
                            </div>

                            <hr />

                            {/* Section 2: Financial Settings */}
                            {/* Section 2: Financial Settings */
                            /* Note: This logic assumes similar pattern for other inputs - replaced in bulk for brevity but needs careful check in real usage. 
                               For this tool call I will update the remaining inputs generically in subsequent chunks or apply a pattern if possible. 
                               Since multi_replace doesn't support regex well for "all inputs", I'll target the remaining blocks.
                            */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'العملة' : 'Currency'} <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={formData.currencyID}
                                        onChange={e => setFormData({ ...formData, currencyID: Number(e.target.value) })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'} disabled:opacity-50`}
                                        disabled={!!editingAccount?.hasTransactions}
                                    >
                                        <option value="">{language === 'ar' ? 'اختر العملة' : 'Select Currency'}</option>
                                        {currencies.map(c => (
                                            <option key={c.id} value={c.id}>{c.currencyName} ({c.currencyShorcut})</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'الحساب المحاسبي' : 'GL Account'} <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={formData.gl_AccountID}
                                        onChange={e => setFormData({ ...formData, gl_AccountID: Number(e.target.value) })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'} disabled:opacity-50`}
                                        disabled={!!editingAccount?.hasTransactions}
                                    >
                                        <option value="">{language === 'ar' ? 'اختر الحساب' : 'Select GL Account'}</option>
                                        {glAccounts.filter(a => a.accType === 1).map(a => (
                                            <option key={a.accId} value={a.accId}>{a.accCode} - {a.accName}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'مركز التكلفة الافتراضي' : 'Default Cost Center'}
                                    </label>
                                    <select
                                        value={formData.defaultCostCenter || ''}
                                        onChange={e => setFormData({ ...formData, defaultCostCenter: e.target.value ? Number(e.target.value) : undefined })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    >
                                        <option value="">{language === 'ar' ? 'لا يوجد' : 'None'}</option>
                                        {costCenters.map(cc => (
                                            <option key={cc.costCenterId} value={cc.costCenterId}>{cc.costCenterName}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'الرصيد الافتتاحي' : 'Opening Balance'}
                                    </label>
                                    <input
                                        type="number"
                                        disabled={!!editingAccount}
                                        value={formData.openingBalance}
                                        onChange={e => setFormData({ ...formData, openingBalance: Number(e.target.value) })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'} disabled:opacity-50`}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        {language === 'ar' ? 'تاريخ الرصيد الافتتاحي' : 'Opening Balance Date'}
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.openingBalanceDate}
                                        onChange={e => setFormData({ ...formData, openingBalanceDate: e.target.value })}
                                        className={`w-full border rounded p-2 ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                                    />
                                </div>
                            </div>

                            <hr className={`${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`} />

                            {/* Section 3: Options */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={formData.supportsChecks}
                                        onChange={e => setFormData(prev => ({
                                            ...prev,
                                            supportsChecks: e.target.checked,
                                            requireCheckApproval: e.target.checked ? prev.requireCheckApproval : false
                                        }))}
                                        className="w-4 h-4 rounded text-blue-600"
                                    />
                                    <span className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>{language === 'ar' ? 'يدعم الشيكات' : 'Supports Checks'}</span>
                                </label>

                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={formData.supportsTransfers}
                                        onChange={e => setFormData({ ...formData, supportsTransfers: e.target.checked })}
                                        className="w-4 h-4 rounded text-blue-600"
                                    />
                                    <span className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>{language === 'ar' ? 'يدعم التحويلات' : 'Supports Transfers'}</span>
                                </label>

                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={formData.supportsReconciliation}
                                        onChange={e => setFormData({ ...formData, supportsReconciliation: e.target.checked })}
                                        className="w-4 h-4 rounded text-blue-600"
                                    />
                                    <span className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>{language === 'ar' ? 'يدعم التسوية' : 'Supports Reconciliation'}</span>
                                </label>

                                <label className={`flex items-center gap-2 ${!formData.supportsChecks ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                    <input
                                        type="checkbox"
                                        checked={formData.requireCheckApproval}
                                        disabled={!formData.supportsChecks}
                                        onChange={e => setFormData({ ...formData, requireCheckApproval: e.target.checked })}
                                        className="w-4 h-4 rounded text-blue-600 disabled:cursor-not-allowed"
                                    />
                                    <span className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>{language === 'ar' ? 'موافقة الشيكات' : 'Check Approval'}</span>
                                </label>
                            </div>

                            <div className={`flex items-center gap-2 mt-4 p-3 rounded ${isDarkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                                <input
                                    type="checkbox"
                                    checked={formData.isHidden}
                                    onChange={e => setFormData({ ...formData, isHidden: e.target.checked })}
                                    className="w-4 h-4 rounded text-red-600"
                                />
                                <span className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>{language === 'ar' ? 'إخفاء الحساب من القوائم' : 'Hide Account from Lists'}</span>
                            </div>

                            <div className={`flex justify-end gap-3 pt-6 border-t mt-4 ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                                <button
                                    type="button"
                                    onClick={handleCloseForm}
                                    className={`px-4 py-2 border rounded ${isDarkMode ? 'border-slate-600 hover:bg-slate-700 text-white' : 'hover:bg-gray-50'}`}
                                >
                                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                                >
                                    {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
                                    {editingAccount
                                        ? (language === 'ar' ? 'تحديث الحساب' : 'Update Account')
                                        : (language === 'ar' ? 'حفظ الحساب' : 'Save Account')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BankAccountsManagement;
