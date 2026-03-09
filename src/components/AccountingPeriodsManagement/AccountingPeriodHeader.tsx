import { Calendar } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface AccountingPeriodHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function AccountingPeriodHeader({ language, onAddClick, onClose }: AccountingPeriodHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('accounting-periods', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Calendar className="w-8 h-8" />}
      title={isRTL ? 'إدارة الفترات المحاسبية' : 'Accounting Periods Management'}
      subtitle={isRTL ? 'إضافة وتعديل الفترات المحاسبية في نظام KAYAN ERP' : 'Add and manage accounting periods in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
