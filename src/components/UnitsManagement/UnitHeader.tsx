import React from 'react';
import { Package } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface UnitHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function UnitHeader({ language, onAddClick, onClose }: UnitHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Package className="w-8 h-8" />}
      title={isRTL ? 'إدارة الوحدات' : 'Units Management'}
      subtitle={isRTL ? 'إضافة وتعديل الوحدات المتاحة في نظام KAYAN ERP' : 'Add and manage units available in KAYAN ERP system'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
