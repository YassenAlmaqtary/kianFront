import { Package } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface ProductGroupHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function ProductGroupHeader({ language, onAddClick, onClose }: ProductGroupHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('Settings_InventoryGroups', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Package className="w-8 h-8" />}
      title={isRTL ? 'إدارة مجموعات الأصناف' : 'Product Groups Management'}
      subtitle={isRTL ? 'إضافة وتعديل تصنيفات الأصناف' : 'Add and manage product categories'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
