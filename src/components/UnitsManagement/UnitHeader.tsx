import { Package } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface UnitHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function UnitHeader({ language, onAddClick, onClose }: UnitHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('INVENTORY_UNITS', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Package className="w-8 h-8" />}
      title={isRTL ? 'إدارة الوحدات' : 'Units Management'}
      subtitle={isRTL ? 'إضافة وتعديل الوحدات المتاحة في نظام KAYAN ERP' : 'Add and manage units available in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
