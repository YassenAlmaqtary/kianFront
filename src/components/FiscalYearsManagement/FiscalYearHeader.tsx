import { Calendar } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface FiscalYearHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function FiscalYearHeader({ language, onAddClick, onClose }: FiscalYearHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('fiscal-years', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Calendar className="w-8 h-8" />}
      title={isRTL ? 'إدارة السنوات المالية' : 'Fiscal Years Management'}
      subtitle={isRTL ? 'إضافة وتعديل السنوات المالية في نظام KAYAN ERP' : 'Add and manage fiscal years in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة سنة جديدة' : 'Add New Year') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
