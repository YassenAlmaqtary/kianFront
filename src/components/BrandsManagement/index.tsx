import React, { useState } from 'react';
import type { Brand } from '../../types/brands';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useBrands } from '../../hooks/useBrands';
import { BrandHeader } from './BrandHeader';
import { BrandsTable } from './BrandsTable';
import { BrandForm } from './BrandForm';
import { ManagementLayout, managementErrorContent } from '../ui';

interface BrandsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function BrandsManagement({ language, isDarkMode, onClose }: BrandsManagementProps) {
  const isRTL = language === 'ar';
  const { user } = useAuth();
  const [brandToDelete, setBrandToDelete] = useState<Brand | null>(null);

  const {
    brands,
    companies,
    loading,
    saving,
    deleting,
    error,
    isFormOpen,
    editingBrand,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
    getCompanyName,
  } = useBrands({ language, userId: user?.id ? Number(user.id) : 0 });

  const onDeleteClick = (brand: Brand) => setBrandToDelete(brand);
  const onDeleteConfirm = async () => {
    if (!brandToDelete) return;
    await handleDelete(brandToDelete.brandId);
    setBrandToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<BrandHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم البراند...' : 'Search by brand name...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {brands.length}</>}
      >
        <BrandsTable
          brands={brands}
          language={language}
          loading={loading}
          deleting={deleting}
          getCompanyName={getCompanyName}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>
      <BrandForm
        isOpen={isFormOpen}
        editingBrand={editingBrand}
        companies={companies}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      {brandToDelete && (
        <ConfirmDialog
          isOpen={!!brandToDelete}
          onClose={() => setBrandToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف البراند "${brandToDelete.brandArName}" (${brandToDelete.brandEnName})؟`
              : `Are you sure you want to delete the brand "${brandToDelete.brandArName}" (${brandToDelete.brandEnName})?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === brandToDelete.brandId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="settings"
        />
      )}
    </>
  );
}
