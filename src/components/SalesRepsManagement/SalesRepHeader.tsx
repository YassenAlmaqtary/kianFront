import { UserCheck } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface SalesRepHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function SalesRepHeader({ language, onAddClick, onClose }: SalesRepHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('sales-reps', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<UserCheck className="w-8 h-8" />}
      title={isRTL ? 'المناديب' : 'Sales Representatives'}
      subtitle={isRTL ? 'إضافة وتعديل مناديب المبيعات ونسبة العمولة' : 'Manage sales reps and commission rates'}
      addLabel={canAdd ? (isRTL ? 'جديد' : 'New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="sales"
      compact
    />
  );
}
