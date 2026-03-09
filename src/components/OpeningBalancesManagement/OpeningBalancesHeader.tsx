import { LayoutGrid } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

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
  const { allowed: canAdd } = usePermission('opening-balances', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<LayoutGrid className="w-8 h-8" />}
      title={isRTL ? 'الأرصدة الافتتاحية' : 'Opening Balances'}
      subtitle={
        isRTL
          ? 'إدارة الأرصدة الافتتاحية للحسابات، العملاء، الموردين والمخزون'
          : 'Manage opening balances for accounts, customers, suppliers and inventory'
      }
      addLabel={canAdd ? (isRTL ? 'رصيد جديد' : 'New Balance') : undefined}
      onAddClick={canAdd ? onNewBalance : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
