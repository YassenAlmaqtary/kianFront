import { Warehouse } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface StoreHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function StoreHeader({ language, onAddClick, onClose }: StoreHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('Inventory_WarehouseSetup', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Warehouse className="w-8 h-8" />}
      title={isRTL ? 'إدارة المخازن' : 'Stores Management'}
      subtitle={isRTL ? 'إضافة وتعديل المخازن في نظام KAYAN ERP' : 'Add and manage stores in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
