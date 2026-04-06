import React, { useState } from 'react';
import type { InventoryProduct } from '../../types/products';
import { ConfirmDialog } from '../ConfirmDialog';
import { Trash2, Loader2, ShieldOff } from 'lucide-react';
import { useProducts } from '../../hooks/useProducts';
import { ProductsHeader } from './ProductsHeader';
import { ProductsTable } from './ProductsTable';
import { ProductForm } from './ProductForm';
import { useAuth } from '../../contexts/AuthContext';
import { usePermissions } from '../../contexts/PermissionsContext';
import { getModuleKey, PERMISSIONS } from '../../config/permissionKeys';
import { ManagementLayout, managementErrorContent } from '../ui';
import { overlay, modalCard, button } from '../ui/theme';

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
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const inventoryItemsModuleKey = getModuleKey('products');
  const canViewItems = hasPermission(inventoryItemsModuleKey, PERMISSIONS.VIEW);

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

  if (permissionsLoading) {
    return (
      <div className={overlay} dir={isRTL ? 'rtl' : 'ltr'}>
        <div
          className={`${modalCard} max-w-sm w-full p-10 flex flex-col items-center justify-center gap-4 text-center`}
        >
          <Loader2 className="w-10 h-10 animate-spin text-rose-600 shrink-0" aria-hidden />
          <p className="text-sm text-gray-600 dark:text-slate-400">
            {isRTL ? 'جاري التحقق من الصلاحيات…' : 'Checking permissions…'}
          </p>
        </div>
      </div>
    );
  }

  if (!canViewItems) {
    return (
      <div className={overlay} dir={isRTL ? 'rtl' : 'ltr'}>
        <div className={`${modalCard} max-w-md w-full p-8 space-y-5`}>
          <div className={`flex items-start gap-3 ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 shrink-0">
              <ShieldOff className="w-7 h-7" aria-hidden />
            </div>
            <div className="min-w-0 space-y-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {isRTL ? 'لا صلاحية للوصول' : 'Access denied'}
              </h3>
              <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                {isRTL
                  ? 'ليس لديك صلاحية عرض «أصناف المخزون» (INVENTORY_ITEMS — عرض). اطلب من المسؤول تفعيل الصلاحية للدور الحالي.'
                  : 'You do not have permission to view inventory items (INVENTORY_ITEMS — VIEW). Ask an administrator to grant this permission for your role.'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className={`w-full ${button.secondary}`}>
            {isRTL ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    );
  }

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
