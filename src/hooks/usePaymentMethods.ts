import { useState, useCallback, useMemo } from 'react';
import { PaymentType, Account, CreatePaymentTypeData } from '../types/paymentMethods';
import { PaymentMethodsService } from '../services/paymentMethodsService';
import { useApiQuery } from './useApiQuery';
import { useFormModal } from './useFormModal';
import { useSearch } from './useSearch';

interface UsePaymentMethodsOptions {
  language: 'ar' | 'en';
}

interface UsePaymentMethodsResult {
  // Data
  paymentTypes: PaymentType[];
  accounts: Account[];
  filteredPaymentTypes: PaymentType[];
  
  // Loading & Error States
  loading: boolean;
  loadingAccounts: boolean;
  saving: boolean;
  deleting: number | null;
  error: string | null;
  
  // Form Modal State
  isFormOpen: boolean;
  editingPaymentType: PaymentType | null;
  
  // Search
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  
  // Actions
  openCreateForm: () => void;
  openEditForm: (paymentType: PaymentType) => void;
  closeForm: () => void;
  handleSubmit: (data: CreatePaymentTypeData) => Promise<void>;
  handleDelete: (id: number) => Promise<void>;
  refetch: () => Promise<void>;
  
  // Helpers
  getAccountName: (accountId?: number) => string;
}

/**
 * Custom Hook خاص بطرق الدفع
 * يجمع كل منطق العمل (CRUD operations) في مكان واحد
 */
export function usePaymentMethods({ language }: UsePaymentMethodsOptions): UsePaymentMethodsResult {
  const service = useMemo(() => new PaymentMethodsService({ language }), [language]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const formModal = useFormModal<PaymentType>();
  
  // جلب البيانات
  const {
    data: dataResult,
    loading,
    error: loadError,
    refetch,
  } = useApiQuery<{ paymentTypes: PaymentType[]; accounts: Account[] }>({
    queryFn: () => service.loadData(),
    onError: (err) => {
      setError(err.message);
    },
  });

  const paymentTypes = dataResult?.paymentTypes || [];
  const accounts = dataResult?.accounts || [];
  const loadingAccounts = loading; // يمكن تحسينه لاحقاً

  // البحث والفلترة
  const search = useSearch<PaymentType>({
    data: paymentTypes,
    searchFields: ['paymentTypeName', 'paymentTypeId'],
  });

  // Handlers
  const handleSubmit = useCallback(
    async (formData: CreatePaymentTypeData) => {
      // التحقق من صحة البيانات
      const validation = service.validateFormData(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }

      setSaving(true);
      setError(null);

      try {
        if (formModal.editingItem) {
          await service.updatePaymentType(formModal.editingItem.paymentTypeId, formData);
        } else {
          await service.createPaymentType(formData);
        }

        // إعادة جلب البيانات
        await refetch();
        formModal.close();
      } catch (err: any) {
        setError(err.message);
      } finally {
        setSaving(false);
      }
    },
    [service, formModal, refetch]
  );

  const handleDelete = useCallback(
    async (id: number) => {
      setDeleting(id);
      try {
        await service.deletePaymentType(id);
        // إعادة جلب البيانات
        await refetch();
      } catch (err: any) {
        // الخطأ يتم التعامل معه في Service
        console.error('Error deleting payment type:', err);
      } finally {
        setDeleting(null);
      }
    },
    [service, refetch]
  );

  const getAccountName = useCallback(
    (accountId?: number): string => {
      return service.getAccountName(accountId, accounts);
    },
    [service, accounts]
  );

  return {
    // Data
    paymentTypes,
    accounts,
    filteredPaymentTypes: search.filteredData,
    
    // Loading & Error States
    loading,
    loadingAccounts,
    saving,
    deleting,
    error: error || loadError,
    
    // Form Modal State
    isFormOpen: formModal.isOpen,
    editingPaymentType: formModal.editingItem,
    
    // Search
    searchTerm: search.searchTerm,
    setSearchTerm: search.setSearchTerm,
    
    // Actions
    openCreateForm: formModal.openCreate,
    openEditForm: formModal.openEdit,
    closeForm: formModal.close,
    handleSubmit,
    handleDelete,
    refetch,
    
    // Helpers
    getAccountName,
  };
}
