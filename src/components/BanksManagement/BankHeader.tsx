import React from 'react';
import { Building2 } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface BankHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function BankHeader({ language, onAddClick, onClose }: BankHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Building2 className="w-8 h-8" />}
      title={isRTL ? 'إدارة البنوك' : 'Banks Management'}
      subtitle={isRTL ? 'إضافة وتعديل البنوك في نظام KAYAN ERP' : 'Add and manage banks in KAYAN ERP system'}
      addLabel={isRTL ? 'إضافة بنك' : 'Add Bank'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
