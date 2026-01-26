import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, Save, X, Printer, FileSpreadsheet, 
  ChevronRight, ChevronDown, ChevronLeft, ChevronFirst, ChevronLast,
  Folder, FolderOpen, Loader2, AlertCircle, CheckCircle, FolderTree
} from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { accountsApi, ApiAccount, CreateAccountData, accountGroupsApi, AccountGroup, CreateAccountGroupData, taxSetupsApi, TaxSetup, currenciesApi, Currency } from '../lib/api';
import { toast } from './Toast';

interface Account {
  id: number;
  serialNumber: number;
  accountCode: string;
  descriptionAr: string;
  descriptionEn: string;
  accountType: 'رئيسي' | 'فرعي';
  parentAccountId?: number;
  parentAccountName?: string;
  forceBranch: boolean;
  branchId?: number;
  branchName?: string;
  forceCostCenter: boolean;
  costCenterId?: number;
  costCenterName?: string;
  linkToGroup: boolean;
  groupId?: number;
  groupName?: string;
  currency: string;
  currencyId?: number;
  currencyName?: string;
  multiCurrency: boolean;
  accountNature: 'مدين' | 'دائن';
  taxable: boolean;
  taxSetupId?: number;
  taxSetupName?: string;
  classification: string;
  stopAccount: boolean;
  note?: string;
  dateAdded?: string;
  accountCreator?: string;
  lastModifiedDate?: string;
  accountModifier?: string;
  accountRate?: number;
  modificationCount?: number;
  children?: Account[];
  childCount?: number;
}

interface FinancialChartOfAccountsProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function FinancialChartOfAccounts({ language, isDarkMode, onClose }: FinancialChartOfAccountsProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [apiAccounts, setApiAccounts] = useState<ApiAccount[]>([]); // الحسابات الخام من API
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filteredAccounts, setFilteredAccounts] = useState<Account[]>([]);
  
  // Account Groups Management
  const [accountGroups, setAccountGroups] = useState<AccountGroup[]>([]);
  const [showGroupsDialog, setShowGroupsDialog] = useState(false);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [editingGroup, setEditingGroup] = useState<AccountGroup | null>(null);
  const [groupFormData, setGroupFormData] = useState({ groupName: '', description: '' });
  const [groupSaving, setGroupSaving] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<AccountGroup | null>(null);
  
  // Tax Setups Management
  const [taxSetups, setTaxSetups] = useState<TaxSetup[]>([]);
  const [taxSetupsLoading, setTaxSetupsLoading] = useState(false);
  
  // Currencies Management
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [currenciesLoading, setCurrenciesLoading] = useState(false);

  const [formData, setFormData] = useState<Partial<Account>>({
    serialNumber: 0,
    accountCode: '',
    descriptionAr: '',
    descriptionEn: '',
    accountType: 'رئيسي',
    parentAccountId: undefined,
    forceBranch: false,
    branchId: undefined,
    forceCostCenter: false,
    costCenterId: undefined,
    linkToGroup: false,
    groupId: undefined,
    currency: 'SAR',
    currencyId: undefined,
    currencyName: undefined,
    multiCurrency: false,
    accountNature: 'دائن',
    taxable: false,
    taxSetupId: undefined,
    classification: 'الأصول',
    stopAccount: false,
    note: '',
  });

  const isRTL = language === 'ar';

  // تحويل ApiAccount إلى Account (بدون استدعاء متكرر للأطفال)
  const convertApiAccountToAccount = (apiAccount: ApiAccount, allAccounts: ApiAccount[]): Account => {
    const parentAccount = apiAccount.accParent > 0 
      ? allAccounts.find(acc => acc.accId === apiAccount.accParent)
      : null;

    return {
      id: apiAccount.accId,
      serialNumber: apiAccount.accId,
      accountCode: String(apiAccount.accCode),
      descriptionAr: apiAccount.accName,
      descriptionEn: apiAccount.accName2,
      accountType: apiAccount.accType === 0 ? 'رئيسي' : 'فرعي',
      parentAccountId: apiAccount.accParent > 0 ? apiAccount.accParent : undefined,
      parentAccountName: parentAccount ? parentAccount.accName : undefined,
      forceBranch: false, // TODO: من API إذا كان متوفراً
      branchId: undefined,
      branchName: undefined,
      forceCostCenter: false, // TODO: من API إذا كان متوفراً
      costCenterId: undefined,
      costCenterName: undefined,
      linkToGroup: apiAccount.isLinkWithGroup || false,
      groupId: apiAccount.groupId ? apiAccount.groupId : undefined,
      groupName: undefined,
      currency: 'SAR', // سيتم تحديثه من قائمة العملات
      currencyId: apiAccount.currencyId || undefined,
      currencyName: undefined, // سيتم تحديثه من قائمة العملات عند التحميل
      multiCurrency: apiAccount.isMultiCurrency || false,
      accountNature: apiAccount.accDmType === 0 ? 'مدين' : 'دائن',
      taxable: apiAccount.isTaxable || false,
      taxSetupId: undefined, // TODO: من API إذا كان متوفراً
      classification: String(apiAccount.accountCategory),
      stopAccount: apiAccount.accStopped || false,
      note: apiAccount.accNote ?? undefined,
      dateAdded: apiAccount.addDate ? new Date(apiAccount.addDate).toLocaleDateString('ar-SA') : undefined,
      accountCreator: String(apiAccount.addUser),
      lastModifiedDate: apiAccount.editDate ? new Date(apiAccount.editDate).toLocaleDateString('ar-SA') : undefined,
      accountModifier: apiAccount.editUser ? String(apiAccount.editUser) : undefined,
      accountRate: undefined,
      modificationCount: apiAccount.numOfEdit || undefined,
      children: undefined, // سيتم تعبئتها في buildAccountTree
      childCount: 0, // سيتم تحديثها في buildAccountTree
    };
  };

  // بناء الشجرة الهرمية
  const buildAccountTree = (apiAccounts: ApiAccount[]): Account[] => {
    const accountMap = new Map<number, Account>();
    const rootAccounts: Account[] = [];
    const processedIds = new Set<number>(); // لمنع الحلقات الدائرية

    // تحويل جميع الحسابات (بدون الأطفال)
    apiAccounts.forEach(apiAcc => {
      accountMap.set(apiAcc.accId, convertApiAccountToAccount(apiAcc, apiAccounts));
    });

    // بناء الشجرة وربط الأطفال بالآباء
    apiAccounts.forEach(apiAcc => {
      const account = accountMap.get(apiAcc.accId);
      if (!account) return;

      // منع الحلقات الدائرية
      if (processedIds.has(apiAcc.accId)) {
        console.warn(`Circular reference detected for account ${apiAcc.accId}`);
        return;
      }
      processedIds.add(apiAcc.accId);

      if (apiAcc.accParent === 0 || !apiAcc.accParent || apiAcc.accParent === apiAcc.accId) {
        // حساب جذري (لا أب له) أو يشير إلى نفسه
        rootAccounts.push(account);
      } else {
        const parent = accountMap.get(apiAcc.accParent);
        if (parent) {
          // منع إضافة الحساب كطفل لنفسه
          if (parent.id === account.id) {
            console.warn(`Account ${apiAcc.accId} cannot be its own parent`);
            rootAccounts.push(account);
            return;
          }

          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(account);
          parent.childCount = (parent.childCount || 0) + 1;
        } else {
          // إذا لم يتم العثور على الأب، أضفه كحساب جذري
          rootAccounts.push(account);
        }
      }
    });

    return rootAccounts;
  };

  // جلب البيانات من API
  useEffect(() => {
    const loadAccounts = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError(isRTL ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.' : 'Please login first. Token not found.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const apiAccountsData = await accountsApi.getAll();
        const accountTree = buildAccountTree(apiAccountsData);
        
        setApiAccounts(apiAccountsData); // حفظ الحسابات الخام
        setAccounts(accountTree);
        setFilteredAccounts(accountTree);
        
        if (accountTree.length > 0) {
          setSelectedAccount(accountTree[0]);
          setCurrentIndex(0);
          loadAccountToForm(accountTree[0]);
        }
      } catch (e: any) {
        console.error('Error loading accounts:', e);
        let errorMsg = e?.message || (isRTL ? 'فشل في جلب الحسابات من الخادم' : 'Failed to load accounts from server');
        
        if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
          errorMsg = isRTL 
            ? 'خطأ في المصادقة (401). التوكن منتهي الصلاحية أو غير صالح. يرجى تسجيل الدخول مرة أخرى.'
            : 'Authentication error (401). Token expired or invalid. Please login again.';
        }
        
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    loadAccounts();
  }, [isRTL]);

  // جلب الضرائب عند تحميل المكون
  useEffect(() => {
    const loadTaxSetups = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        return;
      }
      setTaxSetupsLoading(true);
      try {
        const data = await taxSetupsApi.getAll();
        setTaxSetups(data);
        console.log('✅ Tax setups loaded successfully for FinancialChartOfAccounts:', data);
      } catch (e: any) {
        console.error('Error loading tax setups for FinancialChartOfAccounts:', e);
      } finally {
        setTaxSetupsLoading(false);
      }
    };
    loadTaxSetups();
  }, []);

  // جعل البيانات متاحة من console للاختبار
  // useEffect(() => {
  //   if (typeof window !== 'undefined') {
  //     (window as any).debugFinancialChart = {
  //       formData,
  //       selectedAccount,
  //       accounts,
  //       apiAccounts,
  //       testUpdate: async () => {
  //         if (selectedAccount) {
  //           console.log('🧪 اختبار التحديث للحساب:', selectedAccount.id);
  //           console.log('📋 البيانات الحالية:', formData);
  //           const { testAccountUpdate } = await import('../lib/api');
  //           return await testAccountUpdate(selectedAccount.id);
  //         } else {
  //           console.error('❌ لا يوجد حساب محدد');
  //           return null;
  //         }
  //       },
  //       // testGet: async () => {
  //       //   if (selectedAccount) {
  //       //     console.log('🧪 اختبار الجلب للحساب:', selectedAccount.id);
  //       //     const { testAccountGet } = await import('../lib/api');
  //       //     return await testAccountGet(selectedAccount.id);
  //       //   } else {
  //       //     console.error('❌ لا يوجد حساب محدد');
  //       //     return null;
  //       //   }
  //       // },
  //     };
  //     console.log('✅ بيانات FinancialChartOfAccounts متاحة من console!');
  //     console.log('💡 استخدم: window.debugFinancialChart.formData لرؤية البيانات الحالية');
  //     console.log('💡 استخدم: window.debugFinancialChart.testUpdate() لاختبار التحديث');
  //     console.log('💡 استخدم: window.debugFinancialChart.testGet() لاختبار الجلب');
  //   }
  // }, [formData, selectedAccount, accounts, apiAccounts]);

  // جلب العملات عند تحميل المكون
  useEffect(() => {
    const loadCurrencies = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        console.warn('⚠️ No auth token found, cannot load currencies');
        return;
      }
      setCurrenciesLoading(true);
      try {
        const data = await currenciesApi.getAll();
        setCurrencies(data);
        console.log('✅ Currencies loaded successfully for FinancialChartOfAccounts:', data);
        console.log('📊 Total currencies:', data.length);
      } catch (e: any) {
        console.error('❌ Error loading currencies for FinancialChartOfAccounts:', e);
        setError(isRTL ? 'فشل تحميل العملات' : 'Failed to load currencies');
      } finally {
        setCurrenciesLoading(false);
      }
    };
    loadCurrencies();
  }, []);

  // جلب مجموعات الحسابات عند فتح dialog
  useEffect(() => {
    if (showGroupsDialog) {
      const loadGroups = async () => {
        setGroupsLoading(true);
        try {
          const token = localStorage.getItem('auth_token');
          if (!token) {
            setError(isRTL ? 'غير مصرح. يرجى تسجيل الدخول.' : 'Unauthorized. Please login.');
            setShowGroupsDialog(false);
            return;
          }

          const groups = await accountGroupsApi.getAll();
          setAccountGroups(groups);
        } catch (e: any) {
          console.error('Error loading account groups:', e);
          setError(e?.message || (isRTL ? 'فشل جلب مجموعات الحسابات' : 'Failed to load account groups'));
        } finally {
          setGroupsLoading(false);
        }
      };
      loadGroups();
    }
  }, [showGroupsDialog, isRTL]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = filterAccounts(accounts, searchTerm);
      setFilteredAccounts(filtered);
    } else {
      setFilteredAccounts(accounts);
    }
  }, [searchTerm, accounts]);

  const filterAccounts = (accounts: Account[], term: string): Account[] => {
    const results: Account[] = [];
    const lowerTerm = term.toLowerCase();

    const searchInAccount = (acc: Account): boolean => {
      return (
        acc.accountCode.toLowerCase().includes(lowerTerm) ||
        acc.descriptionAr.toLowerCase().includes(lowerTerm) ||
        acc.descriptionEn.toLowerCase().includes(lowerTerm)
      );
    };

    const addAccount = (acc: Account) => {
      if (searchInAccount(acc)) {
        results.push(acc);
      }
      if (acc.children) {
        acc.children.forEach(addAccount);
      }
    };

    accounts.forEach(addAccount);
    return results;
  };

  const getAllAccountsFlat = (accounts: Account[]): Account[] => {
    const result: Account[] = [];
    const traverse = (accs: Account[]) => {
      accs.forEach(acc => {
        result.push(acc);
        if (acc.children) {
          traverse(acc.children);
        }
      });
    };
    traverse(accounts);
    return result;
  };

  const toggleNode = (accountId: number) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(accountId)) {
      newExpanded.delete(accountId);
    } else {
      newExpanded.add(accountId);
    }
    setExpandedNodes(newExpanded);
  };

  const handleAccountSelect = (account: Account) => {
    setSelectedAccount(account);
    setIsEditing(false);
    loadAccountToForm(account);
    const allAccounts = getAllAccountsFlat(accounts);
    const index = allAccounts.findIndex(a => a.id === account.id);
    if (index !== -1) {
      setCurrentIndex(index);
    }
  };

  const loadAccountToForm = (account: Account) => {
    setFormData({
      serialNumber: account.serialNumber,
      accountCode: account.accountCode,
      descriptionAr: account.descriptionAr,
      descriptionEn: account.descriptionEn,
      accountType: account.accountType,
      parentAccountId: account.parentAccountId,
      forceBranch: account.forceBranch,
      branchId: account.branchId,
      forceCostCenter: account.forceCostCenter,
      costCenterId: account.costCenterId,
      linkToGroup: account.linkToGroup,
      groupId: account.groupId,
      currency: account.currency,
      currencyId: account.currencyId,
      currencyName: account.currencyName,
      multiCurrency: account.multiCurrency,
      accountNature: account.accountNature,
      taxable: account.taxable,
      classification: account.classification,
      stopAccount: account.stopAccount,
      note: account.note,
    });
  };

  const handleNew = () => {
    setIsEditing(true);
    setSelectedAccount(null);
    setFormData({
      serialNumber: accounts.length + 1,
      accountCode: '',
      descriptionAr: '',
      descriptionEn: '',
      accountType: 'رئيسي',
      parentAccountId: undefined,
      forceBranch: false,
      branchId: undefined,
      forceCostCenter: false,
      costCenterId: undefined,
      linkToGroup: false,
      groupId: undefined,
      currency: 'SAR',
      currencyId: undefined,
      currencyName: undefined,
      multiCurrency: false,
      accountNature: 'دائن',
      taxable: false,
      classification: 'الأصول',
      stopAccount: false,
      note: '',
    });
    setError(null);
    setSuccess(null);
  };

  const handleSave = async () => {
    if (!formData.accountCode || !formData.descriptionAr || !formData.descriptionEn) {
      setError(isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // الحصول على taxType من taxSetup المختار
      const selectedTaxSetup = formData.taxSetupId 
        ? taxSetups.find(t => t.taxSetupId === formData.taxSetupId)
        : null;
      
      const accountData: CreateAccountData = {
        accCode: parseInt(formData.accountCode) || 0,
        accName: formData.descriptionAr?.trim() || '',
        accName2: formData.descriptionEn?.trim() || '',
        accType: formData.accountType === 'رئيسي' ? 0 : 1,
        accParent: formData.parentAccountId || 0,
        accDmType: formData.accountNature === 'مدين' ? 0 : 1,
        accNote: formData.note || null,
        accStopped: formData.stopAccount || false,
        accStoppedType: 0, // 0 = غير متوقف
        reasonsStop: null,
        accountCategory: formData.classification ? parseInt(formData.classification) : 0,
        isBranchRequired: formData.forceBranch || false,
        isCostCenterRequired: formData.forceCostCenter || false,
        costCenterId: formData.costCenterId || 0,
        dtpFrom: null,
        dtpTo: null,
        isLinkWithGroup: formData.linkToGroup || false,
        groupId: formData.groupId || null,
        currencyId: formData.currencyId || 0,
        isMultiCurrency: formData.multiCurrency || false,
        isTaxable: formData.taxable || false,
        taxType: selectedTaxSetup?.taxType || null,
      };

      console.log('📤 Sending account data:', JSON.stringify(accountData, null, 2));
      console.log('📤 Selected account ID:', selectedAccount?.id);

      if (selectedAccount) {
        // تحديث حساب موجود
        await accountsApi.update(selectedAccount.id, accountData);
        setSuccess(isRTL ? 'تم التحديث بنجاح' : 'Updated successfully');
        toast.updateSuccess(isRTL ? 'الحساب' : 'Account');
      } else {
        // إنشاء حساب جديد
        await accountsApi.create(accountData);
        setSuccess(isRTL ? 'تم الحفظ بنجاح' : 'Saved successfully');
        toast.addSuccess(isRTL ? 'الحساب' : 'Account');
      }
      
      setIsEditing(false);
      
      // إعادة تحميل البيانات
      const apiAccountsData = await accountsApi.getAll();
      const accountTree = buildAccountTree(apiAccountsData);
      setApiAccounts(apiAccountsData); // حفظ الحسابات الخام
      setAccounts(accountTree);
      setFilteredAccounts(accountTree);
      
      // إعادة تحديد الحساب إذا كان موجوداً
      if (selectedAccount) {
        const updatedAccount = getAllAccountsFlat(accountTree).find(a => a.id === selectedAccount.id);
        if (updatedAccount) {
          setSelectedAccount(updatedAccount);
          loadAccountToForm(updatedAccount);
        }
      }
    } catch (err: any) {
      console.error('Error saving account:', err);
      setError(err.message || (isRTL ? 'حدث خطأ أثناء الحفظ' : 'Error saving'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = () => {
    if (selectedAccount) {
      setIsEditing(true);
      setError(null);
      setSuccess(null);
    }
  };

  const handleDeleteClick = () => {
    if (selectedAccount) {
      setAccountToDelete(selectedAccount);
    }
  };

  // Account Groups Management Functions
  const handleOpenGroupsDialog = () => {
    setShowGroupsDialog(true);
    setEditingGroup(null);
    setGroupFormData({ groupName: '', description: '' });
    setError(null);
  };

  const handleGroupSelect = (groupId: number) => {
    const selectedGroup = accountGroups.find(g => g.groupId === groupId);
    if (selectedGroup) {
      setFormData({ ...formData, groupId: groupId, groupName: selectedGroup.groupName });
      setShowGroupsDialog(false);
    }
  };

  const handleGroupEdit = (group: AccountGroup) => {
    setEditingGroup(group);
    setGroupFormData({ groupName: group.groupName, description: group.description || '' });
  };

  const handleGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupFormData.groupName.trim()) {
      setError(isRTL ? 'اسم المجموعة مطلوب' : 'Group name is required');
      return;
    }

    setGroupSaving(true);
    setError(null);

    try {
      if (editingGroup) {
        await accountGroupsApi.update(editingGroup.groupId, groupFormData);
      } else {
        await accountGroupsApi.create(groupFormData);
      }

      // إعادة جلب المجموعات
      const groups = await accountGroupsApi.getAll();
      setAccountGroups(groups);
      setEditingGroup(null);
      setGroupFormData({ groupName: '', description: '' });
      setSuccess(isRTL ? 'تم الحفظ بنجاح' : 'Saved successfully');
    } catch (err: any) {
      console.error('Error saving group:', err);
      setError(err.message || (isRTL ? 'حدث خطأ أثناء الحفظ' : 'Error saving'));
    } finally {
      setGroupSaving(false);
    }
  };

  const handleGroupDelete = async () => {
    if (!groupToDelete) return;

    try {
      await accountGroupsApi.delete(groupToDelete.groupId);
      const groups = await accountGroupsApi.getAll();
      setAccountGroups(groups);
      setGroupToDelete(null);
      toast.deleteSuccess(isRTL ? 'مجموعة الحسابات' : 'Account Group');
      setSuccess(isRTL ? 'تم الحذف بنجاح' : 'Deleted successfully');
    } catch (err: any) {
      console.error('Error deleting group:', err);
      setError(err.message || (isRTL ? 'حدث خطأ أثناء الحذف' : 'Error deleting'));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!accountToDelete) return;

    setDeleting(accountToDelete.id);
    setError(null);

    try {
      await accountsApi.delete(accountToDelete.id);
      toast.deleteSuccess(isRTL ? 'الحساب' : 'Account');

      // إعادة تحميل البيانات من API
      const apiAccountsData = await accountsApi.getAll();
      const accountTree = buildAccountTree(apiAccountsData);
      setApiAccounts(apiAccountsData); // حفظ الحسابات الخام
      setAccounts(accountTree);
      setFilteredAccounts(accountTree);

      if (selectedAccount?.id === accountToDelete.id) {
        setSelectedAccount(null);
        setFormData({
          serialNumber: 0,
          accountCode: '',
          descriptionAr: '',
          descriptionEn: '',
          accountType: 'رئيسي',
        });
      } else {
        // إعادة تحديد الحساب المحدد
        const updatedAccount = getAllAccountsFlat(accountTree).find(a => a.id === selectedAccount?.id);
        if (updatedAccount) {
          setSelectedAccount(updatedAccount);
          loadAccountToForm(updatedAccount);
        }
      }

      setSuccess(isRTL ? 'تم الحذف بنجاح' : 'Deleted successfully');
      setAccountToDelete(null);
    } catch (err: any) {
      console.error('Error deleting account:', err);
      setError(err.message || (isRTL ? 'حدث خطأ أثناء الحذف' : 'Error deleting'));
    } finally {
      setDeleting(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleImportExcel = () => {
    // TODO: تنفيذ استيراد من Excel
    alert(isRTL ? 'ميزة الاستيراد من Excel قيد التطوير' : 'Excel import feature is under development');
  };

  const navigateAccount = (direction: 'first' | 'prev' | 'next' | 'last') => {
    const allAccounts = getAllAccountsFlat(accounts);
    if (allAccounts.length === 0) return;

    let newIndex = currentIndex;
    switch (direction) {
      case 'first':
        newIndex = 0;
        break;
      case 'prev':
        newIndex = Math.max(0, currentIndex - 1);
        break;
      case 'next':
        newIndex = Math.min(allAccounts.length - 1, currentIndex + 1);
        break;
      case 'last':
        newIndex = allAccounts.length - 1;
        break;
    }

    if (newIndex !== currentIndex && allAccounts[newIndex]) {
      handleAccountSelect(allAccounts[newIndex]);
    }
  };

  const renderAccountTree = (accounts: Account[], depth: number = 0): React.ReactNode => {
    return accounts.map(account => {
      const hasChildren = account.children && account.children.length > 0;
      const isExpanded = expandedNodes.has(account.id);
      const isSelected = selectedAccount?.id === account.id;

      return (
        <div key={account.id}>
          <div
            className={`
              flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all
              ${isSelected 
                ? isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-900'
                : isDarkMode ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-gray-100 text-gray-700'
              }
            `}
            style={{ marginRight: `${depth * 1.5}rem` }}
            onClick={() => handleAccountSelect(account)}
          >
            {hasChildren ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleNode(account.id);
                }}
                className="p-1 hover:bg-white/10 rounded"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            ) : (
              <div className="w-6" />
            )}
            {isExpanded ? (
              <FolderOpen className="w-4 h-4" />
            ) : (
              <Folder className="w-4 h-4" />
            )}
            <span className="text-sm font-medium flex-1">
              ({account.accountCode}) {account.descriptionAr}
            </span>
            {account.childCount && account.childCount > 0 && (
              <span className="text-xs opacity-70">
                {account.childCount}
              </span>
            )}
          </div>
          {hasChildren && isExpanded && account.children && (
            <div className="mt-1">
              {renderAccountTree(account.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  const allAccounts = getAllAccountsFlat(accounts);
  const currentAccountInfo = allAccounts[currentIndex];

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
        className={`${isDarkMode ? 'bg-slate-900' : 'bg-white'} rounded-2xl shadow-2xl max-w-[95vw] w-full max-h-[95vh] overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                <FolderTree className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">
                  {isRTL ? 'الدليل المالي' : 'Financial Chart of Accounts'}
                </h2>
                <p className="text-sm opacity-90 mt-1">
                  {isRTL
                    ? 'إدارة شجرة الحسابات المحاسبية في نظام KAYAN ERP'
                    : 'Manage accounting chart of accounts in KAYAN ERP system'}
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

      {/* Toolbar */}
      <div className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border-b px-4 py-2 flex items-center gap-2 flex-wrap`}>
        <div className="flex items-center gap-2 flex-1">
          <div className={`relative flex-1 max-w-xs ${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'} rounded-lg`}>
            <Search className={`absolute ${isRTL ? 'right' : 'left'}-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isRTL ? 'بحث...' : 'Search...'}
              className={`w-full ${isRTL ? 'pr-10' : 'pl-10'} py-2 ${isDarkMode ? 'bg-slate-700 text-white placeholder-slate-400' : 'bg-gray-100 text-gray-900 placeholder-gray-500'} rounded-lg border-0 focus:ring-2 focus:ring-blue-500`}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleNew}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              isDarkMode 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
            title={isRTL ? 'جديد (F3)' : 'New (F3)'}
          >
            <Plus className="w-4 h-4" />
            <span>{isRTL ? 'جديد' : 'New'}</span>
            <span className="text-xs opacity-75">F3</span>
          </button>

          <button
            onClick={handleSave}
            disabled={!isEditing || saving}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              isEditing && !saving
                ? isDarkMode 
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : 'bg-green-500 hover:bg-green-600 text-white'
                : isDarkMode 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
            title={isRTL ? 'حفظ (F5)' : 'Save (F5)'}
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{isRTL ? 'حفظ' : 'Save'}</span>
            <span className="text-xs opacity-75">F5</span>
          </button>

          <button
            onClick={handleEdit}
            disabled={!selectedAccount || isEditing}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedAccount && !isEditing
                ? isDarkMode 
                  ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
                  : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                : isDarkMode 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
            title={isRTL ? 'تعديل (F4)' : 'Edit (F4)'}
          >
            <Edit className="w-4 h-4" />
            <span>{isRTL ? 'تعديل' : 'Edit'}</span>
            <span className="text-xs opacity-75">F4</span>
          </button>

          <button
            onClick={handleDeleteClick}
            disabled={!selectedAccount || isEditing}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedAccount && !isEditing
                ? isDarkMode 
                  ? 'bg-red-600 hover:bg-red-700 text-white' 
                  : 'bg-red-500 hover:bg-red-600 text-white'
                : isDarkMode 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
            title={isRTL ? 'حذف' : 'Delete'}
          >
            <Trash2 className="w-4 h-4" />
            <span>{isRTL ? 'حذف' : 'Delete'}</span>
          </button>

          <button
            onClick={handlePrint}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              isDarkMode 
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' 
                : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
            title={isRTL ? 'طباعة' : 'Print'}
          >
            <Printer className="w-4 h-4" />
            <span>{isRTL ? 'طباعة' : 'Print'}</span>
          </button>

          <button
            onClick={handleImportExcel}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              isDarkMode 
                ? 'bg-green-700 hover:bg-green-600 text-white' 
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
            title={isRTL ? 'استيراد من Excel' : 'Import from Excel'}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="hidden sm:inline">{isRTL ? 'استيراد من اكسل' : 'Import Excel'}</span>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-2 border-l pl-4 ml-4">
          <button
            onClick={() => navigateAccount('first')}
            disabled={currentIndex === 0}
            className={`p-2 rounded-lg transition-colors ${
              currentIndex === 0
                ? isDarkMode ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
          >
            <ChevronFirst className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigateAccount('prev')}
            disabled={currentIndex === 0}
            className={`p-2 rounded-lg transition-colors ${
              currentIndex === 0
                ? isDarkMode ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className={`text-sm px-3 ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>
            {isRTL 
              ? `هذا الحساب يحوي ${currentAccountInfo?.childCount || 0} حساب`
              : `This account contains ${currentAccountInfo?.childCount || 0} accounts`
            }
          </span>
          <button
            onClick={() => navigateAccount('next')}
            disabled={currentIndex >= allAccounts.length - 1}
            className={`p-2 rounded-lg transition-colors ${
              currentIndex >= allAccounts.length - 1
                ? isDarkMode ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigateAccount('last')}
            disabled={currentIndex >= allAccounts.length - 1}
            className={`p-2 rounded-lg transition-colors ${
              currentIndex >= allAccounts.length - 1
                ? isDarkMode ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
          >
            <ChevronLast className="w-4 h-4" />
          </button>
        </div>
      </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Tree */}
          <div className={`w-80 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'} border-r flex flex-col`}>
            <div className={`px-4 py-3 border-b ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}>
              <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {isRTL ? 'شجرة الحسابات' : 'Chart of Accounts Tree'}
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                </div>
              ) : (
                <div className="space-y-1">
                  {renderAccountTree(filteredAccounts)}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Form */}
          <div className={`flex-1 ${isDarkMode ? 'bg-slate-900' : 'bg-white'} overflow-y-auto p-6`}>
          {error && (
            <div className={`mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500/50 flex items-center gap-2 ${isDarkMode ? 'text-red-400' : 'text-red-600'}`}>
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className={`mb-4 p-4 rounded-lg bg-green-500/10 border border-green-500/50 flex items-center gap-2 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
              <CheckCircle className="w-5 h-5" />
              <span>{success}</span>
            </div>
          )}

          <div className={`${isDarkMode ? 'bg-slate-800' : 'bg-white'} rounded-lg shadow-lg p-6 space-y-6`}>
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                  {isRTL ? 'الرقم التسلسلي :' : 'Serial Number:'}
                </label>
                <input
                  type="number"
                  value={formData.serialNumber || ''}
                  onChange={(e) => setFormData({ ...formData, serialNumber: parseInt(e.target.value) || 0 })}
                  disabled={!isEditing}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-slate-700 border-slate-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                  {isRTL ? 'رمز الحساب :' : 'Account Code:'}
                </label>
                <input
                  type="text"
                  value={formData.accountCode || ''}
                  onChange={(e) => setFormData({ ...formData, accountCode: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-slate-700 border-slate-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                  {isRTL ? 'الوصف 1:' : 'Description 1:'}
                </label>
                <input
                  type="text"
                  value={formData.descriptionAr || ''}
                  onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-slate-700 border-slate-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                  {isRTL ? 'الوصف 2:' : 'Description 2:'}
                </label>
                <input
                  type="text"
                  value={formData.descriptionEn || ''}
                  onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-slate-700 border-slate-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                />
              </div>
            </div>

            {/* Additional Data Section */}
            <div className="border-t pt-6">
              <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {isRTL ? 'بيانات إضافيه للحسابات' : 'Additional Account Data'}
              </h3>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.stopAccount || false}
                    onChange={(e) => setFormData({ ...formData, stopAccount: e.target.checked })}
                    disabled={!isEditing}
                    className="w-5 h-5 rounded"
                  />
                  <label className={`${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                    {isRTL ? 'إيقاف الحساب' : 'Stop Account'}
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'نوع الحساب :' : 'Account Type:'}
                    </label>
                    <select
                      value={formData.accountType || 'رئيسي'}
                      onChange={(e) => setFormData({ ...formData, accountType: e.target.value as 'رئيسي' | 'فرعي' })}
                      disabled={!isEditing}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <option value="رئيسي">{isRTL ? 'رئيسي' : 'Main'}</option>
                      <option value="فرعي">{isRTL ? 'فرعي' : 'Sub'}</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'الحساب الأب :' : 'Parent Account:'}
                    </label>
                    <select
                      value={formData.parentAccountId || ''}
                      onChange={(e) => {
                        const parentId = parseInt(e.target.value) || undefined;
                        const selectedParent = apiAccounts.find(acc => acc.accId === parentId);
                        setFormData({ 
                          ...formData, 
                          parentAccountId: parentId,
                          parentAccountName: selectedParent?.accName,
                          accountType: parentId ? 'فرعي' : 'رئيسي' // إذا تم اختيار أب، يصبح الحساب فرعي
                        });
                      }}
                      disabled={!isEditing}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <option value="">{isRTL ? 'لا يوجد (حساب رئيسي)' : 'None (Main Account)'}</option>
                      {apiAccounts
                        .filter(acc => acc.accType === 0 && acc.accId !== selectedAccount?.id) // فقط الحسابات الرئيسية واستثناء الحساب الحالي
                        .map((account) => (
                          <option key={account.accId} value={account.accId}>
                            {isRTL ? account.accName : account.accName2} ({account.accCode})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.forceBranch || false}
                      onChange={(e) => setFormData({ ...formData, forceBranch: e.target.checked })}
                      disabled={!isEditing}
                      className="w-5 h-5 rounded"
                    />
                    <label className={`${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'فرض الفرع' : 'Force Branch'}
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.forceCostCenter || false}
                      onChange={(e) => setFormData({ ...formData, forceCostCenter: e.target.checked })}
                      disabled={!isEditing}
                      className="w-5 h-5 rounded"
                    />
                    <label className={`${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'فرض مركز تكلفة' : 'Force Cost Center'}
                    </label>
                    {formData.forceCostCenter && (
                      <select
                        value={formData.costCenterId || ''}
                        onChange={(e) => setFormData({ ...formData, costCenterId: parseInt(e.target.value) || undefined })}
                        disabled={!isEditing}
                        className={`flex-1 px-4 py-2 rounded-lg border ${
                          isDarkMode 
                            ? 'bg-slate-700 border-slate-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        <option value="">{isRTL ? 'اختر مركز التكلفة' : 'Select Cost Center'}</option>
                        <option value="1">{isRTL ? 'تكلفة الرياض جاليري' : 'Riyadh Gallery Cost'}</option>
                      </select>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={formData.linkToGroup || false}
                        onChange={(e) => {
                          const newValue = e.target.checked;
                          setFormData({ 
                            ...formData, 
                            linkToGroup: newValue,
                            groupId: newValue ? formData.groupId : undefined,
                            groupName: newValue ? formData.groupName : undefined
                          });
                        }}
                        disabled={!isEditing}
                        className="w-5 h-5 rounded"
                      />
                      <label className={`${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                        {isRTL ? 'ربط بمجموعة' : 'Link to Group'}
                      </label>
                    </div>
                    {formData.linkToGroup && (
                      <div className="flex items-center gap-2">
                        <select
                          value={formData.groupId || ''}
                          onChange={(e) => {
                            const groupId = parseInt(e.target.value) || undefined;
                            const selectedGroup = accountGroups.find(g => g.groupId === groupId);
                            setFormData({ 
                              ...formData, 
                              groupId: groupId,
                              groupName: selectedGroup?.groupName
                            });
                          }}
                          disabled={!isEditing}
                          className={`flex-1 px-4 py-2 rounded-lg border ${
                            isDarkMode 
                              ? 'bg-slate-700 border-slate-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          <option value="">{isRTL ? 'اختر المجموعة' : 'Select Group'}</option>
                          {accountGroups.map((group) => (
                            <option key={group.groupId} value={group.groupId}>
                              {group.groupName}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleOpenGroupsDialog}
                          disabled={!isEditing}
                          className={`p-2 rounded-lg transition-colors ${
                            isDarkMode
                              ? 'bg-purple-600 hover:bg-purple-700 text-white'
                              : 'bg-purple-500 hover:bg-purple-600 text-white'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                          title={isRTL ? 'إدارة المجموعات' : 'Manage Groups'}
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={formData.multiCurrency || false}
                        onChange={(e) => {
                          const newValue = e.target.checked;
                          setFormData({ 
                            ...formData, 
                            multiCurrency: newValue,
                            currencyId: newValue ? formData.currencyId : undefined,
                            currencyName: newValue ? formData.currencyName : undefined
                          });
                        }}
                        disabled={!isEditing}
                        className="w-5 h-5 rounded"
                      />
                      <label className={`${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                        {isRTL ? 'متعدد العملات' : 'Multi-currency'}
                      </label>
                    </div>
                    {formData.multiCurrency && (
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                          {isRTL ? 'اختر العملة *' : 'Select Currency *'}
                        </label>
                        {currenciesLoading ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm text-gray-500">{isRTL ? 'جاري تحميل العملات...' : 'Loading currencies...'}</span>
                          </div>
                        ) : currencies.length === 0 ? (
                          <div className="text-sm text-red-500">
                            {isRTL ? 'لا توجد عملات متاحة' : 'No currencies available'}
                          </div>
                        ) : (
                          <select
                            required={formData.multiCurrency}
                            value={formData.currencyId || ''}
                            onChange={(e) => {
                              const currencyId = parseInt(e.target.value) || undefined;
                              const selectedCurrency = currencies.find(c => c.id === currencyId);
                              setFormData({ 
                                ...formData, 
                                currencyId: currencyId,
                                currencyName: selectedCurrency?.currencyName,
                                currency: selectedCurrency?.currencyShorcut || 'SAR'
                              });
                            }}
                            disabled={!isEditing}
                            className={`w-full px-4 py-2 rounded-lg border ${
                              isDarkMode 
                                ? 'bg-slate-700 border-slate-600 text-white' 
                                : 'bg-white border-gray-300 text-gray-900'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            <option value="">{isRTL ? 'اختر العملة' : 'Select Currency'}</option>
                            {currencies
                              .filter(c => c.isActive !== false) // فقط العملات النشطة (أو التي لم يتم تعطيلها)
                              .map((currency) => (
                                <option key={currency.id} value={currency.id}>
                                  {currency.currencyName} ({currency.currencyShorcut})
                                </option>
                              ))}
                          </select>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'طبيعة الحساب :' : 'Account Nature:'}
                    </label>
                    <select
                      value={formData.accountNature || 'دائن'}
                      onChange={(e) => setFormData({ ...formData, accountNature: e.target.value as 'مدين' | 'دائن' })}
                      disabled={!isEditing}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <option value="مدين">{isRTL ? 'مدين' : 'Debit'}</option>
                      <option value="دائن">{isRTL ? 'دائن' : 'Credit'}</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={formData.taxable || false}
                        onChange={(e) => {
                          const newValue = e.target.checked;
                          setFormData({ 
                            ...formData, 
                            taxable: newValue,
                            taxSetupId: newValue ? formData.taxSetupId : undefined,
                            taxSetupName: newValue ? formData.taxSetupName : undefined
                          });
                        }}
                        disabled={!isEditing}
                        className="w-5 h-5 rounded"
                      />
                      <label className={`${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                        {isRTL ? 'خاضع للضريبة' : 'Taxable'}
                      </label>
                    </div>
                    {formData.taxable && (
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                          {isRTL ? 'اختر الضريبة *' : 'Select Tax *'}
                        </label>
                        {taxSetupsLoading ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm text-gray-500">{isRTL ? 'جاري تحميل الضرائب...' : 'Loading tax setups...'}</span>
                          </div>
                        ) : (
                          <select
                            required={formData.taxable}
                            value={formData.taxSetupId || ''}
                            onChange={(e) => {
                              const taxSetupId = parseInt(e.target.value) || undefined;
                              const selectedTax = taxSetups.find(t => t.taxSetupId === taxSetupId);
                              setFormData({ 
                                ...formData, 
                                taxSetupId: taxSetupId,
                                taxSetupName: selectedTax?.taxCode
                              });
                            }}
                            disabled={!isEditing}
                            className={`w-full px-4 py-2 rounded-lg border ${
                              isDarkMode 
                                ? 'bg-slate-700 border-slate-600 text-white' 
                                : 'bg-white border-gray-300 text-gray-900'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            <option value="">{isRTL ? 'اختر الضريبة' : 'Select Tax'}</option>
                            {taxSetups.map((tax) => (
                              <option key={tax.taxSetupId} value={tax.taxSetupId}>
                                {tax.taxCode} - {tax.taxType === 'Sales' ? (isRTL ? 'مبيعات' : 'Sales') : (isRTL ? 'مشتريات' : 'Purchases')} ({tax.taxRate}%)
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'التصنيف :' : 'Classification:'}
                    </label>
                    <input
                      type="text"
                      value={formData.classification || ''}
                      onChange={(e) => setFormData({ ...formData, classification: e.target.value })}
                      disabled={!isEditing}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Metadata Section */}
            <div className="border-t pt-6">
              <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {isRTL ? 'معلومات إضافية' : 'Additional Information'}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                    {isRTL ? 'ملاحظة:' : 'Note:'}
                  </label>
                  <textarea
                    value={formData.note || ''}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    disabled={!isEditing}
                    rows={3}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      isDarkMode 
                        ? 'bg-slate-700 border-slate-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'تاريخ الاضافة :' : 'Date Added:'}
                    </label>
                    <input
                      type="text"
                      value={selectedAccount?.dateAdded || ''}
                      disabled
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-slate-400' 
                          : 'bg-gray-100 border-gray-300 text-gray-500'
                      } cursor-not-allowed`}
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'مدخل الحساب :' : 'Account Creator:'}
                    </label>
                    <input
                      type="text"
                      value={selectedAccount?.accountCreator || ''}
                      disabled
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-slate-400' 
                          : 'bg-gray-100 border-gray-300 text-gray-500'
                      } cursor-not-allowed`}
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'تاريخ آخر تعديل :' : 'Last Modified Date:'}
                    </label>
                    <input
                      type="text"
                      value={selectedAccount?.lastModifiedDate || ''}
                      disabled
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-slate-400' 
                          : 'bg-gray-100 border-gray-300 text-gray-500'
                      } cursor-not-allowed`}
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'معدل الحساب :' : 'Account Rate:'}
                    </label>
                    <input
                      type="text"
                      value={selectedAccount?.accountRate || ''}
                      disabled
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-slate-400' 
                          : 'bg-gray-100 border-gray-300 text-gray-500'
                      } cursor-not-allowed`}
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'عدد مرات التعديل' : 'Number of Modifications'}
                    </label>
                    <input
                      type="text"
                      value={selectedAccount?.modificationCount || ''}
                      disabled
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-slate-400' 
                          : 'bg-gray-100 border-gray-300 text-gray-500'
                      } cursor-not-allowed`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

        {/* Status Bar */}
        <div className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-100 border-gray-200'} border-t px-4 py-2 flex items-center justify-between text-sm`}>
          <div className={`${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>
            {isRTL 
              ? `تم تحميل بيانات: (${selectedAccount?.accountCode || ''}) ${selectedAccount?.descriptionAr || ''}`
              : `Data loaded: (${selectedAccount?.accountCode || ''}) ${selectedAccount?.descriptionEn || ''}`
            }
          </div>
          <div className={`flex items-center gap-4 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
            <span>{new Date().toLocaleTimeString()}</span>
            <span>{new Date().toLocaleDateString()}</span>
            <span>{language.toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {accountToDelete && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => setAccountToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
          message={isRTL
            ? `هل أنت متأكد من حذف الحساب "${accountToDelete.descriptionAr}"؟`
            : `Are you sure you want to delete account "${accountToDelete.descriptionEn}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === accountToDelete.id}
        />
      )}

      {/* Account Groups Management Dialog */}
      {showGroupsDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
          <div className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}>
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">
                  {isRTL ? 'إدارة تصنيفات الحسابات' : 'Account Groups Management'}
                </h3>
                <button
                  onClick={() => {
                    setShowGroupsDialog(false);
                    setEditingGroup(null);
                    setGroupFormData({ groupName: '', description: '' });
                    setError(null);
                  }}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* Form for Add/Edit */}
              <form onSubmit={handleGroupSubmit} className="mb-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <h4 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {editingGroup 
                    ? (isRTL ? 'تعديل المجموعة' : 'Edit Group')
                    : (isRTL ? 'إضافة مجموعة جديدة' : 'Add New Group')
                  }
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'اسم المجموعة *' : 'Group Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={groupFormData.groupName}
                      onChange={(e) => setGroupFormData({ ...groupFormData, groupName: e.target.value })}
                      placeholder={isRTL ? 'مثال: البنوك' : 'Example: Banks'}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                      {isRTL ? 'الوصف' : 'Description'}
                    </label>
                    <input
                      type="text"
                      value={groupFormData.description}
                      onChange={(e) => setGroupFormData({ ...groupFormData, description: e.target.value })}
                      placeholder={isRTL ? 'وصف المجموعة' : 'Group description'}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-4">
                  <button
                    type="submit"
                    disabled={groupSaving}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                      groupSaving
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white'
                    }`}
                  >
                    {groupSaving ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {isRTL ? 'جاري الحفظ...' : 'Saving...'}
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        {isRTL ? 'حفظ' : 'Save'}
                      </span>
                    )}
                  </button>
                  {editingGroup && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroup(null);
                        setGroupFormData({ groupName: '', description: '' });
                      }}
                      className="px-6 py-2 rounded-lg font-medium bg-gray-500 hover:bg-gray-600 text-white transition-colors"
                    >
                      {isRTL ? 'إلغاء' : 'Cancel'}
                    </button>
                  )}
                </div>
              </form>

              {/* Groups List */}
              <div>
                <h4 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {isRTL ? 'قائمة المجموعات' : 'Groups List'}
                </h4>
                {groupsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
                  </div>
                ) : accountGroups.length === 0 ? (
                  <div className={`text-center py-8 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                    {isRTL ? 'لا توجد مجموعات' : 'No groups found'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {accountGroups.map((group) => (
                      <div
                        key={group.groupId}
                        className={`p-4 rounded-lg border ${
                          isDarkMode 
                            ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' 
                            : 'bg-white border-gray-200 hover:bg-gray-50'
                        } transition-colors`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h5 className={`font-semibold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                              {group.groupName}
                            </h5>
                            {group.description && (
                              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                                {group.description}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleGroupSelect(group.groupId)}
                              className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                              title={isRTL ? 'اختيار' : 'Select'}
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGroupEdit(group)}
                              className="p-2 text-yellow-600 hover:bg-yellow-50 dark:text-yellow-400 dark:hover:bg-yellow-900/40 rounded-lg transition-colors"
                              title={isRTL ? 'تعديل' : 'Edit'}
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setGroupToDelete(group)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                              title={isRTL ? 'حذف' : 'Delete'}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Group Confirmation Dialog */}
      {groupToDelete && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => setGroupToDelete(null)}
          onConfirm={handleGroupDelete}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
          message={isRTL
            ? `هل أنت متأكد من حذف المجموعة "${groupToDelete.groupName}"؟`
            : `Are you sure you want to delete group "${groupToDelete.groupName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
        />
      )}
    </div>
  );
}



