import { DollarSign } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface CurrencyHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CurrencyHeader({ language, onAddClick, onClose }: CurrencyHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('currencies', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<DollarSign className="w-8 h-8" />}
      title={isRTL ? 'إدارة العملات' : 'Currencies Management'}
      subtitle={
        isRTL
          ? 'إضافة وتعديل العملات المتاحة في نظام KAYAN ERP'
          : 'Add and manage currencies available in KAYAN ERP system'
      }
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
