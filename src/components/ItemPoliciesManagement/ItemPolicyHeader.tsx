import React from 'react';
import { Shield } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface ItemPolicyHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function ItemPolicyHeader({
  language,
  onAddClick,
  onClose,
}: ItemPolicyHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Shield className="w-8 h-8" />}
      title={isRTL ? 'سياسات محاسبة الأصناف' : 'Accounting Item Policies'}
      subtitle={isRTL ? 'تعريف سياسات الأصناف وأنواعها' : 'Define item policies and types'}
      addLabel={isRTL ? 'جديد' : 'New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
