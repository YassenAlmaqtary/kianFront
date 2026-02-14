import {
  accountsApi,
  accountGroupsApi,
  taxSetupsApi,
  currenciesApi,
} from '../lib/api';
import type {
  ChartAccountNode,
  ChartAccountFormData,
  ApiAccount,
  CreateAccountData,
  AccountGroup,
  CreateAccountGroupData,
} from '../types/chartOfAccounts';
import { toast } from '../components/Toast';

interface ChartOfAccountsServiceOptions {
  language: 'ar' | 'en';
}

export class ChartOfAccountsService {
  private isRTL: boolean;

  constructor(options: ChartOfAccountsServiceOptions) {
    this.isRTL = options.language === 'ar';
  }

  /** تحويل حساب API إلى عقدة شجرة */
  convertApiToNode(
    apiAccount: ApiAccount,
    allAccounts: ApiAccount[]
  ): ChartAccountNode {
    const parentAccount =
      apiAccount.accParent > 0
        ? allAccounts.find((acc) => acc.accId === apiAccount.accParent)
        : null;

    return {
      id: apiAccount.accId,
      serialNumber: apiAccount.accId,
      accountCode: String(apiAccount.accCode),
      descriptionAr: apiAccount.accName,
      descriptionEn: apiAccount.accName2,
      accountType: apiAccount.accType === 0 ? 'رئيسي' : 'فرعي',
      parentAccountId:
        apiAccount.accParent > 0 ? apiAccount.accParent : undefined,
      parentAccountName: parentAccount ? parentAccount.accName : undefined,
      forceBranch: false,
      forceCostCenter: false,
      linkToGroup: apiAccount.isLinkWithGroup || false,
      groupId: apiAccount.groupId ?? undefined,
      currency: 'SAR',
      currencyId: apiAccount.currencyId || undefined,
      multiCurrency: apiAccount.isMultiCurrency || false,
      accountNature: apiAccount.accDmType === 0 ? 'مدين' : 'دائن',
      taxable: apiAccount.isTaxable || false,
      classification: String(apiAccount.accountCategory),
      stopAccount: apiAccount.accStopped || false,
      note: apiAccount.accNote ?? undefined,
      dateAdded: apiAccount.addDate
        ? new Date(apiAccount.addDate).toLocaleDateString('ar-SA')
        : undefined,
      accountCreator: String(apiAccount.addUser),
      lastModifiedDate: apiAccount.editDate
        ? new Date(apiAccount.editDate).toLocaleDateString('ar-SA')
        : undefined,
      accountModifier: apiAccount.editUser
        ? String(apiAccount.editUser)
        : undefined,
      modificationCount: apiAccount.numOfEdit ?? undefined,
      children: undefined,
      childCount: 0,
    };
  }

  /** بناء شجرة الحسابات من قائمة API */
  buildAccountTree(apiAccounts: ApiAccount[]): ChartAccountNode[] {
    const accountMap = new Map<number, ChartAccountNode>();
    const rootAccounts: ChartAccountNode[] = [];
    const processedIds = new Set<number>();

    apiAccounts.forEach((apiAcc) => {
      accountMap.set(
        apiAcc.accId,
        this.convertApiToNode(apiAcc, apiAccounts)
      );
    });

    apiAccounts.forEach((apiAcc) => {
      const account = accountMap.get(apiAcc.accId);
      if (!account) return;
      if (processedIds.has(apiAcc.accId)) return;
      processedIds.add(apiAcc.accId);

      if (
        apiAcc.accParent === 0 ||
        !apiAcc.accParent ||
        apiAcc.accParent === apiAcc.accId
      ) {
        rootAccounts.push(account);
      } else {
        const parent = accountMap.get(apiAcc.accParent);
        if (parent) {
          if (parent.id === account.id) {
            rootAccounts.push(account);
            return;
          }
          if (!parent.children) parent.children = [];
          parent.children.push(account);
          parent.childCount = (parent.childCount || 0) + 1;
        } else {
          rootAccounts.push(account);
        }
      }
    });

    return rootAccounts;
  }

