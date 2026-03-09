import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { form, button } from './ui/theme';
import type { LoginUserBranchRole } from '../lib/api';

interface RoleSelectionModalProps {
  isOpen: boolean;
  language: 'ar' | 'en';
  isDarkMode: boolean;
  branches: LoginUserBranchRole[];
  onConfirm: (selected: LoginUserBranchRole) => void;
  onCancel: () => void;
}

export function RoleSelectionModal({
  isOpen,
  language,
  isDarkMode,
  branches,
  onConfirm,
  onCancel,
}: RoleSelectionModalProps) {
  const isRTL = language === 'ar';
  const [selected, setSelected] = useState<LoginUserBranchRole | null>(
    () => branches.find((b) => b.isDefault) ?? branches[0] ?? null
  );

  useEffect(() => {
    if (isOpen && branches.length) {
      setSelected(branches.find((b) => b.isDefault) ?? branches[0] ?? null);
    }
  }, [isOpen, branches]);

  const handleConfirm = () => {
    if (selected) onConfirm(selected);
  };

  if (!isOpen) return null;

  const labelSelect = isRTL ? 'يرجى إختيار الدور' : 'Please select the role';
  const title = isRTL ? 'اختيار الدور' : 'Role Selection';
  const confirmText = isRTL ? 'تأكيد الدخول' : 'Confirm Login';
  const cancelText = isRTL ? 'إلغاء' : 'Cancel';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      maxWidth="max-w-lg"
      dir={isRTL ? 'rtl' : 'ltr'}
      closeOnOverlayClick={false}
      overlayClassName="z-[100]"
    >
      <div
        className={`p-6 ${isDarkMode ? 'bg-slate-900' : 'bg-white'} rounded-2xl ${isRTL ? 'text-right' : 'text-left'}`}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <h3
          className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}
        >
          {title}
        </h3>
        <p className={`text-sm mb-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
          {labelSelect}
        </p>
        <select
          value={selected?.userBranchId ?? ''}
          onChange={(e) => {
            const id = Number(e.target.value);
            const branch = branches.find((b) => b.userBranchId === id) ?? null;
            setSelected(branch);
          }}
          className={form.select}
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          {branches.map((b) => (
            <option key={b.userBranchId} value={b.userBranchId}>
              {b.roleName} - {b.branchName}
            </option>
          ))}
        </select>
        <div
          className={`flex gap-3 mt-6 ${isRTL ? 'flex-row-reverse' : ''}`}
        >
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selected}
            className={`flex-1 ${button.primary}`}
          >
            {confirmText}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={`flex-1 ${button.secondary}`}
          >
            {cancelText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
