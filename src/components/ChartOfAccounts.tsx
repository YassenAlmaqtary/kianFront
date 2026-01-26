import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, Plus, Search, FolderTree, Building2, RefreshCw, Edit2, Trash2, Save, X, Check, AlertCircle, Coins, Target } from 'lucide-react';
import { accountsApi, Account as ApiAccount, currenciesApi, costCentersApi } from '../lib/api';

interface Account {
  accId: number;
  accCode: string | number;
  accName: string;
  accName2: string;
  accType: number;
  accParent: number | null;
  level: number;
  accStopped: boolean;
  balance: number;
  accNote?: string;
  children?: Account[];
  addDate?: string;
}

interface FormData {
  accCode: string | number;
  accName: string;
  accName2: string;
  accType: number;
  accParent: number | string;
  accNote: string;
  accStopped: boolean;
  // New fields
  accDmType: number; // 0: Both, 1: Debit, 2: Credit
  accStoppedType?: number;
  reasonsStop?: string;
  accountCategory?: number;
  isBranchRequired: boolean;
  isCostCenterRequired: boolean;
  costCenterId?: number;
  dtpFrom?: string;
  dtpTo?: string;
  isLinkWithGroup: boolean;
  groupId?: number;
  currencyId?: number;
  isMultiCurrency: boolean;
}

