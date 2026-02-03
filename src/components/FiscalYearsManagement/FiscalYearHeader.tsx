import React from 'react';
import { Calendar } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface FiscalYearHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function FiscalYearHeader({ language, onAddClick, onClose }: FiscalYearHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Calendar className="w-8 h-8" />}
      title={isRTL ? 'إدارة السنوات المالية' : 'Fiscal Years Management'}
      subtitle={isRTL ? 'إضافة وتعديل السنوات المالية في نظام KAYAN ERP' : 'Add and manage fiscal years in KAYAN ERP system'}
      addLabel={isRTL ? 'إضافة سنة جديدة' : 'Add New Year'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
