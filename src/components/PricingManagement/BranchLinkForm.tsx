import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { BranchPriceList, PriceList, CreateBranchLinkData } from '../../types/pricing';

export interface BranchOption {
  id: number;
  branchId: number;
  branchName: string;
}
import { useScrollLock } from '../../hooks/useScrollLock';
import { FormModal, FormField } from '../ui';
import { form, button, errorAlert } from '../ui/theme';

interface BranchLinkFormProps {
  isOpen: boolean;
  editingLink: BranchPriceList | null;
  branches: BranchOption[];
  priceLists: PriceList[];
  language: 'ar' | 'en';
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: CreateBranchLinkData) => void;
}

export function BranchLinkForm({
  isOpen,
  editingLink,
  branches,
  priceLists,
  language,
  saving,
  error,
  onClose,
  onSubmit,
}: BranchLinkFormProps) {
  const isRTL = language === 'ar';
  const [formData, setFormData] = useState<CreateBranchLinkData>({
    branchId: 0,
    priceListId: 0,
    isDefault: false,
    priority: 1,
  });

  useScrollLock(isOpen);

  useEffect(() => {
    if (editingLink) {
      // التأكد من أن جميع القيم صحيحة عند التعديل
      setFormData({
        branchId: Number(editingLink.branchId) || 0,
        priceListId: Number(editingLink.priceListId) || 0,
        isDefault: Boolean(editingLink.isDefault),
        priority: Number(editingLink.priority) || 1,
      });
    } else {
      const firstBranchId = branches[0] ? Number(branches[0].branchId) || 0 : 0;
      const firstListId = priceLists[0] ? Number(priceLists[0].id) || 0 : 0;
      setFormData({
        branchId: firstBranchId,
        priceListId: firstListId,
        isDefault: false,
        priority: 1,
      });
    }
  }, [editingLink, branches, priceLists, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // التحقق من صحة البيانات قبل الإرسال
    const branchId = Number(formData.branchId);
    const priceListId = Number(formData.priceListId);
    const priority = Number(formData.priority) || 1;

    if (!branchId || branchId === 0) {
      return; // سيتم عرض رسالة الخطأ من الحقل المطلوب
    }
    if (!priceListId || priceListId === 0) {
      return; // سيتم عرض رسالة الخطأ من الحقل المطلوب
    }
    if (!priority || priority < 1) {
      return; // سيتم عرض رسالة الخطأ من الحقل المطلوب
    }

    // إرسال البيانات مع التأكد من أن جميع القيم صحيحة
    onSubmit({
      branchId,
      priceListId,
      isDefault: Boolean(formData.isDefault),
      priority,
    });
  };

  if (!isOpen) return null;

  const title = editingLink
    ? (isRTL ? 'تعديل ربط الفرع' : 'Edit Branch Link')
    : (isRTL ? 'إضافة ربط فرع جديد' : 'Add New Branch Link');

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      dir={isRTL ? 'rtl' : 'ltr'}
      section="inventory"
      overlayClassName="z-[60]"
    >
      <form onSubmit={handleSubmit} className={`p-6 flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}>
        <div className="space-y-4">
          <FormField label={isRTL ? 'الفرع' : 'Branch'} required isRTL={isRTL}>
            <select
              required
              value={formData.branchId}
              onChange={(e) => setFormData({ ...formData, branchId: Number(e.target.value) })}
              className={form.input}
              disabled={branches.length === 0}
            >
              <option value={0}>
                {branches.length === 0 
                  ? (isRTL ? '-- جاري جلب الفروع... --' : '-- Loading branches... --')
                  : (isRTL ? '-- اختر الفرع --' : '-- Select branch --')
                }
              </option>
              {branches.map((b) => (
                <option key={b.id} value={b.branchId}>
                  {b.branchName}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label={isRTL ? 'القائمة السعرية' : 'Price List'} required isRTL={isRTL}>
            <select
              required
              value={formData.priceListId}
              onChange={(e) => setFormData({ ...formData, priceListId: Number(e.target.value) })}
              className={form.input}
            >
              <option value={0}>{isRTL ? '-- اختر القائمة --' : '-- Select list --'}</option>
              {priceLists.map((list) => (
                <option key={list.id} value={list.id}>
                  {isRTL ? list.nameAr : list.nameEn}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label={isRTL ? 'قائمة افتراضية' : 'Default List'} isRTL={isRTL}>
            <label className={`flex items-center gap-2 cursor-pointer w-fit ${isRTL ? 'flex-row-reverse' : ''}`}>
              <input
                type="checkbox"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500 bg-white dark:bg-slate-800"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isRTL ? 'قائمة افتراضية' : 'Default list'}
              </span>
            </label>
          </FormField>

          <FormField label={isRTL ? 'الأولوية' : 'Priority'} required isRTL={isRTL}>
            <input
              type="number"
              min={1}
              step={1}
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: Math.max(1, parseInt(e.target.value, 10) || 1) })}
              className={form.input}
            />
          </FormField>

          {error && <div className={errorAlert}>{error}</div>}

          <div
            className={`flex gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <button type="submit" disabled={saving} className={`flex-1 ${button.primary}`}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isRTL ? 'حفظ' : 'Save'}</span>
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
