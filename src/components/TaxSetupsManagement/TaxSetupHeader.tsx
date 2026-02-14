import React from 'react';
import { Receipt } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface TaxSetupHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function TaxSetupHeader({ language, onAddClick, onClose }: TaxSetupHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Receipt className="w-8 h-8" />}
      title={isRTL ? 'إدارة الضرائب' : 'Tax Setups Management'}
      subtitle={isRTL ? 'إدارة إعدادات الضرائب للمبيعات والمشتريات' : 'Manage tax setups for sales and purchases'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
