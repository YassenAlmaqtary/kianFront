import React from 'react';
import { Package } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface ProductGroupHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function ProductGroupHeader({ language, onAddClick, onClose }: ProductGroupHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Package className="w-8 h-8" />}
      title={isRTL ? 'إدارة مجموعات المنتجات' : 'Product Groups Management'}
      subtitle={isRTL ? 'إضافة وتعديل تصنيفات المنتجات' : 'Add and manage product categories'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