export function ChartOfAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [formData, setFormData] = useState<FormData>({
    accCode: '',
    accName: '',
    accName2: '',
    accType: 1, // Default to sub-account
    accParent: '',
    accNote: '',
    accStopped: false,
    accDmType: 0,
    isBranchRequired: false,
    isCostCenterRequired: false,
    isLinkWithGroup: false,
    isMultiCurrency: false
  });
  const [activeTab, setActiveTab] = useState<'basic' | 'hierarchy' | 'groups' | 'settings'>('basic');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [fetchingCode, setFetchingCode] = useState(false);
  const [allCostCenters, setAllCostCenters] = useState<any[]>([]);
  const [allCurrencies, setAllCurrencies] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  // Fetch next code when parent or type changes during ADD mode
  useEffect(() => {
    if (showAddForm && !showEditForm) {
      fetchNextCode();
    }
  }, [formData.accParent, formData.accType, showAddForm]);

  const fetchNextCode = async () => {
    const parent = formData.accParent && formData.accParent !== '' ? Number(formData.accParent) : null;
    setFetchingCode(true);
    try {
      const code = await accountsApi.getNextCode(parent, formData.accType);
      setFormData(prev => ({ ...prev, accCode: code }));
    } catch (error) {
      console.error('Error fetching next code:', error);
    } finally {
      setFetchingCode(false);
    }
  };

  const loadData = async () => {
    try {
      const accountsRes = await accountsApi.getAll();

      if (accountsRes) {
        // Map API data to our Account interface and build tree
        const mappedAccounts: Account[] = (accountsRes as ApiAccount[]).map(acc => ({
          accId: acc.accId,
          accCode: acc.accCode,
          accName: acc.accName,
          accName2: acc.accName2 || '',
          accType: acc.accType || 0,
          accParent: acc.accParent === 0 ? null : acc.accParent,
          level: 0, // Will be calculated in buildTree or simplified
          accStopped: acc.accStopped || false,
          balance: 0, // API doesn't provide balance in this endpoint
          accNote: acc.accNote || '',
          addDate: acc.addDate,
          dtpFrom: acc.dtpFrom,
          dtpTo: acc.dtpTo
        }));

        const tree = buildTree(mappedAccounts);
        setAccounts(tree);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      showMessage('error', 'فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const loadSettingsData = async () => {
    try {
      const [ccRes, curRes] = await Promise.all([
        costCentersApi.getAll(),
        currenciesApi.getAll()
      ]);
      setAllCostCenters(ccRes || []);
      setAllCurrencies(curRes || []);
    } catch (error) {
      console.error('Error loading settings data:', error);
    }
  };

  useEffect(() => {
    loadSettingsData();
  }, []);

  const buildTree = (flatAccounts: Account[]): Account[] => {
    const map = new Map<string | number, Account>();
    const roots: Account[] = [];

    // First pass: Create a map of all accounts using accCode as the key
    flatAccounts.forEach(account => {
      map.set(account.accCode, { ...account, children: [] });
    });

    // Second pass: Establish parent-child relationships using accParent (which is the parent's code)
    map.forEach(account => {
      if (account.accParent && account.accParent !== 0) {
        const parent = map.get(account.accParent);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(account);
        } else {
          // If parent code is not found in the map, consider it a root
          roots.push(account);
        }
      } else {
        roots.push(account);
      }
    });

    // Sort roots and children by account code
    const sortTree = (nodes: Account[]) => {
      nodes.sort((a, b) => String(a.accCode).localeCompare(String(b.accCode)));
      nodes.forEach(node => {
        if (node.children) sortTree(node.children);
      });
    };

    sortTree(roots);
    return roots;
  };

  const isTemporarilyStopped = (account: any) => {
    if (!account.dtpFrom || !account.dtpTo) return false;
    const now = new Date();
    const from = new Date(account.dtpFrom);
    const to = new Date(account.dtpTo);
    return now >= from && now <= to;
  };

  const toggleNode = (id: number) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedNodes(newExpanded);
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleAddAccount = () => {
    setFormData({
      accCode: '',
      accName: '',
      accName2: '',
      accType: 1,
      accParent: selectedAccount?.accType === 0 ? selectedAccount.accCode : (selectedAccount?.accParent || ''),
      accNote: '',
      accStopped: false,
      accDmType: 0,
      isBranchRequired: false,
      isCostCenterRequired: false,
      isLinkWithGroup: false,
      isMultiCurrency: false,
      accountCategory: 0,
      accStoppedType: 0,
      reasonsStop: '',
      dtpFrom: '',
      dtpTo: '',
      groupId: undefined,
      currencyId: undefined,
      costCenterId: undefined
    });
    setActiveTab('basic');
    setShowAddForm(true);
  };

  const handleEditAccount = (account: Account) => {
    setEditingAccount(account);
    // Find the full account data from ApiAccount to get all fields
    const fullAcc = (allAccounts.find(a => a.accId === account.accId) as any) || account;

    setFormData({
      accCode: fullAcc.accCode,
      accName: fullAcc.accName,
      accName2: fullAcc.accName2 || '',
      accType: fullAcc.accType,
      accParent: fullAcc.accParent || '',
      accNote: fullAcc.accNote || '',
      accStopped: fullAcc.accStopped || false,
      accDmType: fullAcc.accDmType || 0,
      isBranchRequired: fullAcc.isBranchRequired || false,
      isCostCenterRequired: fullAcc.isCostCenterRequired || false,
      isLinkWithGroup: fullAcc.isLinkWithGroup || false,
      isMultiCurrency: fullAcc.isMultiCurrency || false,
      accountCategory: fullAcc.accountCategory || 0,
      accStoppedType: fullAcc.accStoppedType || 0,
      reasonsStop: fullAcc.reasonsStop || '',
      dtpFrom: fullAcc.dtpFrom || '',
      dtpTo: fullAcc.dtpTo || '',
      groupId: fullAcc.groupId,
      currencyId: fullAcc.currencyId,
      costCenterId: fullAcc.costCenterId
    });
    setActiveTab('basic');
    setShowEditForm(true);
  };

  const handleSaveAccount = async () => {
    if (!formData.accCode || !formData.accName) {
      showMessage('error', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setSaving(true);
    try {
      const accountData = {
        accCode: Number(formData.accCode),
        accName: formData.accName.trim(),
        accName2: formData.accName2?.trim() || formData.accName.trim(),
        accType: Number(formData.accType),
        accParent: formData.accParent && formData.accParent !== '' ? Number(formData.accParent) : 0,
        accNote: formData.accNote || null,
        accStopped: formData.accStopped,
        accDmType: Number(formData.accDmType),
        isBranchRequired: formData.isBranchRequired,
        isCostCenterRequired: formData.isCostCenterRequired,
        isLinkWithGroup: formData.isLinkWithGroup,
        isMultiCurrency: formData.isMultiCurrency,
        accountCategory: Number(formData.accountCategory || 0),
        accStoppedType: Number(formData.accStoppedType || 0),
        reasonsStop: formData.reasonsStop || null,
        dtpFrom: formData.dtpFrom || null,
        dtpTo: formData.dtpTo || null,
        groupId: formData.groupId || null,
        currencyId: formData.currencyId || null,
        costCenterId: formData.costCenterId || null
      };

      if (showEditForm && editingAccount) {
        await accountsApi.update(editingAccount.accId, accountData as any);
        showMessage('success', 'تم تحديث الحساب بنجاح');
      } else {
        await accountsApi.create(accountData as any);
        showMessage('success', 'تم إضافة الحساب بنجاح');
      }

      setShowAddForm(false);
      setShowEditForm(false);
      loadData();
    } catch (error: any) {
      showMessage('error', error.message || 'فشل حفظ الحساب');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (account: Account) => {
    if (!confirm(`هل أنت متأكد من حذف الحساب: ${account.accName}؟`)) {
      return;
    }

    try {
      await accountsApi.delete(account.accId);
      showMessage('success', 'تم حذف الحساب بنجاح');
      setSelectedAccount(null);
      loadData();
    } catch (error: any) {
      showMessage('error', error.message || 'لا يمكن حذف حساب له حسابات فرعية');
    }
  };

  const getAccountTypeInfo = (accType: number) => {
    if (accType === 0) { // Main Account (رئيسي)
      return {
        color: 'blue',
        icon: Building2,
        bgColor: 'bg-blue-50',
        textColor: 'text-blue-700',
        borderColor: 'border-blue-400',
        gradient: 'from-blue-600 to-blue-700'
      };
    } else { // Sub Account (فرعي)
      return {
        color: 'amber', // Brown-ish
        icon: FolderTree,
        bgColor: 'bg-amber-50',
        textColor: 'text-amber-900',
        borderColor: 'border-amber-200',
        gradient: 'from-amber-600 to-amber-700'
      };
    }
  };

  const filterAccounts = (accs: Account[]): Account[] => {
    if (!searchTerm) return accs;

    return accs.reduce((result: Account[], account) => {
      const matchesSearch =
        account.accName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.accName2.toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(account.accCode).includes(searchTerm);

      const filteredChildren = account.children ? filterAccounts(account.children) : [];

      if (matchesSearch || filteredChildren.length > 0) {
        result.push({
          ...account,
          children: filteredChildren
        });
      }

      return result;
    }, []);
  };

  const getAllAccounts = (accs: Account[]): Account[] => {
    const result: Account[] = [];
    accs.forEach(acc => {
      result.push(acc);
      if (acc.children) {
        result.push(...getAllAccounts(acc.children));
      }
    });
    return result;
  };

  const renderAccount = (account: Account, depth: number = 0) => {
    const isExpanded = expandedNodes.has(account.accId);
    const hasChildren = account.children && account.children.length > 0;
    const typeInfo = getAccountTypeInfo(account.accType);
    const Icon = typeInfo.icon;
    const isSelected = selectedAccount?.accId === account.accId;

    const getLevelStyle = (accType: number) => {
      if (accType === 0) {
        return 'text-lg font-black py-2.5 text-blue-700';
      }
      return 'text-sm font-semibold py-2 text-amber-900';
    };

    const getIndentation = (level: number) => {
      return `${level * 1.5}rem`;
    };

    return (
      <div key={account.accId} className="relative">
        <div
          className={`
            flex items-center justify-between gap-4 px-4 rounded-xl transition-all duration-300 cursor-pointer group
            ${account.accType === 0 ? `${typeInfo.bgColor} ${typeInfo.borderColor} border-2 shadow-sm mb-2` : 'hover:bg-amber-50/30 mb-1'}
            ${isSelected ? 'ring-2 ring-blue-400 bg-blue-50' : ''}
          `}
          style={{ marginRight: getIndentation(depth) }}
          onClick={() => {
            setSelectedAccount(account);
            if (hasChildren) toggleNode(account.accId);
          }}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {hasChildren ? (
              <button
                className={`
                  p-1 rounded-lg transition-all duration-300 flex-shrink-0
                  ${account.accType === 0 ? typeInfo.textColor : 'text-amber-800 hover:bg-amber-100'}
                `}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleNode(account.accId);
                }}
              >
                {isExpanded ? (
                  <ChevronDown className="w-5 h-5" />
                ) : (
                  <ChevronRight className="w-5 h-5" />
                )}
              </button>
            ) : (
              <div className="w-7 flex-shrink-0" />
            )}

            {account.accType === 0 && (
              <div className={`p-2 rounded-lg bg-gradient-to-br ${typeInfo.gradient} flex-shrink-0`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
            )}

            <div className="flex items-center gap-3 flex-1 min-w-0">
              <span className={`
                font-mono flex-shrink-0
                ${account.accType === 0 ? `${typeInfo.textColor} font-black text-base` : 'text-amber-700 font-semibold text-sm'}
              `}>
                ({account.accCode})
              </span>

              <div className={`flex-1 min-w-0 ${getLevelStyle(account.accType)}`}>
                <div className="flex items-center gap-2">
                  <span className="truncate">{account.accName}</span>
                  {isTemporarilyStopped((allAccounts.find(a => a.accId === account.accId) as any) || account) && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-black rounded-full border border-amber-200 animate-pulse">
                      <AlertCircle className="w-2.5 h-2.5" />
                      إيقاف مؤقت
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {account.accType === 0 && hasChildren && (
              <div className={`
                px-3 py-1 rounded-full font-bold text-xs ${typeInfo.bgColor} ${typeInfo.textColor}
              `}>
                {account.children?.length || 0} حساب
              </div>
            )}

            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditAccount(account);
                }}
                className="p-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-all"
                title="تعديل"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteAccount(account);
                }}
                className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all"
                title="حذف"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div className="mr-2">
            {account.children?.map(child => renderAccount(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const allAccounts = getAllAccounts(accounts);
  const activeAccounts = allAccounts.filter(acc => !acc.accStopped).length;

  const renderForm = () => {
    const isEdit = showEditForm;
    const title = isEdit ? 'تعديل حساب' : 'إضافة حساب جديد';

    const tabs = [
      { id: 'basic', label: 'البيانات الأساسية', icon: FolderTree },
      { id: 'settings', label: 'خيارات المراقبة', icon: Building2 },
      { id: 'status', label: 'الإيقاف المؤقت', icon: AlertCircle },
      { id: 'notes', label: 'ملاحظات', icon: Edit2 },
    ];

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  {isEdit ? <Edit2 className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
                </div>
                <h3 className="text-2xl font-black">{title}</h3>
              </div>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setShowEditForm(false);
                }}
                className="p-2 hover:bg-white/20 rounded-lg transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="flex border-b border-gray-100 bg-gray-50/50 p-2 gap-1" dir="rtl">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all
                    ${isActive
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-gray-500 hover:bg-blue-50 hover:text-blue-600'}
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="p-6 space-y-4 text-right overflow-y-auto flex-1" dir="rtl">
            {activeTab === 'basic' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      رمز الحساب <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.accCode}
                        onChange={(e) => setFormData({ ...formData, accCode: e.target.value })}
                        disabled={isEdit}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-bold disabled:bg-gray-50 disabled:text-gray-500"
                        placeholder="10000"
                      />
                      {fetchingCode && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2">
                          <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      نوع الحساب <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.accType}
                      onChange={(e) => setFormData({ ...formData, accType: Number(e.target.value) })}
                      disabled={isEdit}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-bold"
                    >
                      <option value={0}>رئيسي (Main)</option>
                      <option value={1}>فرعي تحليلي (Sub)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      الاسم بالعربي <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.accName}
                      onChange={(e) => setFormData({ ...formData, accName: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-bold"
                      placeholder="اسم الحساب العربي..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 text-left" dir="ltr">
                      Account Name (En)
                    </label>
                    <input
                      type="text"
                      value={formData.accName2}
                      onChange={(e) => setFormData({ ...formData, accName2: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-bold text-left"
                      dir="ltr"
                      placeholder="English Name..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      طبيعة الحساب (مدين/دائن)
                    </label>
                    <select
                      value={formData.accDmType}
                      onChange={(e) => setFormData({ ...formData, accDmType: Number(e.target.value) })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-bold"
                    >
                      <option value={0}>مدين / دائن (Both)</option>
                      <option value={1}>مدين فقط (Debit)</option>
                      <option value={2}>دائن فقط (Credit)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      الحساب الأب
                    </label>
                    <select
                      value={formData.accParent || ''}
                      onChange={(e) => setFormData({ ...formData, accParent: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-bold"
                    >
                      <option value="">حساب مستوى أول (Root)</option>
                      {allAccounts
                        .filter(acc => acc.accType === 0 && acc.accId !== editingAccount?.accId)
                        .map(acc => (
                          <option key={acc.accId} value={acc.accCode}>
                            ({acc.accCode}) {acc.accName}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                  <h4 className="flex items-center gap-2 text-blue-700 font-black mb-4">
                    <Building2 className="w-5 h-5" />
                    المراقبة والتحليل
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50 transition-all shadow-sm">
                      <input
                        type="checkbox"
                        checked={formData.isBranchRequired}
                        onChange={(e) => setFormData({ ...formData, isBranchRequired: e.target.checked })}
                        className="w-5 h-5 text-blue-600 rounded-lg focus:ring-blue-500"
                      />
                      <span className="text-sm font-bold text-gray-700">تطلب الفرع عند القيد</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50 transition-all shadow-sm">
                      <input
                        type="checkbox"
                        checked={formData.isCostCenterRequired}
                        onChange={(e) => setFormData({ ...formData, isCostCenterRequired: e.target.checked })}
                        className="w-5 h-5 text-blue-600 rounded-lg focus:ring-blue-500"
                      />
                      <span className="text-sm font-bold text-gray-700">تطلب مركز التكلفة عند القيد</span>
                    </label>
                  </div>
                </div>

                <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                  <h4 className="flex items-center gap-2 text-indigo-700 font-black mb-4">
                    <RefreshCw className="w-5 h-5" />
                    العملات
                  </h4>
                  <div className="space-y-4">
                    <label className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50 transition-all shadow-sm">
                      <input
                        type="checkbox"
                        checked={formData.isMultiCurrency}
                        onChange={(e) => setFormData({ ...formData, isMultiCurrency: e.target.checked })}
                        className="w-5 h-5 text-indigo-600 rounded-lg focus:ring-indigo-500"
                      />
                      <span className="text-sm font-bold text-gray-700">دعم تعدد العملات للحساب</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'status' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Cost Center Section */}
                <div className={`p-4 rounded-2xl border transition-all ${formData.isCostCenterRequired ? 'bg-blue-50 border-blue-200 shadow-md' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Target className={`w-5 h-5 ${formData.isCostCenterRequired ? 'text-blue-600' : 'text-gray-400'}`} />
                      <span className="font-bold text-gray-700">فرض مركز تكلفة</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isCostCenterRequired}
                        onChange={(e) => setFormData({ ...formData, isCostCenterRequired: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {formData.isCostCenterRequired && (
                    <div className="animate-in zoom-in-95 duration-200">
                      <label className="block text-sm font-bold text-gray-700 mb-2">مركز التكلفة الإفتراضي</label>
                      <select
                        value={formData.costCenterId || ''}
                        onChange={(e) => setFormData({ ...formData, costCenterId: e.target.value ? Number(e.target.value) : undefined })}
                        className="w-full px-4 py-2 border-2 border-blue-100 rounded-xl focus:border-blue-500 transition-all font-bold"
                      >
                        <option value="">-- اختر مركز التكلفة --</option>
                        {allCostCenters.map(cc => (
                          <option key={cc.costCenterId} value={cc.costCenterId}>
                            {cc.costCenterCode} - {cc.costCenterName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Multi Currency Section */}
                <div className={`p-4 rounded-2xl border transition-all ${formData.isMultiCurrency ? 'bg-indigo-50 border-indigo-200 shadow-md' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Coins className={`w-5 h-5 ${formData.isMultiCurrency ? 'text-indigo-600' : 'text-gray-400'}`} />
                      <span className="font-bold text-gray-700">حساب متعدد العملات</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isMultiCurrency}
                        onChange={(e) => setFormData({ ...formData, isMultiCurrency: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  {formData.isMultiCurrency && (
                    <div className="animate-in zoom-in-95 duration-200">
                      <label className="block text-sm font-bold text-gray-700 mb-2">العملة الإفتراضية</label>
                      <select
                        value={formData.currencyId || ''}
                        onChange={(e) => setFormData({ ...formData, currencyId: e.target.value ? Number(e.target.value) : undefined })}
                        className="w-full px-4 py-2 border-2 border-indigo-100 rounded-xl focus:border-indigo-500 transition-all font-bold"
                      >
                        <option value="">-- اختر العملة --</option>
                        {allCurrencies.map(curr => (
                          <option key={curr.id} value={curr.id}>
                            {curr.currencyCode} - {curr.currencyName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className={`p-4 rounded-2xl border transition-all ${formData.accStopped ? 'bg-red-50 border-red-200 shadow-md' : 'bg-green-50 border-green-200'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className={`flex items-center gap-2 font-black ${formData.accStopped ? 'text-red-700' : 'text-green-700'}`}>
                      <AlertCircle className="w-5 h-5" />
                      حالة الحساب وتفعيله
                    </h4>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!formData.accStopped}
                        onChange={(e) => setFormData({ ...formData, accStopped: !e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-red-400 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>

                  {formData.accStopped && (
                    <div className="space-y-4 animate-in zoom-in-95 duration-200">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">نوع التوقيف</label>
                        <select
                          value={formData.accStoppedType}
                          onChange={(e) => setFormData({ ...formData, accStoppedType: Number(e.target.value) })}
                          className="w-full px-4 py-2 border-2 border-red-100 rounded-xl focus:border-red-500 transition-all font-bold"
                        >
                          <option value={0}>توقيف كامل (Full Stop)</option>
                          <option value={1}>توقيف الحركات المدينة</option>
                          <option value={2}>توقيف الحركات الدائنة</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">سبب التوقيف</label>
                        <input
                          type="text"
                          value={formData.reasonsStop}
                          onChange={(e) => setFormData({ ...formData, reasonsStop: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-red-100 rounded-xl focus:border-red-500 transition-all"
                          placeholder="مثال: انتهاء صلاحية الملف..."
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                  <h4 className="flex items-center gap-2 text-gray-700 font-black mb-4">
                    <RefreshCw className="w-5 h-5 text-gray-400" />
                    فترة الإيقاف المؤقت
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">إيقاف من تاريخ</label>
                      <input
                        type="date"
                        value={formData.dtpFrom}
                        onChange={(e) => setFormData({ ...formData, dtpFrom: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-red-500 transition-all font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">إيقاف إلى تاريخ</label>
                      <input
                        type="date"
                        value={formData.dtpTo}
                        onChange={(e) => setFormData({ ...formData, dtpTo: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-red-500 transition-all font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    ملاحظات إضافية
                  </label>
                  <textarea
                    value={formData.accNote}
                    onChange={(e) => setFormData({ ...formData, accNote: e.target.value })}
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all font-bold"
                    rows={8}
                    placeholder="اكتب أي ملاحظة تخص هذا الحساب للرجوع إليها مستقبلاً..."
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3">
            <button
              onClick={handleSaveAccount}
              disabled={saving}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-black hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-lg"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-6 h-6 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Save className="w-6 h-6" />
                  <span>حفظ البيانات</span>
                </>
              )}
            </button>
            <button
              onClick={() => {
                setShowAddForm(false);
                setShowEditForm(false);
              }}
              className="px-8 py-4 bg-white border-2 border-gray-200 text-gray-600 rounded-2xl font-black hover:bg-gray-50 hover:border-gray-300 transition-all text-lg"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-gray-600 font-semibold">جاري تحميل الحسابات...</p>
        </div>
      </div>
    );
  }

  const filteredAccounts = filterAccounts(accounts);

  return (
    <div className="flex gap-4 h-full">
      <div className="w-64 flex flex-col gap-3">
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl p-4 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <FolderTree className="w-5 h-5" />
            <h2 className="text-base font-bold">شجرة الحسابات</h2>
          </div>
          <p className="text-xs opacity-80">نظام كيان المحاسبي</p>
        </div>

        <div className="flex flex-col gap-2">
          {/* Main Accounts Category */}
          <div className="bg-blue-600 text-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <Building2 className="w-5 h-5" />
              <span className="text-lg font-black">{allAccounts.filter(a => a.accType === 0).length}</span>
            </div>
            <div className="text-sm font-bold">الحسابات الرئيسية</div>
          </div>

          {/* Sub Accounts Category */}
          <div className="bg-amber-600 text-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <FolderTree className="w-5 h-5" />
              <span className="text-lg font-black">{allAccounts.filter(a => a.accType === 1).length}</span>
            </div>
            <div className="text-sm font-bold">الحسابات الفرعية</div>
          </div>
        </div>

        {/* Statistics Card */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-lg p-3 mt-auto">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-600">إجمالي الحسابات</span>
              <span className="text-base font-black text-blue-900">{allAccounts.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-600">الحسابات النشطة</span>
              <span className="text-base font-black text-green-600">{activeAccounts}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-600">الحسابات الموقوفة</span>
              <span className="text-base font-black text-red-600">{allAccounts.length - activeAccounts}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col gap-3">

        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث في الحسابات..."
              className="w-full pr-10 pl-3 py-2 text-sm rounded-lg border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>

          <button
            onClick={handleAddAccount}
            className="px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm font-bold hover:shadow-lg transition-all flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة</span>
          </button>

          <button
            onClick={() => {
              const allIds = new Set<number>();
              const addIds = (accs: Account[]) => {
                accs.forEach(acc => {
                  allIds.add(acc.accId);
                  if (acc.children) addIds(acc.children);
                });
              };
              addIds(accounts);
              setExpandedNodes(allIds);
            }}
            className="px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg text-sm font-bold hover:shadow-lg transition-all whitespace-nowrap"
          >
            توسيع التفرع
          </button>

          <button
            onClick={() => setExpandedNodes(new Set())}
            className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-300 transition-all whitespace-nowrap"
          >
            طي
          </button>

          <button
            onClick={loadData}
            className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-white rounded-xl border-2 border-gray-200 p-4">
          {filteredAccounts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <FolderTree className="w-16 h-16 mb-4" />
              <p className="text-lg font-semibold">لا توجد حسابات</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredAccounts.map(account => renderAccount(account, 0))}
            </div>
          )}
        </div>
      </div>

      {selectedAccount && (
        <div className="w-96 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-gray-200 p-6 space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-gray-900">تفاصيل الحساب</h3>
            <button
              onClick={() => setSelectedAccount(null)}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="space-y-3" dir="rtl">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">رمز الحساب</div>
              <div className="text-2xl font-black text-gray-900 font-mono">{selectedAccount.accCode}</div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">الاسم بالعربي</div>
              <div className="text-lg font-bold text-gray-900">{selectedAccount.accName}</div>
            </div>

            {selectedAccount.accName2 && (
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="text-sm text-gray-500 mb-1">الاسم بالإنجليزي</div>
                <div className="text-lg font-bold text-gray-600">{selectedAccount.accName2}</div>
              </div>
            )}

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">نوع الحساب</div>
              <div className="flex items-center gap-2">
                {(() => {
                  const typeInfo = getAccountTypeInfo(selectedAccount.accType);
                  const Icon = typeInfo.icon;
                  return (
                    <>
                      <div className={`p-2 rounded-lg bg-gradient-to-br ${typeInfo.gradient}`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-bold text-gray-900">
                        {selectedAccount.accType === 0 ? 'حساب رئيسي' : 'حساب فرعي'}
                      </span>
                    </>
                  );
                })()}
              </div>
            </div>

            {selectedAccount.accNote && (
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="text-sm text-gray-500 mb-1">ملاحظات</div>
                <div className="text-sm text-gray-700">{selectedAccount.accNote}</div>
              </div>
            )}

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">الحالة</div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${!selectedAccount.accStopped ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="font-bold text-gray-900">
                    {!selectedAccount.accStopped ? 'نشط' : 'موقوف'}
                  </span>
                </div>
                {isTemporarilyStopped((allAccounts.find(a => a.accId === selectedAccount.accId) as any) || selectedAccount) && (
                  <div className="flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-xs font-bold">
                    <AlertCircle className="w-4 h-4" />
                    هذا الحساب في فترة إيقاف مؤقت حالياً
                  </div>
                )}
              </div>
            </div>

            {selectedAccount.children && selectedAccount.children.length > 0 && (
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="text-sm text-gray-500 mb-1">الحسابات الفرعية</div>
                <div className="text-2xl font-black text-blue-600">
                  {selectedAccount.children.length} حساب
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-4 border-t-2 border-gray-200">
            <button
              onClick={() => handleEditAccount(selectedAccount)}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Edit2 className="w-5 h-5" />
              <span>تعديل</span>
            </button>
            <button
              onClick={() => handleDeleteAccount(selectedAccount)}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
              <span>حذف</span>
            </button>
          </div>

          {selectedAccount.accType === 0 && (
            <button
              onClick={handleAddAccount}
              className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span>إضافة حساب فرعي</span>
            </button>
          )}
        </div>
      )}

      {(showAddForm || showEditForm) && renderForm()}

      {message && (
        <div className={`fixed bottom-6 left-6 right-6 mx-auto max-w-md px-6 py-4 rounded-xl shadow-2xl z-50 flex items-center gap-3 ${message.type === 'success'
          ? 'bg-gradient-to-r from-green-500 to-emerald-500'
          : 'bg-gradient-to-r from-red-500 to-pink-500'
          } text-white`}>
          {message.type === 'success' ? (
            <Check className="w-6 h-6" />
          ) : (
            <AlertCircle className="w-6 h-6" />
          )}
          <span className="font-bold text-lg">{message.text}</span>
        </div>
      )}
    </div>
  );
}
