import { Building2 } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface BankHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function BankHeader({ language, onAddClick, onClose }: BankHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('banks', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Building2 className="w-8 h-8" />}
      title={isRTL ? 'إدارة البنوك' : 'Banks Management'}
      subtitle={isRTL ? 'إضافة وتعديل البنوك في نظام KAYAN ERP' : 'Add and manage banks in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة بنك' : 'Add Bank') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
