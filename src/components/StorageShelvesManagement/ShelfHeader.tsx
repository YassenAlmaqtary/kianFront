import { Layers } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface ShelfHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function ShelfHeader({ language, onAddClick, onClose }: ShelfHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('storage-shelves', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Layers className="w-8 h-8" />}
      title={isRTL ? 'إدارة الرفوف المخزنية' : 'Storage Shelves Management'}
      subtitle={isRTL ? 'إضافة وتعديل الرفوف المخزنية' : 'Add and manage storage shelves'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
