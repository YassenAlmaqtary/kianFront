import { UserCheck } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface SalesRepHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function SalesRepHeader({ language, onAddClick, onClose }: SalesRepHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<UserCheck className="w-8 h-8" />}
      title={isRTL ? 'المناديب' : 'Sales Representatives'}
      subtitle={isRTL ? 'إضافة وتعديل مناديب المبيعات ونسبة العمولة' : 'Manage sales reps and commission rates'}
      addLabel={isRTL ? 'جديد' : 'New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="sales"
      compact
    />
  );
}

