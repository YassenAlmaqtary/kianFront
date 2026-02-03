import { useState, useCallback, useMemo, useEffect } from 'react';
import type {
  ChartAccountNode,
  ChartAccountFormData,
  ApiAccount,
  CreateAccountData,
  AccountGroup,
  CreateAccountGroupData,
} from '../types/chartOfAccounts';
import { ChartOfAccountsService } from '../services/chartOfAccountsService';
import { useApiQuery } from './useApiQuery';

interface ChartPageData {
  apiAccounts: ApiAccount[];
  accounts: ChartAccountNode[];
  taxSetups: import('../lib/api').TaxSetup[];
  currencies: import('../lib/api').Currency[];
}

interface UseChartOfAccountsOptions {
  language: 'ar' | 'en';
}

function filterAccounts(
  accounts: ChartAccountNode[],
  term: string
): ChartAccountNode[] {
  const results: ChartAccountNode[] = [];
  const lowerTerm = term.toLowerCase();

  const searchInAccount = (acc: ChartAccountNode): boolean =>
    acc.accountCode.toLowerCase().includes(lowerTerm) ||
    acc.descriptionAr.toLowerCase().includes(lowerTerm) ||
    acc.descriptionEn.toLowerCase().includes(lowerTerm);

  const addAccount = (acc: ChartAccountNode) => {
    if (searchInAccount(acc)) results.push(acc);
    if (acc.children) acc.children.forEach(addAccount);
  };
  accounts.forEach(addAccount);
  return results;
}

function getAllAccountsFlat(accounts: ChartAccountNode[]): ChartAccountNode[] {
  const result: ChartAccountNode[] = [];
  const traverse = (accs: ChartAccountNode[]) => {
    accs.forEach((acc) => {
      result.push(acc);
      if (acc.children) traverse(acc.children);
    });
  };
  traverse(accounts);
  return result;
}

const defaultFormData: ChartAccountFormData = {
  serialNumber: 0,
  accountCode: '',
  descriptionAr: '',
  descriptionEn: '',
  accountType: 'رئيسي',
  parentAccountId: undefined,
  forceBranch: false,
  forceCostCenter: false,
  linkToGroup: false,
  groupId: undefined,
  currency: 'SAR',
  currencyId: undefined,
  multiCurrency: false,
  accountNature: 'دائن',
  taxable: false,
  classification: 'الأصول',
  stopAccount: false,
  note: '',
};

