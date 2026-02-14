import { useState, useCallback, useMemo } from 'react';
import type { CostCenter, CreateCostCenterData, CostCenterWithChildren } from '../types/costCenters';
import type { Branch } from '../types/branches';
import { CostCentersService } from '../services/costCentersService';
import { useApiQuery } from './useApiQuery';

interface UseCostCentersOptions {
  language: 'ar' | 'en';
}

const defaultFormData: CreateCostCenterData = {
  costCenterCode: '',
  costCenterName: '',
  branchId: 0,
  isActive: true,
  notes: '',
  parentId: null,
};

function buildTree(items: CostCenter[], parentId: number | null = null): CostCenterWithChildren[] {
  return items
    .filter(
      (item) =>
        (item.parentId == null && parentId == null) || item.parentId === parentId
    )
    .map((item) => ({
      ...item,
      children: buildTree(items, item.costCenterId),
    }))
    .sort((a, b) => a.costCenterCode.localeCompare(b.costCenterCode));
}

function flattenTree(
  items: CostCenterWithChildren[],
  level = 0
): Array<{ item: CostCenterWithChildren; level: number; index: number }> {
  const result: Array<{ item: CostCenterWithChildren; level: number; index: number }> = [];
  let index = 0;
  const traverse = (nodes: CostCenterWithChildren[], currentLevel: number) => {
    nodes.forEach((node) => {
      result.push({ item: node, level: currentLevel, index: index++ });
      if (node.children?.length) traverse(node.children, currentLevel + 1);
    });
  };
  traverse(items, level);
  return result;
}

function getLevelText(level: number, isRTL: boolean): string {
  if (!isRTL) {
    const levelNames = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
    if (level >= 1 && level <= 10) return `Level ${levelNames[level]}`;
    const lastDigit = level % 10;
    const lastTwo = level % 100;
    let suffix = 'th';
    if (lastTwo < 10 || lastTwo > 20) {
      if (lastDigit === 1) suffix = 'st';
      else if (lastDigit === 2) suffix = 'nd';
      else if (lastDigit === 3) suffix = 'rd';
    }
    return `Level ${level}${suffix}`;
  }
  const levelNames = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  if (level >= 1 && level <= 10) return `المستوى ${levelNames[level]}`;
  return `المستوى ${level}`;
}

