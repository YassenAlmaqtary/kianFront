import { Users } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface CustomerGroupHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CustomerGroupHeader({ language, onAddClick, onClose }: CustomerGroupHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Users className="w-8 h-8" />}
      title={isRTL ? 'تصنيفات العملاء' : 'Customer Categories'}
      subtitle={isRTL ? 'إضافة وتعديل تصنيفات العملاء وربطها بالحساب المحاسبي' : 'Create customer categories and link them to accounting accounts'}
      addLabel={isRTL ? 'جديد' : 'New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="sales"
      compact
    />
  );
}

