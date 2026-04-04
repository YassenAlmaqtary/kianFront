import React, { useState } from 'react';
import type { InventoryProduct } from '../../types/products';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2 } from 'lucide-react';
import { useProducts } from '../../hooks/useProducts';
import { ProductsHeader } from './ProductsHeader';
import { ProductsTable } from './ProductsTable';
import { ProductForm } from './ProductForm';
import { useAuth } from '../../contexts/AuthContext';
import { ManagementLayout, managementErrorContent } from '../ui';

interface ProductsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function ProductsManagement({
  language,
  isDarkMode,
  onClose,
}: ProductsManagementProps) {
  const isRTL = language === 'ar';
  const { user } = useAuth();
  const [productToDelete, setProductToDelete] =
    useState<InventoryProduct | null>(null);

  const {
    products,
    allProducts,
    units,
    groups,
    brands,
    loading,
    saving,
    deleting,
    loadingEditId,
    error,
    isFormOpen,
    editingProduct,
    searchTerm,
    setSearchTerm,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSubmit,
    handleDelete,
  } = useProducts({ language });

  const onDeleteClick = (product: InventoryProduct) =>
    setProductToDelete(product);
  const onDeleteConfirm = async () => {
    if (!productToDelete) return;
    await handleDelete(productToDelete.productId);
    setProductToDelete(null);
  };

  const createdUserId = user?.id ? Number(user.id) : 0;

  return (
    <>
      <ManagementLayout
        header={
          <ProductsHeader
            language={language}
            onAddClick={openCreateForm}
            onClose={onClose}
          />
        }
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={
          isRTL
            ? 'بحث باسم المنتج، الباركود...'
            : 'Search by product name, barcode...'
        }
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={
          <>
            <span>
              {isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {products.length}
            </span>
            <span>{isRTL ? 'آخر تحديث: الآن' : 'Last updated: Now'}</span>
          </>
        }
      >
        <ProductsTable
          products={products}
          units={units}
          groups={groups}
          language={language}
          loading={loading}
          deleting={deleting}
          loadingEditId={loadingEditId}
          onEdit={openEditForm}
          onDelete={onDeleteClick}
        />
      </ManagementLayout>

      <ProductForm
        isOpen={isFormOpen}
        editingProduct={editingProduct}
        language={language}
        saving={saving}
        error={error}
        units={units}
        groups={groups}
        brands={brands}
        productsForAlternativeLookup={allProducts}
        loadingLookups={loading}
        createdUserId={createdUserId}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      {productToDelete && (
        <ConfirmDialog
          isOpen={!!productToDelete}
          onClose={() => setProductToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف المنتج "${productToDelete.productName}"؟`
              : `Are you sure you want to delete the product "${productToDelete.productName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === productToDelete.productId}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="inventory"
        />
      )}
    </>
  );
}
