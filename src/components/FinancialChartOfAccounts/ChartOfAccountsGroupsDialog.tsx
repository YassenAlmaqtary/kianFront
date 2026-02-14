import React from 'react';
import { X, Save, Loader2, Edit, Trash2, CheckCircle } from 'lucide-react';
import type { AccountGroup } from '../../types/chartOfAccounts';

interface ChartOfAccountsGroupsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  accountGroups: AccountGroup[];
  groupsLoading: boolean;
  editingGroup: AccountGroup | null;
  groupFormData: { groupName: string; description: string };
  setGroupFormData: React.Dispatch<
    React.SetStateAction<{ groupName: string; description: string }>
  >;
  groupSaving: boolean;
  groupToDelete: AccountGroup | null;
  setGroupToDelete: React.Dispatch<React.SetStateAction<AccountGroup | null>>;
  onGroupSubmit: (e: React.FormEvent) => void;
  onGroupSelect: (group: AccountGroup) => void;
  onGroupEdit: (group: AccountGroup) => void;
  onGroupDelete: () => void;
  isDarkMode: boolean;
  language: 'ar' | 'en';
}

export function ChartOfAccountsGroupsDialog({
  isOpen,
  onClose,
  accountGroups,
  groupsLoading,
  editingGroup,
  groupFormData,
  setGroupFormData,
  groupSaving,
  onGroupSubmit,
  onGroupSelect,
  onGroupEdit,
  setGroupToDelete,
  isDarkMode,
  language,
}: ChartOfAccountsGroupsDialogProps) {
  const isRTL = language === 'ar';
  const inputClass = `w-full px-4 py-2 rounded-lg border ${
    isDarkMode
      ? 'bg-slate-700 border-slate-600 text-white'
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
      <div
        className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}
      >
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold">
              {isRTL ? 'إدارة تصنيفات الحسابات' : 'Account Groups Management'}
            </h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form
            onSubmit={onGroupSubmit}
            className="mb-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg"
          >
            <h4
              className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
            >
              {editingGroup
                ? (isRTL ? 'تعديل المجموعة' : 'Edit Group')
                : (isRTL ? 'إضافة مجموعة جديدة' : 'Add New Group')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}
                >
                  {isRTL ? 'اسم المجموعة *' : 'Group Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={groupFormData.groupName}
                  onChange={(e) =>
                    setGroupFormData((prev) => ({
                      ...prev,
                      groupName: e.target.value,
                    }))
                  }
                  placeholder={isRTL ? 'مثال: البنوك' : 'Example: Banks'}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}
                >
                  {isRTL ? 'الوصف' : 'Description'}
                </label>
                <input
                  type="text"
                  value={groupFormData.description}
                  onChange={(e) =>
                    setGroupFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder={isRTL ? 'وصف المجموعة' : 'Group description'}
                  className={inputClass}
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
            </div>
          </form>

          <div>
            <h4
              className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
            >
              {isRTL ? 'قائمة المجموعات' : 'Groups List'}
            </h4>
            {groupsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
              </div>
            ) : accountGroups.length === 0 ? (
              <div
                className={`text-center py-8 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}
              >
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
                        <h5
                          className={`font-semibold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
                        >
                          {group.groupName}
                        </h5>
                        {group.description && (
                          <p
                            className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}
                          >
                            {group.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onGroupSelect(group)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                          title={isRTL ? 'اختيار' : 'Select'}
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onGroupEdit(group)}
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
  );
}
