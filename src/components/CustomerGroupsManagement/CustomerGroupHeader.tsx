import { Users } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface CustomerGroupHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CustomerGroupHeader({ language, onAddClick, onClose }: CustomerGroupHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('customer-groups', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Users className="w-8 h-8" />}
      title={isRTL ? 'تصنيفات العملاء' : 'Customer Categories'}
      subtitle={isRTL ? 'إضافة وتعديل تصنيفات العملاء وربطها بالحساب المحاسبي' : 'Create customer categories and link them to accounting accounts'}
      addLabel={canAdd ? (isRTL ? 'جديد' : 'New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="sales"
      compact
    />
  );
}

