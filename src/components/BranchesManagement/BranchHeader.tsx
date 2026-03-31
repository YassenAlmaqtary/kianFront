import { Store } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface BranchHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function BranchHeader({ language, onAddClick, onClose }: BranchHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('Settings_BranchManagement', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Store className="w-8 h-8" />}
      title={isRTL ? 'إدارة الفروع / الشركات' : 'Branches / Companies Management'}
      subtitle={isRTL ? 'إضافة وتعديل الفروع في نظام KAYAN ERP' : 'Add and manage branches in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
