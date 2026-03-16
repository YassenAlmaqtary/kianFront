import React from 'react';
import { ClipboardList } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface InventoryCountHeaderProps {
  language: 'ar' | 'en';
  onClose?: () => void;
}

export function InventoryCountHeader({ language, onClose }: InventoryCountHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<ClipboardList className="w-7 h-7" />}
      title={isRTL ? 'جرد الأصناف' : 'Inventory Stock'}
      subtitle={isRTL ? 'عرض أصناف المخزون للجرد والطباعة والتصدير' : 'View inventory items for count, print and export'}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
      compact
    />
  );
}
