import React from 'react';
import { Plus, Loader2 } from 'lucide-react';
import type { ChartAccountNode, ChartAccountFormData } from '../../types/chartOfAccounts';
import type { ApiAccount } from '../../types/chartOfAccounts';
import type { AccountGroup } from '../../types/chartOfAccounts';

type TaxSetupItem = { taxSetupId: number; taxCode: string; taxType: string; taxRate: number };
type CurrencyItem = { id?: number; currencyId?: number; currencyName?: string; currencyShorcut?: string; currencySymbol?: string; isActive?: boolean };

interface ChartOfAccountsDetailFormProps {
  formData: ChartAccountFormData;
  setFormData: React.Dispatch<React.SetStateAction<ChartAccountFormData>>;
  isEditing: boolean;
  selectedAccount: ChartAccountNode | null;
  apiAccounts: ApiAccount[];
  accountGroups: AccountGroup[];
  taxSetups: TaxSetupItem[];
  currencies: CurrencyItem[];
  isDarkMode: boolean;
  language: 'ar' | 'en';
  onOpenGroupsDialog: () => void;
}

const inputBase = (isDark: boolean, disabled?: boolean) =>
  `w-full px-4 py-2 rounded-lg border ${
    isDark
      ? 'bg-slate-700 border-slate-600 text-white'
      : 'bg-white border-gray-300 text-gray-900'
  } ${disabled ? 'disabled:opacity-50 disabled:cursor-not-allowed' : ''}`;

