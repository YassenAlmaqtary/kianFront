import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface OpeningBalancesHeaderProps {
  language: 'ar' | 'en';
  onNewBalance: () => void;
  onClose?: () => void;
}

export function OpeningBalancesHeader({
  language,
  onNewBalance,
  onClose,
}: OpeningBalancesHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<LayoutGrid className="w-8 h-8" />}
      title={isRTL ? 'الأرصدة الافتتاحية' : 'Opening Balances'}
      subtitle={
        isRTL
          ? 'إدارة الأرصدة الافتتاحية للحسابات، العملاء، الموردين والمخزون'
          : 'Manage opening balances for accounts, customers, suppliers and inventory'
      }
      addLabel={isRTL ? 'رصيد جديد' : 'New Balance'}
      onAddClick={onNewBalance}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
