import React from 'react';
import { Tag } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface BrandHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function BrandHeader({ language, onAddClick, onClose }: BrandHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Tag className="w-8 h-8" />}
      title={isRTL ? 'إدارة البراندات' : 'Brands Management'}
      subtitle={isRTL ? 'إضافة وتعديل العلامات التجارية في نظام KAYAN ERP' : 'Add and manage brands in KAYAN ERP system'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