export function ChartOfAccountsDetailForm({
  formData,
  setFormData,
  isEditing,
  selectedAccount,
  apiAccounts,
  accountGroups,
  taxSetups,
  currencies,
  isDarkMode,
  language,
  onOpenGroupsDialog,
}: ChartOfAccountsDetailFormProps) {
  const isRTL = language === 'ar';
  const d = isDarkMode;
  const inputClass = inputBase(d, !isEditing);

  return (
    <div
      className={`${d ? 'bg-slate-800' : 'bg-white'} rounded-lg shadow-lg p-6 space-y-6`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
            {isRTL ? 'الرقم التسلسلي :' : 'Serial Number:'}
          </label>
          <input
            type="number"
            value={formData.serialNumber ?? ''}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                serialNumber: parseInt(e.target.value) || 0,
              }))
            }
            disabled={!isEditing}
            className={inputClass}
          />
        </div>
        <div>
          <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
            {isRTL ? 'رمز الحساب :' : 'Account Code:'}
          </label>
          <input
            type="text"
            value={formData.accountCode ?? ''}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, accountCode: e.target.value }))
            }
            disabled={!isEditing}
            className={inputClass}
          />
        </div>
        <div>
          <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
            {isRTL ? 'الوصف 1:' : 'Description 1:'}
          </label>
          <input
            type="text"
            value={formData.descriptionAr ?? ''}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, descriptionAr: e.target.value }))
            }
            disabled={!isEditing}
            className={inputClass}
          />
        </div>
        <div>
          <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
            {isRTL ? 'الوصف 2:' : 'Description 2:'}
          </label>
          <input
            type="text"
            value={formData.descriptionEn ?? ''}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, descriptionEn: e.target.value }))
            }
            disabled={!isEditing}
            className={inputClass}
          />
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className={`text-lg font-semibold mb-4 ${d ? 'text-white' : 'text-gray-900'}`}>
          {isRTL ? 'بيانات إضافيه للحسابات' : 'Additional Account Data'}
        </h3>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.stopAccount ?? false}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  stopAccount: e.target.checked,
                }))
              }
              disabled={!isEditing}
              className="w-5 h-5 rounded"
            />
            <label className={d ? 'text-slate-300' : 'text-gray-700'}>
              {isRTL ? 'إيقاف الحساب' : 'Stop Account'}
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'نوع الحساب :' : 'Account Type:'}
              </label>
              <select
                value={formData.accountType ?? 'رئيسي'}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    accountType: e.target.value as 'رئيسي' | 'فرعي',
                  }))
                }
                disabled={!isEditing}
                className={inputClass}
              >
                <option value="رئيسي">{isRTL ? 'رئيسي' : 'Main'}</option>
                <option value="فرعي">{isRTL ? 'فرعي' : 'Sub'}</option>
              </select>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'الحساب الأب :' : 'Parent Account:'}
              </label>
              <select
                value={formData.parentAccountId ?? ''}
                onChange={(e) => {
                  const parentId = parseInt(e.target.value) || undefined;
                  const selectedParent = apiAccounts.find(
                    (acc) => acc.accId === parentId
                  );
                  setFormData((prev) => ({
                    ...prev,
                    parentAccountId: parentId,
                    parentAccountName: selectedParent?.accName,
                    accountType: parentId ? 'فرعي' : 'رئيسي',
                  }));
                }}
                disabled={!isEditing}
                className={inputClass}
              >
                <option value="">
                  {isRTL ? 'لا يوجد (حساب رئيسي)' : 'None (Main Account)'}
                </option>
                {apiAccounts
                  .filter(
                    (acc) =>
                      acc.accType === 0 && acc.accId !== selectedAccount?.id
                  )
                  .map((acc) => (
                    <option key={acc.accId} value={acc.accId}>
                      {isRTL ? acc.accName : acc.accName2} ({acc.accCode})
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.forceBranch ?? false}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    forceBranch: e.target.checked,
                  }))
                }
                disabled={!isEditing}
                className="w-5 h-5 rounded"
              />
              <label className={d ? 'text-slate-300' : 'text-gray-700'}>
                {isRTL ? 'فرض الفرع' : 'Force Branch'}
              </label>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.forceCostCenter ?? false}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    forceCostCenter: e.target.checked,
                  }))
                }
                disabled={!isEditing}
                className="w-5 h-5 rounded"
              />
              <label className={d ? 'text-slate-300' : 'text-gray-700'}>
                {isRTL ? 'فرض مركز تكلفة' : 'Force Cost Center'}
              </label>
              {formData.forceCostCenter && (
                <select
                  value={formData.costCenterId ?? ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      costCenterId: parseInt(e.target.value) || undefined,
                    }))
                  }
                  disabled={!isEditing}
                  className={`flex-1 px-4 py-2 rounded-lg border ${d ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
                >
                  <option value="">
                    {isRTL ? 'اختر مركز التكلفة' : 'Select Cost Center'}
                  </option>
                  <option value="1">
                    {isRTL ? 'تكلفة الرياض جاليري' : 'Riyadh Gallery Cost'}
                  </option>
                </select>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.linkToGroup ?? false}
                  onChange={(e) => {
                    const newValue = e.target.checked;
                    setFormData((prev) => ({
                      ...prev,
                      linkToGroup: newValue,
                      groupId: newValue ? prev.groupId : undefined,
                      groupName: newValue ? prev.groupName : undefined,
                    }));
                  }}
                  disabled={!isEditing}
                  className="w-5 h-5 rounded"
                />
                <label className={d ? 'text-slate-300' : 'text-gray-700'}>
                  {isRTL ? 'ربط بمجموعة' : 'Link to Group'}
                </label>
              </div>
              {formData.linkToGroup && (
                <div className="flex items-center gap-2">
                  <select
                    value={formData.groupId ?? ''}
                    onChange={(e) => {
                      const groupId = parseInt(e.target.value) || undefined;
                      const g = accountGroups.find((x) => x.groupId === groupId);
                      setFormData((prev) => ({
                        ...prev,
                        groupId,
                        groupName: g?.groupName,
                      }));
                    }}
                    disabled={!isEditing}
                    className={inputClass}
                  >
                    <option value="">
                      {isRTL ? 'اختر المجموعة' : 'Select Group'}
                    </option>
                    {accountGroups.map((g) => (
                      <option key={g.groupId} value={g.groupId}>
                        {g.groupName}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={onOpenGroupsDialog}
                    disabled={!isEditing}
                    className={`p-2 rounded-lg transition-colors ${d ? 'bg-purple-600 hover:bg-purple-700 text-white' : 'bg-purple-500 hover:bg-purple-600 text-white'} disabled:opacity-50 disabled:cursor-not-allowed`}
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
                  checked={formData.multiCurrency ?? false}
                  onChange={(e) => {
                    const newValue = e.target.checked;
                    setFormData((prev) => ({
                      ...prev,
                      multiCurrency: newValue,
                      currencyId: newValue ? prev.currencyId : undefined,
                      currencyName: newValue ? prev.currencyName : undefined,
                    }));
                  }}
                  disabled={!isEditing}
                  className="w-5 h-5 rounded"
                />
                <label className={d ? 'text-slate-300' : 'text-gray-700'}>
                  {isRTL ? 'متعدد العملات' : 'Multi-currency'}
                </label>
              </div>
              {formData.multiCurrency && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                    {isRTL ? 'اختر العملة *' : 'Select Currency *'}
                  </label>
                  {currencies.length === 0 ? (
                    <div className="text-sm text-red-500">
                      {isRTL ? 'لا توجد عملات متاحة' : 'No currencies available'}
                    </div>
                  ) : (
                    <select
                      value={formData.currencyId ?? ''}
                      onChange={(e) => {
                        const currencyId = parseInt(e.target.value) || undefined;
                        const c = currencies.find(
                          (x) => (x.id ?? x.currencyId) === currencyId
                        );
                        setFormData((prev) => ({
                          ...prev,
                          currencyId: currencyId,
                          currencyName: c?.currencyName,
                          currency: c?.currencyShorcut ?? c?.currencySymbol ?? 'SAR',
                        }));
                      }}
                      disabled={!isEditing}
                      className={inputClass}
                    >
                      <option value="">
                        {isRTL ? 'اختر العملة' : 'Select Currency'}
                      </option>
                      {currencies
                        .filter((c) => c.isActive !== false)
                        .map((c) => {
                          const id = c.id ?? (c as CurrencyItem).currencyId;
                          return (
                            <option key={id} value={id}>
                              {c.currencyName} (
                              {c.currencyShorcut ?? c.currencySymbol ?? ''})
                            </option>
                          );
                        })}
                    </select>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'طبيعة الحساب :' : 'Account Nature:'}
              </label>
              <select
                value={formData.accountNature ?? 'دائن'}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    accountNature: e.target.value as 'مدين' | 'دائن',
                  }))
                }
                disabled={!isEditing}
                className={inputClass}
              >
                <option value="مدين">{isRTL ? 'مدين' : 'Debit'}</option>
                <option value="دائن">{isRTL ? 'دائن' : 'Credit'}</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.taxable ?? false}
                  onChange={(e) => {
                    const newValue = e.target.checked;
                    setFormData((prev) => ({
                      ...prev,
                      taxable: newValue,
                      taxSetupId: newValue ? prev.taxSetupId : undefined,
                      taxSetupName: newValue ? prev.taxSetupName : undefined,
                    }));
                  }}
                  disabled={!isEditing}
                  className="w-5 h-5 rounded"
                />
                <label className={d ? 'text-slate-300' : 'text-gray-700'}>
                  {isRTL ? 'خاضع للضريبة' : 'Taxable'}
                </label>
              </div>
              {formData.taxable && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                    {isRTL ? 'اختر الضريبة *' : 'Select Tax *'}
                  </label>
                  <select
                    value={formData.taxSetupId ?? ''}
                    onChange={(e) => {
                      const taxSetupId = parseInt(e.target.value) || undefined;
                      const t = taxSetups.find((x) => x.taxSetupId === taxSetupId);
                      setFormData((prev) => ({
                        ...prev,
                        taxSetupId,
                        taxSetupName: t?.taxCode,
                      }));
                    }}
                    disabled={!isEditing}
                    className={inputClass}
                  >
                    <option value="">
                      {isRTL ? 'اختر الضريبة' : 'Select Tax'}
                    </option>
                    {taxSetups.map((t) => (
                      <option key={t.taxSetupId} value={t.taxSetupId}>
                        {t.taxCode} -{' '}
                        {t.taxType === 'Sales'
                          ? isRTL
                            ? 'مبيعات'
                            : 'Sales'
                          : isRTL
                            ? 'مشتريات'
                            : 'Purchases'}{' '}
                        ({t.taxRate}%)
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'التصنيف :' : 'Classification:'}
              </label>
              <input
                type="text"
                value={formData.classification ?? ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    classification: e.target.value,
                  }))
                }
                disabled={!isEditing}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className={`text-lg font-semibold mb-4 ${d ? 'text-white' : 'text-gray-900'}`}>
          {isRTL ? 'معلومات إضافية' : 'Additional Information'}
        </h3>
        <div className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
              {isRTL ? 'ملاحظة:' : 'Note:'}
            </label>
            <textarea
              value={formData.note ?? ''}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, note: e.target.value }))
              }
              disabled={!isEditing}
              rows={3}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'تاريخ الاضافة :' : 'Date Added:'}
              </label>
              <input
                type="text"
                value={selectedAccount?.dateAdded ?? ''}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${d ? 'bg-slate-700 border-slate-600 text-slate-400' : 'bg-gray-100 border-gray-300 text-gray-500'} cursor-not-allowed`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'مدخل الحساب :' : 'Account Creator:'}
              </label>
              <input
                type="text"
                value={selectedAccount?.accountCreator ?? ''}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${d ? 'bg-slate-700 border-slate-600 text-slate-400' : 'bg-gray-100 border-gray-300 text-gray-500'} cursor-not-allowed`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'تاريخ آخر تعديل :' : 'Last Modified Date:'}
              </label>
              <input
                type="text"
                value={selectedAccount?.lastModifiedDate ?? ''}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${d ? 'bg-slate-700 border-slate-600 text-slate-400' : 'bg-gray-100 border-gray-300 text-gray-500'} cursor-not-allowed`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'معدل الحساب :' : 'Account Rate:'}
              </label>
              <input
                type="text"
                value={selectedAccount?.accountRate ?? ''}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${d ? 'bg-slate-700 border-slate-600 text-slate-400' : 'bg-gray-100 border-gray-300 text-gray-500'} cursor-not-allowed`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${d ? 'text-slate-300' : 'text-gray-700'}`}>
                {isRTL ? 'عدد مرات التعديل' : 'Number of Modifications'}
              </label>
              <input
                type="text"
                value={selectedAccount?.modificationCount ?? ''}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${d ? 'bg-slate-700 border-slate-600 text-slate-400' : 'bg-gray-100 border-gray-300 text-gray-500'} cursor-not-allowed`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
