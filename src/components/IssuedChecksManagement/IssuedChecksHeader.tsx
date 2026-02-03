import React from 'react';
import { FileText } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface IssuedChecksHeaderProps {
  language: 'ar' | 'en';
  onClose: () => void;
}

export function IssuedChecksHeader({ language, onClose }: IssuedChecksHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<FileText className="w-8 h-8" />}
      title={isRTL ? 'إدارة الشيكات الصادرة' : 'Issued Checks Management'}
      subtitle={isRTL ? 'عرض وإدارة الشيكات الصادرة' : 'View and manage issued checks'}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
