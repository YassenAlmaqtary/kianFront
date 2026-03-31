import { UserPlus } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface CustomerHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CustomerHeader({ language, onAddClick, onClose }: CustomerHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<UserPlus className="w-8 h-8" />}
      title={isRTL ? 'إدارة العملاء' : 'Customer Management'}
      subtitle={isRTL ? 'إضافة وتعديل بيانات العملاء وربط التصنيف والمندوب' : 'Manage customers and link category & sales rep'}
      addLabel={isRTL ? 'جديد' : 'New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="sales"
      compact
    />
  );
}

