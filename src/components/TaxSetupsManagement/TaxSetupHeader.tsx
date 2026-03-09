import { Receipt } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface TaxSetupHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function TaxSetupHeader({ language, onAddClick, onClose }: TaxSetupHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('tax-setups', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Receipt className="w-8 h-8" />}
      title={isRTL ? 'إدارة الضرائب' : 'Tax Setups Management'}
      subtitle={isRTL ? 'إدارة إعدادات الضرائب للمبيعات والمشتريات' : 'Manage tax setups for sales and purchases'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
