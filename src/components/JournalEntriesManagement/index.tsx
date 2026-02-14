import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { JournalEntryForm } from '../JournalEntryForm';
import { ConfirmDialog } from '../ConfirmDialog';
import { useJournalEntries } from '../../hooks/useJournalEntries';
import { JournalEntriesHeader } from './JournalEntriesHeader';
import { JournalEntriesTable } from './JournalEntriesTable';
import { managementErrorContent } from '../ui';
import type { JournalEntryHeader } from '../../lib/api';

interface JournalEntriesManagementProps {
  language?: 'ar' | 'en';
  isDarkMode?: boolean;
  onClose?: () => void;
}

export function JournalEntriesManagement({
  language = 'ar',
  isDarkMode = true,
  onClose,
}: JournalEntriesManagementProps) {
  const isRTL = language === 'ar';
  const [showForm, setShowForm] = useState(false);
  const [selectedEntryId, setSelectedEntryId] = useState<number | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<JournalEntryHeader | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const {
    entries,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    userMap,
    handleDelete,
    handlePost,
    handleReverse,
    refetch,
  } = useJournalEntries({ language });

  const errorContent = managementErrorContent(error, isRTL);

  const onNewEntry = () => {
    setSelectedEntryId(null);
    setIsViewMode(false);
    setShowForm(true);
  };
  const onView = (id: number) => {
    setSelectedEntryId(id);
    setIsViewMode(true);
    setShowForm(true);
  };
  const onEdit = (id: number) => {
    setSelectedEntryId(id);
    setIsViewMode(false);
    setShowForm(true);
  };
  const onDeleteWithConfirm = (id: number) => {
    const entry = entries.find((e) => e.entryId === id);
    if (entry) {
      setEntryToDelete(entry);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!entryToDelete) return;
    setDeleting(entryToDelete.entryId);
    try {
      await handleDelete(entryToDelete.entryId);
      setEntryToDelete(null);
    } catch (err) {
      console.error('Failed to delete entry:', err);
    } finally {
      setDeleting(null);
    }
  };
  const onPostWithConfirm = async (id: number) => {
    if (window.confirm(isRTL ? 'هل أنت متأكد من ترحيل هذا القيد؟ لا يمكن تعديله بعد الترحيل.' : 'Are you sure you want to post this entry? It cannot be edited after posting.')) {
      await handlePost(id);
    }
  };
  const onReverseWithConfirm = async (id: number) => {
    if (window.confirm(isRTL ? 'هل أنت متأكد من عكس هذا القيد؟ سيتم إنشاء قيد عكسي جديد.' : 'Are you sure you want to reverse this entry? A new reversing entry will be created.')) {
      await handleReverse(id);
    }
  };
  const onFormClose = () => {
    setShowForm(false);
    setSelectedEntryId(null);
  };
  const onFormSave = () => {
    setShowForm(false);
    refetch();
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <JournalEntriesHeader language={language} onNewEntry={onNewEntry} onClose={onClose} />
        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          {errorContent && <div className="mb-4">{errorContent}</div>}
          <JournalEntriesTable
            language={language}
            entries={entries}
            loading={loading}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterType={filterType}
            onFilterTypeChange={setFilterType}
            userMap={userMap}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDeleteWithConfirm}
            onPost={onPostWithConfirm}
            onReverse={onReverseWithConfirm}
          />
        </div>
      </div>
      {showForm && (
        <JournalEntryForm
          entryId={selectedEntryId}
          isViewMode={isViewMode}
          onClose={onFormClose}
          onSave={onFormSave}
          language={language}
          isDarkMode={isDarkMode}
        />
      )}

      {entryToDelete && (
        <ConfirmDialog
          isOpen={!!entryToDelete}
          onClose={() => setEntryToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف القيد رقم "${entryToDelete.entryId}"؟`
              : `Are you sure you want to delete entry "${entryToDelete.entryId}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === entryToDelete.entryId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
        />
      )}
    </div>
  );
}
