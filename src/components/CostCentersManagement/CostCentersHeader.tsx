import React from 'react';
import { GitCompare } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface CostCentersHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CostCentersHeader({ language, onAddClick, onClose }: CostCentersHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<GitCompare className="w-8 h-8" />}
      title={isRTL ? 'مراكز التكلفة' : 'Cost Centers'}
      subtitle={isRTL ? 'إدارة مراكز التكلفة في نظام KAYAN ERP' : 'Manage cost centers in KAYAN ERP system'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
