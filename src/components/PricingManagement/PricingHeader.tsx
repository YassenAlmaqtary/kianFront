import React from 'react';
import { Tag } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface PricingHeaderProps {
  language: 'ar' | 'en';
  onClose?: () => void;
}

export function PricingHeader({ language, onClose }: PricingHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Tag className="w-8 h-8" />}
      title={isRTL ? 'إدارة التسعير' : 'Pricing Management'}
      subtitle={isRTL ? 'قوائم الأسعار وربط الفروع وتسعير الأصناف' : 'Price lists, branch linking and item pricing'}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
