import React, { useState, useCallback, useMemo } from 'react';
import type { Shelf, CreateShelfData } from '../../types/shelves';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { ShelfHeader } from './ShelfHeader';
import { ShelvesTable } from './ShelvesTable';
import { ShelfForm } from './ShelfForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface StorageShelvesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

/** معرّف مؤقت للسجلات الثابتة (سيُستبدل بالـ API لاحقاً) */
let nextId = 1;

export function StorageShelvesManagement({
  language,
  isDarkMode,
  onClose,
}: StorageShelvesManagementProps) {
  const isRTL = language === 'ar';
  const [shelves, setShelves] = useState<Shelf[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingShelf, setEditingShelf] = useState<Shelf | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [shelfToDelete, setShelfToDelete] = useState<Shelf | null>(null);

  const filteredShelves = useMemo(() => {
    if (!searchTerm.trim()) return shelves;
    const term = searchTerm.toLowerCase();
    return shelves.filter(
      (s) =>
        String(s.shelfName).toLowerCase().includes(term) ||
        String(s.shelfNumber).includes(term) ||
        String(s.displayOrder).includes(term)
    );
  }, [shelves, searchTerm]);

  const openCreateForm = useCallback(() => {
    setEditingShelf(null);
    setError(null);
    setIsFormOpen(true);
  }, []);

  const openEditForm = useCallback((shelf: Shelf) => {
    setEditingShelf(shelf);
    setError(null);
    setIsFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setIsFormOpen(false);
    setEditingShelf(null);
    setError(null);
  }, []);

  const handleSubmit = useCallback(
    async (data: CreateShelfData) => {
      setSaving(true);
      setError(null);
      try {
        if (editingShelf) {
          setShelves((prev) =>
            prev.map((s) =>
              s.id === editingShelf.id
                ? {
                    ...s,
                    shelfNumber: data.shelfNumber,
                    shelfName: data.shelfName,
                    status: data.status,
                    displayOrder: data.displayOrder,
                  }
                : s
            )
          );
        } else {
          setShelves((prev) => [
            ...prev,
            {
              id: nextId++,
              shelfNumber: data.shelfNumber,
              shelfName: data.shelfName,
              status: data.status,
              displayOrder: data.displayOrder,
            },
          ]);
        }
        closeForm();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ');
      } finally {
        setSaving(false);
      }
    },
    [editingShelf, closeForm]
  );

  const handleDelete = useCallback(async (id: number) => {
    setDeleting(id);
    try {
      setShelves((prev) => prev.filter((s) => s.id !== id));
      setShelfToDelete(null);
    } finally {
      setDeleting(null);
    }
  }, []);

  const onDeleteConfirm = useCallback(async () => {
    if (!shelfToDelete) return;
    await handleDelete(shelfToDelete.id);
    setShelfToDelete(null);
  }, [shelfToDelete, handleDelete]);

  return (
    <>
      <ManagementLayout
        header={<ShelfHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={
          isRTL ? 'بحث باسم الرف، رقم الرف...' : 'Search by shelf name, number...'
        }
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={
          <>
            {isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {filteredShelves.length}
          </>
        }
      >
        <ShelvesTable
          shelves={filteredShelves}
          language={language}
          loading={loading}
          deleting={deleting}
          onEdit={openEditForm}
          onDelete={setShelfToDelete}
        />
      </ManagementLayout>

      <ShelfForm
        isOpen={isFormOpen}
        editingShelf={editingShelf}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      {shelfToDelete && (
        <ConfirmDialog
          isOpen={!!shelfToDelete}
          onClose={() => setShelfToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف الرف "${shelfToDelete.shelfName}"؟`
              : `Are you sure you want to delete the shelf "${shelfToDelete.shelfName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === shelfToDelete.id}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="inventory"
        />
      )}
    </>
  );
}
