import React from 'react';
import { Package } from 'lucide-react';
import { ManagementHeader } from '../ui';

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
  return (
    <ManagementHeader
      icon={<Package className="w-8 h-8" />}
      title={isRTL ? 'إدارة المنتجات' : 'Products Management'}
      subtitle={
        isRTL
          ? 'إضافة وتعديل المنتجات المتاحة في نظام KAYAN ERP'
          : 'Add and manage products available in KAYAN ERP system'
      }
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
