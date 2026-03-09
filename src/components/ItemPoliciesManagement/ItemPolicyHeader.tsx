import { Shield } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface ItemPolicyHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function ItemPolicyHeader({
  language,
  onAddClick,
  onClose,
}: ItemPolicyHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('item-policies', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Shield className="w-8 h-8" />}
      title={isRTL ? 'سياسات محاسبة الأصناف' : 'Accounting Item Policies'}
      subtitle={isRTL ? 'تعريف سياسات الأصناف وأنواعها' : 'Define item policies and types'}
      addLabel={canAdd ? (isRTL ? 'جديد' : 'New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
