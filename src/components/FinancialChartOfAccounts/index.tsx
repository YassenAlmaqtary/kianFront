import React from 'react';
import { CheckCircle } from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useChartOfAccounts } from '../../hooks/useChartOfAccounts';
import { ChartOfAccountsHeader } from './ChartOfAccountsHeader';
import { ChartOfAccountsToolbar } from './ChartOfAccountsToolbar';
import { ChartOfAccountsTree } from './ChartOfAccountsTree';
import { ChartOfAccountsDetailForm } from './ChartOfAccountsDetailForm';
import { ChartOfAccountsGroupsDialog } from './ChartOfAccountsGroupsDialog';
import { managementErrorContent } from '../ui';

interface FinancialChartOfAccountsProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function FinancialChartOfAccounts({
  language,
  isDarkMode,
  onClose,
}: FinancialChartOfAccountsProps) {
  const isRTL = language === 'ar';
  const hook = useChartOfAccounts({ language });
  const allAccounts = hook.getAllAccountsFlat();
  const currentAccountInfo = allAccounts[hook.currentIndex] ?? null;
  const errorContent = managementErrorContent(hook.error, isRTL);

  return (
    <>
      <div
        className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4"
        dir={isRTL ? 'rtl' : 'ltr'}
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose();
        }}
      >
        <div
          className={`${isDarkMode ? 'bg-slate-900' : 'bg-white'} rounded-2xl shadow-2xl max-w-[95vw] w-full max-h-[95vh] overflow-hidden flex flex-col`}
          onClick={(e) => e.stopPropagation()}
        >
          <ChartOfAccountsHeader language={language} onClose={onClose} />

          <ChartOfAccountsToolbar
            language={language}
            isDarkMode={isDarkMode}
            searchTerm={hook.searchTerm}
            onSearchTermChange={hook.setSearchTerm}
            onNew={hook.handleNew}
            onSave={hook.handleSave}
            onEdit={hook.handleEdit}
            onDeleteClick={hook.handleDeleteClick}
            onPrint={() => window.print()}
            onImportExcel={() =>
              alert(isRTL ? 'ميزة الاستيراد من Excel قيد التطوير' : 'Excel import feature is under development')
            }
            saving={hook.saving}
            isEditing={hook.isEditing}
            selectedAccount={hook.selectedAccount}
            currentIndex={hook.currentIndex}
            allAccountsCount={allAccounts.length}
            currentAccountInfo={currentAccountInfo}
            onNavigate={hook.navigateAccount}
          />

          <div className="flex-1 flex overflow-hidden">
            <div
              className={`w-80 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'} border-r flex flex-col`}
            >
              <div
                className={`px-4 py-3 border-b ${isDarkMode ? 'border-slate-700' : 'border-gray-200'}`}
              >
                <h3
                  className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
                >
                  {isRTL ? 'شجرة الحسابات' : 'Chart of Accounts Tree'}
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                <ChartOfAccountsTree
                  loading={hook.loading}
                  accounts={hook.filteredAccounts}
                  expandedNodes={hook.expandedNodes}
                  selectedAccount={hook.selectedAccount}
                  isDarkMode={isDarkMode}
                  language={language}
                  onToggleNode={hook.toggleNode}
                  onSelectAccount={hook.handleAccountSelect}
                />
              </div>
            </div>

            <div
              className={`flex-1 ${isDarkMode ? 'bg-slate-900' : 'bg-white'} overflow-y-auto p-6`}
            >
              {errorContent && <div className="mb-4">{errorContent}</div>}
              {hook.success && (
                <div
                  className={`mb-4 p-4 rounded-lg bg-green-500/10 border border-green-500/50 flex items-center gap-2 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>{hook.success}</span>
                </div>
              )}

              <ChartOfAccountsDetailForm
                formData={hook.formData}
                setFormData={hook.setFormData}
                isEditing={hook.isEditing}
                selectedAccount={hook.selectedAccount}
                apiAccounts={hook.apiAccounts}
                accountGroups={hook.accountGroups}
                taxSetups={hook.taxSetups}
                currencies={hook.currencies}
                isDarkMode={isDarkMode}
                language={language}
                onOpenGroupsDialog={hook.handleOpenGroupsDialog}
              />
            </div>
          </div>

          <div
            className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-100 border-gray-200'} border-t px-4 py-2 flex items-center justify-between text-sm`}
          >
            <div
              className={`${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}
            >
              {isRTL
                ? `تم تحميل بيانات: (${hook.selectedAccount?.accountCode ?? ''}) ${hook.selectedAccount?.descriptionAr ?? ''}`
                : `Data loaded: (${hook.selectedAccount?.accountCode ?? ''}) ${hook.selectedAccount?.descriptionEn ?? ''}`}
            </div>
            <div
              className={`flex items-center gap-4 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}
            >
              <span>{new Date().toLocaleTimeString()}</span>
              <span>{new Date().toLocaleDateString()}</span>
              <span>{language.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </div>

      {hook.accountToDelete && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => hook.setAccountToDelete(null)}
          onConfirm={hook.handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف الحساب "${hook.accountToDelete.descriptionAr}"؟`
              : `Are you sure you want to delete account "${hook.accountToDelete.descriptionEn}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={hook.deleting === hook.accountToDelete.id}
          section="accounting"
        />
      )}

      <ChartOfAccountsGroupsDialog
        isOpen={hook.showGroupsDialog}
        onClose={hook.closeGroupsDialog}
        accountGroups={hook.accountGroups}
        groupsLoading={hook.groupsLoading}
        editingGroup={hook.editingGroup}
        groupFormData={hook.groupFormData}
        setGroupFormData={hook.setGroupFormData}
        groupSaving={hook.groupSaving}
        groupToDelete={hook.groupToDelete}
        setGroupToDelete={hook.setGroupToDelete}
        onGroupSubmit={hook.handleGroupSubmit}
        onGroupSelect={hook.handleGroupSelect}
        onGroupEdit={hook.handleGroupEdit}
        onGroupDelete={hook.handleGroupDelete}
        isDarkMode={isDarkMode}
        language={language}
      />

      {hook.groupToDelete && (
        <ConfirmDialog
          isOpen={!!hook.groupToDelete}
          onClose={() => hook.setGroupToDelete(null)}
          onConfirm={hook.handleGroupDelete}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف المجموعة "${hook.groupToDelete.groupName}"؟`
              : `Are you sure you want to delete group "${hook.groupToDelete.groupName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          section="accounting"
        />
      )}
    </>
  );
}
