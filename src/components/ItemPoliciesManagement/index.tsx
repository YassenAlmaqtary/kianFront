import React, { useState, useCallback, useEffect } from 'react';
import type { ItemPolicy, CreateItemPolicyData } from '../../types/itemPolicies';
import { ItemPolicyHeader } from './ItemPolicyHeader';
import { ItemPoliciesTable } from './ItemPoliciesTable';
import { ItemPolicyForm } from './ItemPolicyForm';
import { ItemPolicyRulesManagement } from '../ItemPolicyRulesManagement';
import { ManagementLayout, managementErrorContent } from '../ui';
import { ConfirmDialog } from '../ConfirmDialog';
import { toast } from '../Toast';
import { Trash2, RefreshCw, Settings } from 'lucide-react';
import { button } from '../ui/theme';
import { itemAccountingPoliciesApi, apiPolicyToItemPolicy } from '../../lib/api';

interface ItemPoliciesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

export function ItemPoliciesManagement({
  language,
  isDarkMode,
  onClose,
}: ItemPoliciesManagementProps) {
  const isRTL = language === 'ar';
  const [policies, setPolicies] = useState<ItemPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<ItemPolicy | null>(null);
  const [policyToDelete, setPolicyToDelete] = useState<ItemPolicy | null>(null);
  const [showRulesScreen, setShowRulesScreen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await itemAccountingPoliciesApi.getAll();
      setPolicies(list.map(apiPolicyToItemPolicy));
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل جلب السياسات' : 'Failed to load policies');
      setError(msg);
      toast.loadError(msg);
    } finally {
      setLoading(false);
    }
  }, [isRTL]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const filteredPolicies = searchTerm.trim()
    ? policies.filter(
        (p) =>
          p.policyCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.policyName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : policies;

  const openCreateForm = useCallback(() => {
    setEditingPolicy(null);
    setError(null);
    setIsFormOpen(true);
  }, []);

  const openEditForm = useCallback((policy: ItemPolicy) => {
    setEditingPolicy(policy);
    setError(null);
    setIsFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (!saving) {
      setIsFormOpen(false);
      setEditingPolicy(null);
      setError(null);
    }
  }, [saving]);

  const handleSubmit = useCallback(
    async (data: CreateItemPolicyData) => {
      setError(null);
      setSaving(true);
      try {
        if (editingPolicy) {
          const updated = await itemAccountingPoliciesApi.update(editingPolicy.id, {
            policyName: data.policyName,
            itemType: data.itemType,
            isActive: data.isActive,
            notes: data.notes,
          });
          setPolicies((prev) =>
            prev.map((p) => (p.id === editingPolicy.id ? apiPolicyToItemPolicy(updated) : p))
          );
          toast.updateSuccess(isRTL ? 'السياسة' : 'Policy');
        } else {
          const created = await itemAccountingPoliciesApi.create({
            policyCode: data.policyCode,
            policyName: data.policyName,
            itemType: data.itemType,
            isActive: data.isActive,
            notes: data.notes,
          });
          setPolicies((prev) => [...prev, apiPolicyToItemPolicy(created)]);
          toast.addSuccess(isRTL ? 'السياسة' : 'Policy');
        }
        setIsFormOpen(false);
        setEditingPolicy(null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : (isRTL ? 'فشل حفظ السياسة' : 'Failed to save policy');
        setError(msg);
        toast.saveError(msg);
      } finally {
        setSaving(false);
      }
    },
    [editingPolicy, isRTL]
  );

  const handleRefresh = useCallback(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const handleRulesClick = useCallback(() => {
    setShowRulesScreen(true);
  }, []);

  const handleDelete = useCallback(async (id: number) => {
    setDeleting(id);
    try {
      await itemAccountingPoliciesApi.delete(id);
      setPolicies((prev) => prev.filter((p) => p.id !== id));
      setPolicyToDelete(null);
      toast.deleteSuccess(isRTL ? 'السياسة' : 'Policy');
    } catch (err) {
      const msg = err instanceof Error ? err.message : (isRTL ? 'فشل حذف السياسة' : 'Failed to delete policy');
      toast.deleteError(msg);
    } finally {
      setDeleting(null);
    }
  }, [isRTL]);

  const onDeleteConfirm = useCallback(async () => {
    if (!policyToDelete) return;
    await handleDelete(policyToDelete.id);
    setPolicyToDelete(null);
  }, [policyToDelete, handleDelete]);

  return (
    <>
      <ManagementLayout
        header={<ItemPolicyHeader language={language} onAddClick={openCreateForm} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث بكود أو اسم السياسة...' : 'Search by code or policy name...'}
        isRTL={isRTL}
        error={managementErrorContent(error, isRTL)}
        onClose={onClose}
        footer={
          <>
            {isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {filteredPolicies.length}
          </>
        }
      >
        <div className="space-y-4">
          <div className={`flex flex-wrap items-center justify-between gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <h3 className="text-lg font-bold text-gray-800 dark:text-slate-200">
              {isRTL ? 'سياسة الأصناف' : 'Item Policies'}
            </h3>
            <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className={`${button.secondary} gap-2`}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {isRTL ? 'تحديث' : 'Refresh'}
              </button>
              <button type="button" onClick={handleRulesClick} className={`${button.secondary} gap-2`}>
                <Settings className="w-4 h-4" />
                {isRTL ? 'القواعد' : 'Rules'}
              </button>
            </div>
          </div>

          <ItemPoliciesTable
            policies={filteredPolicies}
            language={language}
            loading={loading}
            deleting={deleting}
            onEdit={openEditForm}
            onDelete={setPolicyToDelete}
          />
        </div>
      </ManagementLayout>

      <ItemPolicyForm
        isOpen={isFormOpen}
        editingPolicy={editingPolicy}
        language={language}
        saving={saving}
        error={error}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      {policyToDelete && (
        <ConfirmDialog
          isOpen={!!policyToDelete}
          onClose={() => setPolicyToDelete(null)}
          onConfirm={onDeleteConfirm}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف السياسة "${policyToDelete.policyName}"؟`
              : `Are you sure you want to delete the policy "${policyToDelete.policyName}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={deleting === policyToDelete.id}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="inventory"
        />
      )}

      {showRulesScreen && (
        <ItemPolicyRulesManagement
          language={language}
          isDarkMode={isDarkMode}
          policies={policies}
          onClose={() => setShowRulesScreen(false)}
        />
      )}
    </>
  );
}
