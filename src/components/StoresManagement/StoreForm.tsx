import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Store, CreateStoreData } from '../../types/stores';
import type { Branch } from '../../lib/api';
import type { ApiUser } from '../../lib/api';
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface StoreFormProps {
  isOpen: boolean;
  editingStore: Store | null;
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  branches: Branch[];
  users: ApiUser[];
  onClose: () => void;
  onSubmit: (data: CreateStoreData) => void;
}

export function StoreForm({
  isOpen,
  editingStore,
  language,
  saving,
  error,
  branches,
  users,
  onClose,
  onSubmit,
}: StoreFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateStoreData>({
    storeName: '',
    status: true,
    locationStore: '',
    branchId: 0,
    userId: 0,
    orderNumber: '',
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingStore) {
      setFormData({
        storeName: editingStore.storeName,
        status: editingStore.status,
        locationStore: editingStore.locationStore,
        branchId: editingStore.branchId,
        userId: editingStore.userId,
        orderNumber: editingStore.orderNumber ?? '',
      });
    } else {
      setFormData({
        storeName: '',
        status: true,
        locationStore: '',
        branchId: 0,
        userId: 0,
        orderNumber: '',
      });
    }
  }, [editingStore, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const title =
    (editingStore ? (isRTL ? 'تعديل' : 'Edit') : (isRTL ? 'إضافة جديد' : 'Add New')) +
    ' - ' +
    (isRTL ? 'إدارة المخازن' : 'Stores Management');

  return (
    <FormModal isOpen={isOpen} onClose={onClose} title={title} size="md" dir={isRTL ? 'rtl' : 'ltr'} section="settings">
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : ''}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'اسم المخزن' : 'Store Name'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.storeName}
              onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
              placeholder={isRTL ? 'مثال: مخزن الفساتين' : 'Example: Dresses Warehouse'}
              className={form.input}
            />
          </FormField>
          <FormField label={isRTL ? 'الموقع' : 'Location'} required isRTL={isRTL}>
            <input
              type="text"
              required
              value={formData.locationStore}
              onChange={(e) => setFormData({ ...formData, locationStore: e.target.value })}
              placeholder={isRTL ? 'مثال: الرياض' : 'Example: Riyadh'}
              className={form.input}
            />
          </FormField>
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'الفرع' : 'Branch'} required isRTL={isRTL}>
              {branches.length === 0 ? (
                <div className="px-4 py-2 border border-amber-300 dark:border-amber-700 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm">
                  {isRTL ? 'لا توجد فروع متاحة. يرجى إضافة فروع أولاً من إدارة الفروع.' : 'No branches available. Please add branches first from Branch Management.'}
                </div>
              ) : (
                <select
                  required
                  value={formData.branchId}
                  onChange={(e) => setFormData({ ...formData, branchId: Number(e.target.value) })}
                  className={form.select}
                >
                  <option value={0}>{isRTL ? 'اختر الفرع' : 'Select Branch'}</option>
                  {branches.map((branch) => (
                    <option key={branch.branchId ?? (branch as { id?: number }).id} value={branch.branchId ?? (branch as { id?: number }).id}>
                      {branch.branchName}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField label={isRTL ? 'المستخدم' : 'User'} required isRTL={isRTL}>
              {users.length === 0 ? (
                <div className="px-4 py-2 border border-amber-300 dark:border-amber-700 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm">
                  {isRTL ? 'لا يوجد مستخدمون متاحون. يرجى إضافة مستخدمين أولاً من إدارة المستخدمين.' : 'No users available. Please add users first from Users Management.'}
                </div>
              ) : (
                <select
                  required
                  value={formData.userId}
                  onChange={(e) => setFormData({ ...formData, userId: Number(e.target.value) })}
                  className={form.select}
                >
                  <option value={0}>{isRTL ? 'اختر المستخدم' : 'Select User'}</option>
                  {users.map((user) => (
                    <option key={user.userId} value={user.userId}>
                      {user.userName}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          </div>
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'md:grid-flow-dense' : ''}`}>
            <FormField label={isRTL ? 'رقم الطلب' : 'Order Number'} isRTL={isRTL}>
              <input
                type="text"
                value={formData.orderNumber}
                onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                placeholder={isRTL ? 'مثال: 1, 16' : 'Example: 1, 16'}
                className={form.input}
              />
            </FormField>
            <FormField label={isRTL ? 'الحالة' : 'Status'} isRTL={isRTL}>
              <select
                value={formData.status ? '1' : '0'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value === '1' })}
                className={form.select}
              >
                <option value="1">{isRTL ? 'نشط' : 'Active'}</option>
                <option value="0">{isRTL ? 'موقوف' : 'Inactive'}</option>
              </select>
            </FormField>
          </div>
          {error && <div className={errorAlert}>{error}</div>}
          <div className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingStore ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}</span>
            </button>
            <button type="button" onClick={onClose} disabled={saving} className={`flex-1 ${button.secondary}`}>
              {isRTL ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </div>
      </form>
    </FormModal>
  );
}
