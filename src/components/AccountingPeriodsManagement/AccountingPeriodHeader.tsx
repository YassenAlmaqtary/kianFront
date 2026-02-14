import React from 'react';
import { Calendar } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface AccountingPeriodHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function AccountingPeriodHeader({ language, onAddClick, onClose }: AccountingPeriodHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Calendar className="w-8 h-8" />}
      title={isRTL ? 'إدارة الفترات المحاسبية' : 'Accounting Periods Management'}
      subtitle={isRTL ? 'إضافة وتعديل الفترات المحاسبية في نظام KAYAN ERP' : 'Add and manage accounting periods in KAYAN ERP system'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
