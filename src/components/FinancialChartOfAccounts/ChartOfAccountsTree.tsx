import React from 'react';
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  Loader2,
} from 'lucide-react';
import type { ChartAccountNode } from '../../types/chartOfAccounts';

interface ChartOfAccountsTreeProps {
  loading: boolean;
  accounts: ChartAccountNode[];
  expandedNodes: Set<number>;
  selectedAccount: ChartAccountNode | null;
  isDarkMode: boolean;
  language: 'ar' | 'en';
  onToggleNode: (accountId: number) => void;
  onSelectAccount: (account: ChartAccountNode) => void;
}

export function ChartOfAccountsTree({
  loading,
  accounts,
  expandedNodes,
  selectedAccount,
  isDarkMode,
  language,
  onToggleNode,
  onSelectAccount,
}: ChartOfAccountsTreeProps) {
  const isRTL = language === 'ar';

  const renderTree = (
    items: ChartAccountNode[],
    depth: number = 0
  ): React.ReactNode => {
    return items.map((account) => {
      const hasChildren =
        account.children && account.children.length > 0;
      const isExpanded = expandedNodes.has(account.id);
      const isSelected = selectedAccount?.id === account.id;

      return (
        <div key={account.id}>
          <div
            className={`
              flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all
              ${isSelected
                ? isDarkMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-100 text-blue-900'
                : isDarkMode
                  ? 'hover:bg-slate-700 text-slate-200'
                  : 'hover:bg-gray-100 text-gray-700'
              }
            `}
            style={{ marginRight: `${depth * 1.5}rem` }}
            onClick={() => onSelectAccount(account)}
          >
            {hasChildren ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleNode(account.id);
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
            {account.childCount != null && account.childCount > 0 && (
              <span className="text-xs opacity-70">
                {account.childCount}
              </span>
            )}
          </div>
          {hasChildren && isExpanded && account.children && (
            <div className="mt-1">
              {renderTree(account.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {renderTree(accounts)}
    </div>
  );
}
