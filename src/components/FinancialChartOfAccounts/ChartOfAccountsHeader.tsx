import React from 'react';
import { FolderTree, X } from 'lucide-react';

interface ChartOfAccountsHeaderProps {
  language: 'ar' | 'en';
  onClose?: () => void;
}

export function ChartOfAccountsHeader({
  language,
  onClose,
}: ChartOfAccountsHeaderProps) {
  const isRTL = language === 'ar';
  return (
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
  );
}
