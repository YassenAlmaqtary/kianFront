import { Tag } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface BrandHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function BrandHeader({ language, onAddClick, onClose }: BrandHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('brands', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Tag className="w-8 h-8" />}
      title={isRTL ? 'إدارة البراندات' : 'Brands Management'}
      subtitle={isRTL ? 'إضافة وتعديل العلامات التجارية في نظام KAYAN ERP' : 'Add and manage brands in KAYAN ERP system'}
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