export function useChartOfAccounts({ language }: UseChartOfAccountsOptions) {
  const service = useMemo(
    () => new ChartOfAccountsService({ language }),
    [language]
  );
  const isRTL = language === 'ar';

  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());
  const [selectedAccount, setSelectedAccount] =
    useState<ChartAccountNode | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] =
    useState<ChartAccountFormData>(defaultFormData);
  const [isEditing, setIsEditing] = useState(false);
  const [accountToDelete, setAccountToDelete] =
    useState<ChartAccountNode | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [showGroupsDialog, setShowGroupsDialog] = useState(false);
  const [accountGroups, setAccountGroups] = useState<AccountGroup[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [editingGroup, setEditingGroup] = useState<AccountGroup | null>(null);
  const [groupFormData, setGroupFormData] = useState({
    groupName: '',
    description: '',
  });
  const [groupSaving, setGroupSaving] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<AccountGroup | null>(null);

  const queryFn = useCallback(async (): Promise<ChartPageData> => {
    const [accountsResult, taxSetups, currencies] = await Promise.all([
      service.loadAccounts(),
      service.loadTaxSetups(),
      service.loadCurrencies(),
    ]);
    return {
      ...accountsResult,
      taxSetups,
      currencies,
    };
  }, [service]);

  const { data, loading, refetch } = useApiQuery<ChartPageData>({
    queryFn,
    onError: (err) => setError(err.message),
  });

  const apiAccounts = data?.apiAccounts ?? [];
  const accounts = data?.accounts ?? [];
  const taxSetups = data?.taxSetups ?? [];
  const currencies = data?.currencies ?? [];

  const filteredAccounts = useMemo(() => {
    if (!searchTerm.trim()) return accounts;
    return filterAccounts(accounts, searchTerm);
  }, [accounts, searchTerm]);

  const loadAccountToForm = useCallback((account: ChartAccountNode) => {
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
  }, []);

  useEffect(() => {
    if (accounts.length > 0 && !selectedAccount) {
      const first = accounts[0];
      setSelectedAccount(first);
      setCurrentIndex(0);
      loadAccountToForm(first);
    }
  }, [accounts, selectedAccount, loadAccountToForm]);

  useEffect(() => {
    if (showGroupsDialog) {
      setGroupsLoading(true);
      service
        .loadGroups()
        .then(setAccountGroups)
        .catch((e) => setError(e?.message))
        .finally(() => setGroupsLoading(false));
    }
  }, [showGroupsDialog, service]);

  const toggleNode = useCallback((accountId: number) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(accountId)) next.delete(accountId);
      else next.add(accountId);
      return next;
    });
  }, []);

  const handleAccountSelect = useCallback(
    (account: ChartAccountNode) => {
      setSelectedAccount(account);
      setIsEditing(false);
      loadAccountToForm(account);
      const all = getAllAccountsFlat(accounts);
      const index = all.findIndex((a) => a.id === account.id);
      if (index !== -1) setCurrentIndex(index);
    },
    [accounts, loadAccountToForm]
  );

  const handleNew = useCallback(() => {
    setIsEditing(true);
    setSelectedAccount(null);
    setFormData({
      ...defaultFormData,
      serialNumber: accounts.length + 1,
    });
    setError(null);
    setSuccess(null);
  }, [accounts.length]);

  const handleSave = useCallback(async () => {
    const validation = service.validateAccountForm(formData);
    if (!validation.isValid) {
      setError(validation.error ?? '');
      return;
    }

    const selectedTax = formData.taxSetupId
      ? taxSetups.find((t) => t.taxSetupId === formData.taxSetupId)
      : null;
    const accountData = service.formDataToCreateAccount(
      formData,
      selectedTax?.taxType ?? null
    );

    setSaving(true);
    setError(null);
    setSuccess(null);
    const savedId = selectedAccount?.id;
    try {
      if (selectedAccount) {
        await service.updateAccount(selectedAccount.id, accountData);
        setSuccess(isRTL ? 'تم التحديث بنجاح' : 'Updated successfully');
      } else {
        await service.createAccount(accountData);
        setSuccess(isRTL ? 'تم الحفظ بنجاح' : 'Saved successfully');
      }
      setIsEditing(false);
      await refetch();
      if (savedId != null) {
        const result = await service.loadAccounts();
        const all = getAllAccountsFlat(result.accounts);
        const updated = all.find((a) => a.id === savedId);
        if (updated) {
          setSelectedAccount(updated);
          loadAccountToForm(updated);
        }
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : (isRTL ? 'حدث خطأ' : 'Error')
      );
    } finally {
      setSaving(false);
    }
  }, [
    service,
    formData,
    selectedAccount,
    taxSetups,
    isRTL,
    refetch,
    loadAccountToForm,
  ]);

  const handleEdit = useCallback(() => {
    if (selectedAccount) {
      setIsEditing(true);
      setError(null);
      setSuccess(null);
    }
  }, [selectedAccount]);

  const handleDeleteClick = useCallback(() => {
    if (selectedAccount) setAccountToDelete(selectedAccount);
  }, [selectedAccount]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!accountToDelete) return;
    const id = accountToDelete.id;
    const keepSelectedId = selectedAccount?.id === id ? null : selectedAccount?.id;
    setDeleting(id);
    setError(null);
    try {
      await service.deleteAccount(id);
      await refetch();
      if (keepSelectedId == null) {
        setSelectedAccount(null);
        setFormData(defaultFormData);
      } else {
        const result = await service.loadAccounts();
        const all = getAllAccountsFlat(result.accounts);
        const updated = all.find((a) => a.id === keepSelectedId);
        if (updated) {
          setSelectedAccount(updated);
          loadAccountToForm(updated);
        }
      }
      setSuccess(isRTL ? 'تم الحذف بنجاح' : 'Deleted successfully');
      setAccountToDelete(null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : (isRTL ? 'فشل الحذف' : 'Delete failed')
      );
    } finally {
      setDeleting(null);
    }
  }, [
    accountToDelete,
    selectedAccount,
    service,
    refetch,
    loadAccountToForm,
    isRTL,
  ]);

  const navigateAccount = useCallback(
    (direction: 'first' | 'prev' | 'next' | 'last') => {
      const all = getAllAccountsFlat(accounts);
      if (all.length === 0) return;
      let newIndex = currentIndex;
      if (direction === 'first') newIndex = 0;
      else if (direction === 'prev') newIndex = Math.max(0, currentIndex - 1);
      else if (direction === 'next')
        newIndex = Math.min(all.length - 1, currentIndex + 1);
      else newIndex = all.length - 1;
      if (newIndex !== currentIndex && all[newIndex]) {
        handleAccountSelect(all[newIndex]);
      }
    },
    [accounts, currentIndex, handleAccountSelect]
  );

  const handleOpenGroupsDialog = useCallback(() => {
    setShowGroupsDialog(true);
    setEditingGroup(null);
    setGroupFormData({ groupName: '', description: '' });
    setError(null);
  }, []);

  const handleGroupSelect = useCallback((group: AccountGroup) => {
    setFormData((prev) => ({
      ...prev,
      groupId: group.groupId,
      groupName: group.groupName,
    }));
    setShowGroupsDialog(false);
  }, []);

  const handleGroupEdit = useCallback((group: AccountGroup) => {
    setEditingGroup(group);
    setGroupFormData({
      groupName: group.groupName,
      description: group.description || '',
    });
  }, []);

  const handleGroupSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!groupFormData.groupName.trim()) {
        setError(isRTL ? 'اسم المجموعة مطلوب' : 'Group name is required');
        return;
      }
      setGroupSaving(true);
      setError(null);
      try {
        if (editingGroup) {
          await service.updateGroup(editingGroup.groupId, groupFormData);
        } else {
          await service.createGroup(
            groupFormData as CreateAccountGroupData
          );
        }
        const groups = await service.loadGroups();
        setAccountGroups(groups);
        setEditingGroup(null);
        setGroupFormData({ groupName: '', description: '' });
        setSuccess(isRTL ? 'تم الحفظ بنجاح' : 'Saved successfully');
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : (isRTL ? 'حدث خطأ' : 'Error')
        );
      } finally {
        setGroupSaving(false);
      }
    },
    [
      groupFormData,
      editingGroup,
      service,
      isRTL,
    ]
  );

  const handleGroupDelete = useCallback(async () => {
    if (!groupToDelete) return;
    try {
      await service.deleteGroup(groupToDelete.groupId);
      const groups = await service.loadGroups();
      setAccountGroups(groups);
      setGroupToDelete(null);
      setSuccess(isRTL ? 'تم الحذف بنجاح' : 'Deleted successfully');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : (isRTL ? 'حدث خطأ' : 'Error')
      );
    }
  }, [groupToDelete, service, isRTL]);

  const closeGroupsDialog = useCallback(() => {
    setShowGroupsDialog(false);
    setEditingGroup(null);
    setGroupFormData({ groupName: '', description: '' });
    setError(null);
  }, []);

  return {
    apiAccounts,
    accounts,
    taxSetups,
    currencies,
    loading,
    saving,
    deleting,
    error,
    success,
    setError,
    setSuccess,
    setFormData,
    formData,
    expandedNodes,
    selectedAccount,
    searchTerm,
    setSearchTerm,
    filteredAccounts,
    isEditing,
    accountToDelete,
    setAccountToDelete,
    currentIndex,
    toggleNode,
    handleAccountSelect,
    loadAccountToForm,
    handleNew,
    handleSave,
    handleEdit,
    handleDeleteClick,
    handleDeleteConfirm,
    navigateAccount,
    getAllAccountsFlat: () => getAllAccountsFlat(accounts),
    showGroupsDialog,
    setShowGroupsDialog,
    accountGroups,
    groupsLoading,
    editingGroup,
    groupFormData,
    setGroupFormData,
    groupSaving,
    groupToDelete,
    setGroupToDelete,
    handleOpenGroupsDialog,
    handleGroupSelect,
    handleGroupEdit,
    handleGroupSubmit,
    handleGroupDelete,
    closeGroupsDialog,
    refetch,
  };
}
