import { GitCompare } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface CostCentersHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CostCentersHeader({ language, onAddClick, onClose }: CostCentersHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('cost-centers', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<GitCompare className="w-8 h-8" />}
      title={isRTL ? 'مراكز التكلفة' : 'Cost Centers'}
      subtitle={isRTL ? 'إدارة مراكز التكلفة في نظام KAYAN ERP' : 'Manage cost centers in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
