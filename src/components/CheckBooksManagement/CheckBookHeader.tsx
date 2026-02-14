import React from 'react';
import { BookOpen } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface CheckBookHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function CheckBookHeader({ language, onAddClick, onClose }: CheckBookHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<BookOpen className="w-8 h-8" />}
      title={isRTL ? 'إدارة دفاتر الشيكات' : 'CheckBooks Management'}
      subtitle={isRTL ? 'إضافة وتعديل دفاتر الشيكات' : 'Add and manage check books'}
      addLabel={isRTL ? 'إضافة دفتر' : 'Add CheckBook'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
