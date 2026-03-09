import { Package } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface ProductsHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function ProductsHeader({
  language,
  onAddClick,
  onClose,
}: ProductsHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('products', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Package className="w-8 h-8" />}
      title={isRTL ? 'إدارة المنتجات' : 'Products Management'}
      subtitle={
        isRTL
          ? 'إضافة وتعديل المنتجات المتاحة في نظام KAYAN ERP'
          : 'Add and manage products available in KAYAN ERP system'
      }
      addLabel={canAdd ? (isRTL ? 'إضافة جديد' : 'Add New') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
