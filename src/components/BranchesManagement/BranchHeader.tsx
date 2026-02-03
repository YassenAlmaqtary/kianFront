import React from 'react';
import { Store } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface BranchHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function BranchHeader({ language, onAddClick, onClose }: BranchHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Store className="w-8 h-8" />}
      title={isRTL ? 'إدارة الفروع / الشركات' : 'Branches / Companies Management'}
      subtitle={isRTL ? 'إضافة وتعديل الفروع في نظام KAYAN ERP' : 'Add and manage branches in KAYAN ERP system'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
