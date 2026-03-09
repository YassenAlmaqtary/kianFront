import { Building2 } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface CompanyHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CompanyHeader({ language, onAddClick, onClose }: CompanyHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('companies', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Building2 className="w-8 h-8" />}
      title={isRTL ? 'إدارة بيانات الشركة' : 'Company Data Management'}
      subtitle={isRTL ? 'إضافة وتعديل بيانات الشركات في نظام KAYAN ERP' : 'Add and manage company data in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
