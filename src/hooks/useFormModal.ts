import { useState, useCallback } from 'react';

interface UseFormModalResult<T> {
  isOpen: boolean;
  editingItem: T | null;
  openCreate: () => void;
  openEdit: (item: T) => void;
  close: () => void;
  reset: () => void;
}

/**
 * Custom Hook لإدارة حالة النماذج (Forms/Modals)
 * يتعامل مع فتح/إغلاق النموذج وحالة التعديل/الإضافة
 */
export function useFormModal<T>(): UseFormModalResult<T> {
  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);

  const openCreate = useCallback(() => {
    setEditingItem(null);
    setIsOpen(true);
  }, []);

  const openEdit = useCallback((item: T) => {
    setEditingItem(item);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setEditingItem(null);
  }, []);

  const reset = useCallback(() => {
    setEditingItem(null);
  }, []);

  return {
    isOpen,
    editingItem,
    openCreate,
    openEdit,
    close,
    reset,
  };
}
