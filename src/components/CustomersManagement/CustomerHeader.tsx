import { UserPlus } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface CustomerHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CustomerHeader({ language, onAddClick, onClose }: CustomerHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('customers', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<UserPlus className="w-8 h-8" />}
      title={isRTL ? 'إدارة العملاء' : 'Customer Management'}
      subtitle={isRTL ? 'إضافة وتعديل بيانات العملاء وربط التصنيف والمندوب' : 'Manage customers and link category & sales rep'}
      addLabel={canAdd ? (isRTL ? 'جديد' : 'New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="sales"
      compact
    />
  );
}
