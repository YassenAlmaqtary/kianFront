import React from 'react';
import { DollarSign } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface CurrencyHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CurrencyHeader({ language, onAddClick, onClose }: CurrencyHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<DollarSign className="w-8 h-8" />}
      title={isRTL ? 'إدارة العملات' : 'Currencies Management'}
      subtitle={
        isRTL
          ? 'إضافة وتعديل العملات المتاحة في نظام KAYAN ERP'
          : 'Add and manage currencies available in KAYAN ERP system'
      }
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
