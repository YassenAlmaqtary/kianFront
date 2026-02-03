import React from 'react';
import { Warehouse } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface StoreHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function StoreHeader({ language, onAddClick, onClose }: StoreHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Warehouse className="w-8 h-8" />}
      title={isRTL ? 'إدارة المخازن' : 'Stores Management'}
      subtitle={isRTL ? 'إضافة وتعديل المخازن في نظام KAYAN ERP' : 'Add and manage stores in KAYAN ERP system'}
      addLabel={isRTL ? 'إضافة جديد' : 'Add New'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="settings"
    />
  );
}
