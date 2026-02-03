/**
 * Hook عام لإدارة وحدات CRUD (قائمة + نموذج + بحث + حذف).
 * يقلل التكرار بين useBranches, useUnits, useBanks, إلخ.
 * الفرق بين الوحدات يكون فقط في: الـ Service، نوع الكيان، حقول البحث، واستخراج الـ ID.
 */

import { useState, useCallback, useMemo } from 'react';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

export interface CrudService<T, CreateData = Partial<T>> {
  loadAll(): Promise<T[]>;
  create(data: CreateData): Promise<T>;
  update(id: number, data: CreateData): Promise<T>;
  delete(id: number): Promise<void>;
  validateForm(data: CreateData): { isValid: boolean; error?: string };
}

export interface UseCrudManagementConfig<T, CreateData = Partial<T>> {
  /** دالة تُرجع الـ service (تُستدعى عند تغيير language) */
  getService: (language: 'ar' | 'en') => CrudService<T, CreateData>;
  /** استخراج معرف العنصر من الكيان (مثل item => item.unitId أو item.branchId) */
  getId: (item: T) => number;
  language: 'ar' | 'en';
  /** حقول البحث (مثل ['branchName', 'location'] أو ['unitName', 'unitId']) */
  searchFields: (keyof T)[];
  /** رسالة خطأ الحذف (اختياري) */
  deleteErrorAr?: string;
  deleteErrorEn?: string;
}

export interface UseCrudManagementResult<T, CreateData> {
  items: T[];
  loading: boolean;
  saving: boolean;
  deleting: number | null;
  error: string | null;
  isFormOpen: boolean;
  editingItem: T | null;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  openCreateForm: () => void;
  openEditForm: (item: T) => void;
  closeForm: () => void;
  handleSubmit: (formData: CreateData) => Promise<void>;
  handleDelete: (id: number) => Promise<void>;
  refetch: () => Promise<void>;
}

export function useCrudManagement<T, CreateData = Partial<T>>(
  config: UseCrudManagementConfig<T, CreateData>
): UseCrudManagementResult<T, CreateData> {
  const {
    getService,
    getId,
    language,
    searchFields,
    deleteErrorAr = 'فشل في الحذف',
    deleteErrorEn = 'Failed to delete',
  } = config;

  const service = useMemo(() => getService(language), [getService, language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formModal = useFormModal<T>();

  const { data, loading, refetch } = useApiQuery<T[]>({
    queryFn: () => service.loadAll(),
    onError: (err) => setError(err.message),
  });

  const list = data ?? [];
  const search = useSearch<T>({
    data: list,
    searchFields,
  });

  const handleSubmit = useCallback(
    async (formData: CreateData) => {
      const validation = service.validateForm(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        const item = formModal.editingItem;
        const id = item != null ? getId(item) : null;
        if (id != null) {
          await service.update(id, formData);
        } else {
          await service.create(formData);
        }
        await refetch();
        formModal.close();
      } catch (err: any) {
        setError(err.message);
      } finally {
        setSaving(false);
      }
    },
    [service, formModal, refetch, getId]
  );

  const handleDelete = useCallback(
    async (id: number) => {
      setDeleting(id);
      try {
        await service.delete(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? deleteErrorAr : deleteErrorEn));
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch, language, deleteErrorAr, deleteErrorEn]
  );

  return {
    items: search.filteredData,
    loading,
    saving,
    deleting,
    error,
    isFormOpen: formModal.isOpen,
    editingItem: formModal.editingItem,
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    openCreateForm: formModal.openCreate,
    openEditForm: formModal.openEdit,
    closeForm: formModal.close,
    handleSubmit,
    handleDelete,
    refetch,
  };
}
