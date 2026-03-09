import { FileText } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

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
  const { allowed: canAdd } = usePermission('journal-entries', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<FileText className="w-8 h-8" />}
      title={isRTL ? 'القيود اليومية' : 'Journal Entries'}
      subtitle={isRTL ? 'إدارة القيود المالية والعمليات المحاسبية' : 'Manage financial records and accounting entries'}
      addLabel={canAdd ? (isRTL ? 'قيد جديد' : 'New Entry') : undefined}
      onAddClick={canAdd ? onNewEntry : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
