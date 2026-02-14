import React from 'react';
import { Layers } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface ShelfHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function ShelfHeader({ language, onAddClick, onClose }: ShelfHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Layers className="w-8 h-8" />}
      title={isRTL ? 'إدارة الرفوف المخزنية' : 'Storage Shelves Management'}
      subtitle={isRTL ? 'إضافة وتعديل الرفوف المخزنية' : 'Add and manage storage shelves'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="inventory"
    />
  );
}
