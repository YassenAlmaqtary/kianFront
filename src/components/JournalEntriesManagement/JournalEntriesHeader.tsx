import React from 'react';
import { FileText } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface JournalEntriesHeaderProps {
  language: 'ar' | 'en';
  onNewEntry: () => void;
  onClose?: () => void;
}

export function JournalEntriesHeader({
  language,
  onNewEntry,
  onClose,
}: JournalEntriesHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<FileText className="w-8 h-8" />}
      title={isRTL ? 'القيود اليومية' : 'Journal Entries'}
      subtitle={isRTL ? 'إدارة القيود المالية والعمليات المحاسبية' : 'Manage financial records and accounting entries'}
      addLabel={isRTL ? 'قيد جديد' : 'New Entry'}
      onAddClick={onNewEntry}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