  async loadAccounts(): Promise<{
    apiAccounts: ApiAccount[];
    accounts: ChartAccountNode[];
  }> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error(
        this.isRTL
          ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.'
          : 'Please login first. Token not found.'
      );
    }
    const apiAccountsData = await accountsApi.getAll();
    const accounts = this.buildAccountTree(apiAccountsData);
    return { apiAccounts: apiAccountsData, accounts };
  }

  async loadGroups(): Promise<AccountGroup[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) throw new Error(this.isRTL ? 'غير مصرح.' : 'Unauthorized.');
    return accountGroupsApi.getAll();
  }

  async loadTaxSetups(): Promise<import('../lib/api').TaxSetup[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) return [];
    return taxSetupsApi.getAll();
  }

  async loadCurrencies(): Promise<import('../lib/api').Currency[]> {
    const token = localStorage.getItem('auth_token');
    if (!token) return [];
    return currenciesApi.getAll();
  }

  formDataToCreateAccount(
    formData: ChartAccountFormData,
    taxType: string | null
  ): CreateAccountData {
    return {
      accCode: parseInt(String(formData.accountCode)) || 0,
      accName: (formData.descriptionAr ?? '').trim(),
      accName2: (formData.descriptionEn ?? '').trim(),
      accType: formData.accountType === 'رئيسي' ? 0 : 1,
      accParent: formData.parentAccountId ?? 0,
      accDmType: formData.accountNature === 'مدين' ? 0 : 1,
      accNote: formData.note || null,
      accStopped: formData.stopAccount ?? false,
      accStoppedType: 0,
      reasonsStop: null,
      accountCategory: parseInt(String(formData.classification)) || 0,
      isBranchRequired: formData.forceBranch ?? false,
      isCostCenterRequired: formData.forceCostCenter ?? false,
      costCenterId: formData.costCenterId ?? 0,
      dtpFrom: null,
      dtpTo: null,
      isLinkWithGroup: formData.linkToGroup ?? false,
      groupId: formData.groupId ?? null,
      currencyId: formData.currencyId ?? 0,
      isMultiCurrency: formData.multiCurrency ?? false,
      isTaxable: formData.taxable ?? false,
      taxType: taxType ?? null,
    };
  }

  async createAccount(data: CreateAccountData): Promise<ApiAccount> {
    const created = await accountsApi.create(data);
    toast.addSuccess(this.isRTL ? 'الحساب' : 'Account');
    return created;
  }

  async updateAccount(
    id: number,
    data: Partial<CreateAccountData>
  ): Promise<ApiAccount> {
    const updated = await accountsApi.update(id, data);
    toast.updateSuccess(this.isRTL ? 'الحساب' : 'Account');
    return updated;
  }

  async deleteAccount(id: number): Promise<void> {
    await accountsApi.delete(id);
    toast.deleteSuccess(this.isRTL ? 'الحساب' : 'Account');
  }

  async createGroup(data: CreateAccountGroupData): Promise<AccountGroup> {
    return accountGroupsApi.create(data);
  }

  async updateGroup(
    id: number,
    data: { groupName: string; description: string }
  ): Promise<AccountGroup> {
    return accountGroupsApi.update(id, data);
  }

  async deleteGroup(id: number): Promise<void> {
    await accountGroupsApi.delete(id);
    toast.deleteSuccess(
      this.isRTL ? 'مجموعة الحسابات' : 'Account Group'
    );
  }

  validateAccountForm(formData: ChartAccountFormData): {
    isValid: boolean;
    error?: string;
  } {
    if (
      !formData.accountCode?.toString().trim() ||
      !formData.descriptionAr?.trim() ||
      !formData.descriptionEn?.trim()
    ) {
      return {
        isValid: false,
        error: this.isRTL
          ? 'يرجى ملء جميع الحقول المطلوبة'
          : 'Please fill all required fields',
      };
    }
    return { isValid: true };
  }
}