export function useCostCenters({ language }: UseCostCentersOptions) {
  const isRTL = language === 'ar';
  const service = useMemo(() => new CostCentersService({ language }), [language]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCostCenter, setSelectedCostCenter] = useState<CostCenter | null>(null);
  const [formData, setFormData] = useState<CreateCostCenterData>(defaultFormData);
  const [costCenterToDelete, setCostCenterToDelete] = useState<CostCenter | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: costCentersRaw, loading, refetch: refetchCostCenters } = useApiQuery<CostCenter[]>({
    queryFn: () => service.loadAll(),
    onError: (err) => setError(err.message),
  });
  const { data: branchesRaw, loading: loadingBranches } = useApiQuery<Branch[]>({
    queryFn: () => service.loadBranches(),
  });

  const costCenters = costCentersRaw ?? [];
  const branches = branchesRaw ?? [];

  const getBranchName = useCallback(
    (branchId: number): string => {
      const branch = branches.find((b) => b.branchId === branchId || (b as any).id === branchId);
      return branch ? branch.branchName : (isRTL ? 'غير محدد' : 'Not specified');
    },
    [branches, isRTL]
  );

  const filteredCostCenters = useMemo(() => {
    if (!searchTerm.trim()) return costCenters;
    const term = searchTerm.toLowerCase();
    return costCenters.filter(
      (cc) =>
        cc.costCenterCode.toLowerCase().includes(term) ||
        cc.costCenterName.toLowerCase().includes(term) ||
        getBranchName(cc.branchId).toLowerCase().includes(term) ||
        (cc.notes || '').toLowerCase().includes(term)
    );
  }, [costCenters, searchTerm, getBranchName]);

  const treeStructure = useMemo(
    () => buildTree(filteredCostCenters),
    [filteredCostCenters]
  );
  const flattenedItems = useMemo(() => flattenTree(treeStructure), [treeStructure]);

  const getParentName = useCallback(
    (parentId: number | null): string => {
      if (!parentId) return isRTL ? 'بدون رئيسي (مستوى أول)' : 'No Parent (Level One)';
      const parent = costCenters.find((cc) => cc.costCenterId === parentId);
      return parent ? `${parent.costCenterCode} - ${parent.costCenterName}` : (isRTL ? 'غير محدد' : 'Not specified');
    },
    [costCenters, isRTL]
  );

  const getLevelTextFor = useCallback(
    (level: number) => getLevelText(level, isRTL),
    [isRTL]
  );

  const resetForm = useCallback(() => {
    setSelectedCostCenter(null);
    setFormData(defaultFormData);
  }, []);

  const handleSelectCostCenter = useCallback((costCenter: CostCenter) => {
    setSelectedCostCenter(costCenter);
    setFormData({
      costCenterCode: costCenter.costCenterCode,
      costCenterName: costCenter.costCenterName,
      branchId: costCenter.branchId,
      isActive: costCenter.isActive,
      notes: costCenter.notes || '',
      parentId: costCenter.parentId ?? null,
    });
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const validation = service.validateForm(formData);
      if (!validation.isValid) {
        setError(validation.error || '');
        return;
      }
      setSaving(true);
      setError(null);
      try {
        const cleanData: CreateCostCenterData = {
          costCenterCode: formData.costCenterCode.trim(),
          costCenterName: formData.costCenterName.trim(),
          branchId: formData.branchId,
          isActive: formData.isActive !== undefined ? formData.isActive : true,
          notes: formData.notes?.trim() || null,
          parentId: formData.parentId || null,
        };
        if (selectedCostCenter != null && selectedCostCenter.costCenterId != null) {
          const updated = await service.update(selectedCostCenter.costCenterId, cleanData);
          await refetchCostCenters();
          setSelectedCostCenter(updated);
          setFormData({
            costCenterCode: updated.costCenterCode,
            costCenterName: updated.costCenterName,
            branchId: updated.branchId,
            isActive: updated.isActive,
            notes: updated.notes || '',
            parentId: updated.parentId ?? null,
          });
        } else {
          const created = await service.create(cleanData);
          await refetchCostCenters();
          setSelectedCostCenter(created);
          setFormData({
            costCenterCode: created.costCenterCode,
            costCenterName: created.costCenterName,
            branchId: created.branchId,
            isActive: created.isActive,
            notes: created.notes || '',
            parentId: created.parentId ?? null,
          });
        }
        setError(null);
      } catch (err: any) {
        const msg = err?.message || (isRTL ? 'فشل في حفظ بيانات مركز التكلفة' : 'Failed to save cost center');
        setError(msg);
      } finally {
        setSaving(false);
      }
    },
    [service, formData, selectedCostCenter, refetchCostCenters, isRTL]
  );

  const handleDeleteClick = useCallback((costCenter: CostCenter) => {
    setCostCenterToDelete(costCenter);
    setError(null);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!costCenterToDelete || costCenterToDelete.costCenterId == null) {
      setError(isRTL ? 'معرف مركز التكلفة غير موجود' : 'Cost center ID not found');
      setCostCenterToDelete(null);
      return;
    }
    const id = costCenterToDelete.costCenterId;
    setDeleting(id);
    setError(null);
    try {
      await service.delete(id);
      await refetchCostCenters();
      setCostCenterToDelete(null);
      if (selectedCostCenter?.costCenterId === id) resetForm();
    } catch (err: any) {
      setError(err?.message || (isRTL ? 'فشل في حذف مركز التكلفة' : 'Failed to delete cost center'));
    } finally {
      setDeleting(null);
    }
  }, [service, costCenterToDelete, selectedCostCenter, refetchCostCenters, resetForm, isRTL]);

  return {
    costCenters,
    branches,
    loading,
    loadingBranches,
    saving,
    deleting,
    error,
    setError,
    searchTerm,
    setSearchTerm,
    selectedCostCenter,
    formData,
    setFormData,
    costCenterToDelete,
    setCostCenterToDelete,
    treeStructure,
    flattenedItems,
    getBranchName,
    getParentName,
    getLevelText: getLevelTextFor,
    resetForm,
    handleSelectCostCenter,
    handleSubmit,
    handleDeleteClick,
    handleDeleteConfirm,
    refetchCostCenters,
  };
}
