import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, Plus, Search, FolderTree, Building2, CreditCard, TrendingUp, TrendingDown, Wallet, RefreshCw, Edit2, Trash2, Save, X, Eye, DollarSign, FileText, BarChart3, Calculator, Check, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Account {
  id: string;
  account_code: string;
  account_name_ar: string;
  account_name_en: string;
  account_type_id: string;
  parent_account_id: string | null;
  level: number;
  is_active: boolean;
  balance: number;
  description?: string;
  children?: Account[];
  created_at?: string;
}

interface AccountType {
  id: string;
  name_ar: string;
  name_en: string;
  code: string;
  nature: 'debit' | 'credit';
}

interface FormData {
  account_code: string;
  account_name_ar: string;
  account_name_en: string;
  account_type_id: string;
  parent_account_id: string;
  description: string;
  is_active: boolean;
}

export function ChartOfAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountTypes, setAccountTypes] = useState<AccountType[]>([]);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    account_code: '',
    account_name_ar: '',
    account_name_en: '',
    account_type_id: '',
    parent_account_id: '',
    description: '',
    is_active: true
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accountsRes, typesRes] = await Promise.all([
        supabase.from('chart_of_accounts').select('*').order('account_code'),
        supabase.from('account_types').select('*')
      ]);

      if (accountsRes.data) {
        const tree = buildTree(accountsRes.data);
        setAccounts(tree);
      }
      if (typesRes.data) {
        setAccountTypes(typesRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      showMessage('error', 'فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const buildTree = (flatAccounts: Account[]): Account[] => {
    const map = new Map<string, Account>();
    const roots: Account[] = [];

    flatAccounts.forEach(account => {
      map.set(account.id, { ...account, children: [] });
    });

    map.forEach(account => {
      if (account.parent_account_id) {
        const parent = map.get(account.parent_account_id);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(account);
        }
      } else {
        roots.push(account);
      }
    });

    return roots;
  };

  const toggleNode = (id: string) => {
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
      account_code: '',
      account_name_ar: '',
      account_name_en: '',
      account_type_id: selectedAccount?.account_type_id || '',
      parent_account_id: selectedAccount?.id || '',
      description: '',
      is_active: true
    });
    setShowAddForm(true);
  };

  const handleEditAccount = (account: Account) => {
    setEditingAccount(account);
    setFormData({
      account_code: account.account_code,
      account_name_ar: account.account_name_ar,
      account_name_en: account.account_name_en,
      account_type_id: account.account_type_id,
      parent_account_id: account.parent_account_id || '',
      description: account.description || '',
      is_active: account.is_active
    });
    setShowEditForm(true);
  };

  const handleSaveAccount = async () => {
    if (!formData.account_code || !formData.account_name_ar || !formData.account_type_id) {
      showMessage('error', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setSaving(true);
    try {
      const accountData = {
        account_code: formData.account_code,
        account_name_ar: formData.account_name_ar,
        account_name_en: formData.account_name_en || formData.account_name_ar,
        account_type_id: formData.account_type_id,
        parent_account_id: formData.parent_account_id || null,
        description: formData.description,
        is_active: formData.is_active,
        level: formData.parent_account_id ? (selectedAccount?.level || 0) + 1 : 1,
        balance: 0
      };

      if (showEditForm && editingAccount) {
        const { error } = await supabase
          .from('chart_of_accounts')
          .update(accountData)
          .eq('id', editingAccount.id);

        if (error) throw error;
        showMessage('success', 'تم تحديث الحساب بنجاح');
      } else {
        const { error } = await supabase
          .from('chart_of_accounts')
          .insert([accountData]);

        if (error) throw error;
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
    if (!confirm(`هل أنت متأكد من حذف الحساب: ${account.account_name_ar}؟`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('chart_of_accounts')
        .delete()
        .eq('id', account.id);

      if (error) throw error;
      showMessage('success', 'تم حذف الحساب بنجاح');
      setSelectedAccount(null);
      loadData();
    } catch (error: any) {
      showMessage('error', 'لا يمكن حذف حساب له حسابات فرعية');
    }
  };

  const getAccountTypeInfo = (typeId: string) => {
    const type = accountTypes.find(t => t.id === typeId);
    if (!type) return {
      color: 'gray',
      icon: FolderTree,
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-700',
      borderColor: 'border-gray-300',
      gradient: 'from-gray-500 to-gray-600'
    };

    const typeMap: Record<string, any> = {
      'assets': {
        color: 'blue',
        icon: Building2,
        bgColor: 'bg-blue-50',
        textColor: 'text-blue-700',
        borderColor: 'border-blue-300',
        gradient: 'from-blue-500 to-cyan-500'
      },
      'liabilities': {
        color: 'red',
        icon: CreditCard,
        bgColor: 'bg-red-50',
        textColor: 'text-red-700',
        borderColor: 'border-red-300',
        gradient: 'from-red-500 to-pink-500'
      },
      'equity': {
        color: 'purple',
        icon: Wallet,
        bgColor: 'bg-purple-50',
        textColor: 'text-purple-700',
        borderColor: 'border-purple-300',
        gradient: 'from-purple-500 to-indigo-500'
      },
      'revenue': {
        color: 'green',
        icon: TrendingUp,
        bgColor: 'bg-green-50',
        textColor: 'text-green-700',
        borderColor: 'border-green-300',
        gradient: 'from-green-500 to-emerald-500'
      },
      'expenses': {
        color: 'orange',
        icon: TrendingDown,
        bgColor: 'bg-orange-50',
        textColor: 'text-orange-700',
        borderColor: 'border-orange-300',
        gradient: 'from-orange-500 to-amber-500'
      }
    };

    return typeMap[type.code] || typeMap['assets'];
  };

  const filterAccounts = (accs: Account[]): Account[] => {
    let filtered = accs;

    // Filter by type if selected
    if (selectedTypeFilter) {
      filtered = filtered.filter(acc => acc.account_type_id === selectedTypeFilter);
    }

    // Filter by search term
    if (!searchTerm) return filtered;

    return filtered.reduce((result: Account[], account) => {
      const matchesSearch =
        account.account_name_ar.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.account_name_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.account_code.includes(searchTerm);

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
    const isExpanded = expandedNodes.has(account.id);
    const hasChildren = account.children && account.children.length > 0;
    const typeInfo = getAccountTypeInfo(account.account_type_id);
    const Icon = typeInfo.icon;
    const isSelected = selectedAccount?.id === account.id;

    const getLevelStyle = (level: number) => {
      switch(level) {
        case 1:
          return 'text-xl font-black py-4';
        case 2:
          return 'text-lg font-bold py-3';
        case 3:
          return 'text-base font-semibold py-2.5';
        case 4:
          return 'text-sm font-medium py-2';
        default:
          return 'text-sm py-2';
      }
    };

    const getIndentation = (level: number) => {
      return `${(level - 1) * 2}rem`;
    };

    return (
      <div key={account.id} className="relative">
        <div
          className={`
            flex items-center justify-between gap-4 px-4 rounded-xl transition-all duration-300 cursor-pointer group
            ${account.level === 1 ? `${typeInfo.bgColor} ${typeInfo.borderColor} border-2 shadow-lg mb-3` : 'hover:bg-gray-50 mb-1'}
            ${isSelected ? 'ring-2 ring-blue-400 bg-blue-50' : ''}
          `}
          style={{ marginRight: getIndentation(account.level) }}
          onClick={() => {
            setSelectedAccount(account);
            if (hasChildren) toggleNode(account.id);
          }}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {hasChildren ? (
              <button
                className={`
                  p-1 rounded-lg transition-all duration-300 flex-shrink-0
                  ${account.level === 1 ? typeInfo.textColor : 'text-gray-600 hover:bg-gray-200'}
                `}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleNode(account.id);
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

            {account.level === 1 && (
              <div className={`p-2 rounded-lg bg-gradient-to-br ${typeInfo.gradient} flex-shrink-0`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            )}

            <div className="flex items-center gap-3 flex-1 min-w-0">
              <span className={`
                font-mono flex-shrink-0
                ${account.level === 1 ? `${typeInfo.textColor} font-black text-lg` : 'text-gray-600 font-semibold'}
              `}>
                {account.account_code}
              </span>

              <div className={`flex-1 min-w-0 ${getLevelStyle(account.level)}`}>
                <div className={`
                  ${account.level === 1 ? typeInfo.textColor : 'text-gray-900'}
                  truncate
                `}>
                  {account.account_name_ar}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {account.account_name_en}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {account.balance !== 0 && (
              <div className={`
                px-3 py-1 rounded-lg font-bold text-sm
                ${account.balance > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}
              `}>
                {account.balance.toLocaleString('ar-SA')} ر.س
              </div>
            )}

            {account.level === 1 && hasChildren && (
              <div className={`
                px-3 py-1 rounded-full font-bold text-xs ${typeInfo.bgColor} ${typeInfo.textColor}
              `}>
                {account.children?.length || 0} حساب
              </div>
            )}

            {account.level > 1 && (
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
            )}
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

  const renderForm = () => {
    const isEdit = showEditForm;
    const title = isEdit ? 'تعديل حساب' : 'إضافة حساب جديد';

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-black">{title}</h3>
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

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  رمز الحساب <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.account_code}
                  onChange={(e) => setFormData({ ...formData, account_code: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  placeholder="10000"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  نوع الحساب <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.account_type_id}
                  onChange={(e) => setFormData({ ...formData, account_type_id: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                >
                  <option value="">اختر النوع</option>
                  {accountTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name_ar}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                الاسم بالعربي <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.account_name_ar}
                onChange={(e) => setFormData({ ...formData, account_name_ar: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                placeholder="النقدية"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                الاسم بالإنجليزي
              </label>
              <input
                type="text"
                value={formData.account_name_en}
                onChange={(e) => setFormData({ ...formData, account_name_en: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                placeholder="Cash"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                الحساب الأب
              </label>
              <select
                value={formData.parent_account_id}
                onChange={(e) => setFormData({ ...formData, parent_account_id: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
              >
                <option value="">حساب رئيسي</option>
                {getAllAccounts(accounts)
                  .filter(acc => acc.level < 4 && acc.id !== editingAccount?.id)
                  .map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.account_code} - {acc.account_name_ar}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                الوصف
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                rows={3}
                placeholder="وصف الحساب..."
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-200"
              />
              <label htmlFor="is_active" className="text-sm font-bold text-gray-700">
                الحساب نشط
              </label>
            </div>
          </div>

          <div className="sticky bottom-0 bg-gray-50 px-6 py-4 rounded-b-2xl flex gap-3">
            <button
              onClick={handleSaveAccount}
              disabled={saving}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>حفظ</span>
                </>
              )}
            </button>
            <button
              onClick={() => {
                setShowAddForm(false);
                setShowEditForm(false);
              }}
              className="px-6 py-3 bg-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-400 transition-all"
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
  const allAccounts = getAllAccounts(accounts);
  const totalBalance = allAccounts.reduce((sum, acc) => sum + acc.balance, 0);
  const activeAccounts = allAccounts.filter(acc => acc.is_active).length;

  return (
    <div className="flex gap-4 h-full">
      {/* Right Sidebar - Account Type Categories */}
      <div className="w-64 flex flex-col gap-3">
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl p-4 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <FolderTree className="w-5 h-5" />
            <h2 className="text-base font-black">التصنيفات الرئيسية</h2>
          </div>
          <p className="text-xs opacity-80">اضغط على أي تصنيف</p>
        </div>

        <div className="flex flex-col gap-2">
          {/* All Accounts Option */}
          <button
            onClick={() => setSelectedTypeFilter(null)}
            className={`
              relative overflow-hidden rounded-lg p-3 transition-all duration-300 hover:scale-105 hover:shadow-lg
              ${!selectedTypeFilter
                ? 'bg-gradient-to-br from-slate-600 to-slate-700 text-white shadow-lg scale-105'
                : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-gray-300'
              }
            `}
          >
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${!selectedTypeFilter ? 'bg-white/20' : 'bg-gray-100'}`}>
                <BarChart3 className={`w-4 h-4 ${!selectedTypeFilter ? 'text-white' : 'text-gray-700'}`} />
              </div>
              <div className="flex-1 text-right">
                <div className="font-bold text-sm">جميع الحسابات</div>
                <div className="text-xs opacity-75">{allAccounts.length} حساب</div>
              </div>
              {!selectedTypeFilter && (
                <Check className="w-4 h-4" />
              )}
            </div>
          </button>

          {/* Account Type Cards */}
          {accountTypes.map(type => {
            const typeInfo = getAccountTypeInfo(type.id);
            const Icon = typeInfo.icon;
            const typeAccounts = allAccounts.filter(acc => acc.account_type_id === type.id);
            const typeBalance = typeAccounts.reduce((sum, acc) => sum + acc.balance, 0);
            const isSelected = selectedTypeFilter === type.id;

            return (
              <button
                key={type.id}
                onClick={() => {
                  if (selectedTypeFilter === type.id) {
                    setSelectedTypeFilter(null);
                  } else {
                    setSelectedTypeFilter(type.id);
                    const typeAccountIds = new Set<string>();
                    typeAccounts.forEach(acc => {
                      typeAccountIds.add(acc.id);
                      if (acc.children) {
                        const addChildIds = (children: Account[]) => {
                          children.forEach(child => {
                            typeAccountIds.add(child.id);
                            if (child.children) addChildIds(child.children);
                          });
                        };
                        addChildIds(acc.children);
                      }
                    });
                    setExpandedNodes(typeAccountIds);
                  }
                }}
                className={`
                  relative overflow-hidden rounded-lg p-3 text-white transition-all duration-300 hover:scale-105 hover:shadow-lg
                  ${isSelected ? 'scale-105 shadow-lg ring-2 ring-offset-1 ring-blue-300' : ''}
                `}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${typeInfo.gradient}`}></div>

                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 text-right">
                      <h3 className="text-sm font-bold tracking-wide">
                        {type.name_ar}
                      </h3>
                      <p className="text-xs opacity-90">
                        {type.name_en}
                      </p>
                    </div>
                    <div className="text-lg font-black">
                      {typeAccounts.length}
                    </div>
                  </div>

                  {typeBalance !== 0 && (
                    <div className="pt-2 border-t border-white/30">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold opacity-80">الرصيد:</span>
                        <span className="font-black" dir="rtl">
                          ﷼{Math.abs(typeBalance).toLocaleString('ar-SA', { minimumFractionDigits: 0 })}
                        </span>
                      </div>
                    </div>
                  )}

                  {isSelected && (
                    <div className="absolute top-1 left-1 bg-white text-blue-600 rounded-full p-0.5">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Statistics Card */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-lg p-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-600">إجمالي الحسابات</span>
              <span className="text-base font-black text-blue-900">{allAccounts.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-600">الحسابات النشطة</span>
              <span className="text-base font-black text-green-600">{activeAccounts}</span>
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
              const allIds = new Set<string>();
              const addIds = (accs: Account[]) => {
                accs.forEach(acc => {
                  allIds.add(acc.id);
                  if (acc.children) addIds(acc.children);
                });
              };
              addIds(accounts);
              setExpandedNodes(allIds);
            }}
            className="px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg text-sm font-bold hover:shadow-lg transition-all whitespace-nowrap"
          >
            توسيع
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

          <div className="space-y-3">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">رمز الحساب</div>
              <div className="text-2xl font-black text-gray-900 font-mono">{selectedAccount.account_code}</div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">الاسم بالعربي</div>
              <div className="text-lg font-bold text-gray-900">{selectedAccount.account_name_ar}</div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">الاسم بالإنجليزي</div>
              <div className="text-lg font-bold text-gray-600">{selectedAccount.account_name_en}</div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">نوع الحساب</div>
              <div className="flex items-center gap-2">
                {(() => {
                  const typeInfo = getAccountTypeInfo(selectedAccount.account_type_id);
                  const Icon = typeInfo.icon;
                  const type = accountTypes.find(t => t.id === selectedAccount.account_type_id);
                  return (
                    <>
                      <div className={`p-2 rounded-lg bg-gradient-to-br ${typeInfo.gradient}`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-bold text-gray-900">{type?.name_ar}</span>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">المستوى</div>
              <div className="flex items-center gap-2">
                <div className="text-xl font-black text-blue-600">المستوى {selectedAccount.level}</div>
                <div className="flex gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-6 rounded ${
                        i < selectedAccount.level ? 'bg-blue-500' : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">الرصيد الحالي</div>
              <div className={`text-2xl font-black ${
                selectedAccount.balance > 0 ? 'text-green-600' :
                selectedAccount.balance < 0 ? 'text-red-600' :
                'text-gray-400'
              }`}>
                {selectedAccount.balance.toLocaleString('ar-SA')} ر.س
              </div>
            </div>

            {selectedAccount.description && (
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="text-sm text-gray-500 mb-1">الوصف</div>
                <div className="text-sm text-gray-700">{selectedAccount.description}</div>
              </div>
            )}

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">الحالة</div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${
                  selectedAccount.is_active ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <span className="font-bold text-gray-900">
                  {selectedAccount.is_active ? 'نشط' : 'غير نشط'}
                </span>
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

          {selectedAccount.level > 1 && (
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
          )}

          {selectedAccount.level < 4 && (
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
        <div className={`fixed bottom-6 left-6 right-6 mx-auto max-w-md px-6 py-4 rounded-xl shadow-2xl z-50 flex items-center gap-3 ${
          message.type === 'success'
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
