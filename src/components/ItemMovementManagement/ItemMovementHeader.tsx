import React from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface ItemMovementHeaderProps {
  language: 'ar' | 'en';
  onClose?: () => void;
}

export function ItemMovementHeader({ language, onClose }: ItemMovementHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<ArrowRightLeft className="w-8 h-8" />}
      title={isRTL ? 'حركة الأصناف' : 'Item Movement'}
      subtitle={isRTL ? 'استعلام عن حركات الأصناف حسب الفترة والصنف' : 'Query item movements by period and item'}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
