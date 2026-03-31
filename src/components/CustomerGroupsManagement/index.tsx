import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { ManagementLayout } from '../ui';
import { CustomerGroupHeader } from './CustomerGroupHeader';
import { CustomerGroupsTable, type CustomerGroupRow } from './CustomerGroupsTable';
import { CustomerGroupForm, type CustomerGroupFormValues } from './CustomerGroupForm';

type AccountOption = { code: string; nameAr: string; nameEn: string };

interface CustomerGroupsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

type FormState = {
  id: number | null;
  nameAr: string;
  nameEn: string;
  isActive: boolean;
  accountCode: string;
};

const seedRows: CustomerGroupRow[] = [
  { id: 1, nameAr: 'عملاء VIP', nameEn: 'VIP customers', isActive: true, accountCode: '1010003' },
];

const mockAccounts: AccountOption[] = [
  { code: '1010003', nameAr: 'العملاء', nameEn: 'Customers' },
  { code: '1010004', nameAr: 'عملاء جملة', nameEn: 'Wholesale Customers' },
  { code: '1010005', nameAr: 'عملاء أفراد', nameEn: 'Retail Customers' },
];

function emptyForm(): FormState {
  return { id: null, nameAr: '', nameEn: '', isActive: true, accountCode: mockAccounts[0]?.code ?? '' };
}

export function CustomerGroupsManagement({ language, isDarkMode: _isDarkMode, onClose }: CustomerGroupsManagementProps) {
  const isRTL = language === 'ar';
  const [rows, setRows] = useState<CustomerGroupRow[]>(seedRows);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<CustomerGroupRow | null>(null);
  const [formState, setFormState] = useState<FormState>(() => {
    const first = seedRows[0];
    return first
      ? { id: first.id, nameAr: first.nameAr, nameEn: first.nameEn, isActive: first.isActive, accountCode: first.accountCode }
      : emptyForm();
  });

  const [toDelete, setToDelete] = useState<CustomerGroupRow | null>(null);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const hay = `${r.nameAr} ${r.nameEn} ${r.accountCode}`.toLowerCase();
      return hay.includes(q);
    });
  }, [rows, searchTerm]);

  const onNew = () => {
    setFormState(emptyForm());
    setEditingRow(null);
    setIsFormOpen(true);
  };

  const onEdit = (r: CustomerGroupRow) => {
    setFormState({ id: r.id, nameAr: r.nameAr, nameEn: r.nameEn, isActive: r.isActive, accountCode: r.accountCode });
    setEditingRow(r);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingRow(null);
  };

  const onSubmit = () => {
    const trimmedAr = formState.nameAr.trim();
    const trimmedEn = formState.nameEn.trim();
    if (!trimmedAr && !trimmedEn) return;

    setRows((prev) => {
      if (formState.id != null) {
        return prev.map((r) =>
          r.id === formState.id
            ? { ...r, nameAr: trimmedAr, nameEn: trimmedEn, isActive: formState.isActive, accountCode: formState.accountCode }
            : r,
        );
      }
      const nextId = prev.length ? Math.max(...prev.map((x) => x.id)) + 1 : 1;
      const created: CustomerGroupRow = {
        id: nextId,
        nameAr: trimmedAr,
        nameEn: trimmedEn,
        isActive: formState.isActive,
        accountCode: formState.accountCode,
      };
      setFormState((s) => ({ ...s, id: nextId }));
      return [created, ...prev];
    });
    closeForm();
  };

  const onDeleteRequest = (r: CustomerGroupRow) => {
    setToDelete(r);
  };

  const onConfirmDelete = () => {
    if (!toDelete) return;
    setRows((prev) => prev.filter((r) => r.id !== toDelete.id));
    setToDelete(null);
    if (editingRow?.id === toDelete.id) {
      closeForm();
      setFormState(emptyForm());
    }
  };

  return (
    <>
      <ManagementLayout
        header={<CustomerGroupHeader language={language} onAddClick={onNew} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث باسم المجموعة أو كود الحساب...' : 'Search by name or account code...'}
        isRTL={isRTL}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {filteredRows.length}</>}
      >
        <CustomerGroupsTable
          rows={filteredRows}
          language={language}
          onEdit={onEdit}
          onDelete={onDeleteRequest}
        />
      </ManagementLayout>

      <CustomerGroupForm
        isOpen={isFormOpen}
        language={language}
        editingRow={editingRow}
        accounts={mockAccounts}
        values={
          {
            nameAr: formState.nameAr,
            nameEn: formState.nameEn,
            isActive: formState.isActive,
            accountCode: formState.accountCode,
          } satisfies CustomerGroupFormValues
        }
        onChange={(next) => setFormState((s) => ({ ...s, ...next }))}
        onClose={closeForm}
        onSubmit={onSubmit}
      />

      {toDelete && (
        <ConfirmDialog
          isOpen={!!toDelete}
          onClose={() => setToDelete(null)}
          onConfirm={onConfirmDelete}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف المجموعة "${toDelete.nameAr || toDelete.nameEn}"؟`
              : `Are you sure you want to delete "${toDelete.nameEn || toDelete.nameAr}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={false}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section={null}
        />
      )}
    </>
  );
}

