import { BookOpen } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface CheckBookHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CheckBookHeader({ language, onAddClick, onClose }: CheckBookHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('check-books', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<BookOpen className="w-8 h-8" />}
      title={isRTL ? 'إدارة دفاتر الشيكات' : 'CheckBooks Management'}
      subtitle={isRTL ? 'إضافة وتعديل دفاتر الشيكات' : 'Add and manage check books'}
      addLabel={canAdd ? (isRTL ? 'إضافة دفتر' : 'Add CheckBook') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
