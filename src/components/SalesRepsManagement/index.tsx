import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { ManagementLayout } from '../ui';
import { SalesRepHeader } from './SalesRepHeader';
import { SalesRepForm, type SalesRepFormValues } from './SalesRepForm';
import { SalesRepsTable, type SalesRepRow } from './SalesRepsTable';

interface SalesRepsManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

const seedRows: SalesRepRow[] = [
  { id: 1, nameAr: 'عمر عبدالعزيز', nameEn: 'Omar abdulaziz', mobile: '774260842', commissionPercent: 5, isActive: true },
];

function emptyValues(): SalesRepFormValues {
  return { nameAr: '', nameEn: '', mobile: '', commissionPercent: 0, isActive: true };
}

export function SalesRepsManagement({ language, isDarkMode: _isDarkMode, onClose }: SalesRepsManagementProps) {
  const isRTL = language === 'ar';
  const [rows, setRows] = useState<SalesRepRow[]>(seedRows);
  const [searchTerm, setSearchTerm] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<SalesRepRow | null>(null);
  const [formValues, setFormValues] = useState<SalesRepFormValues>(() => emptyValues());

  const [toDelete, setToDelete] = useState<SalesRepRow | null>(null);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const hay = `${r.nameAr} ${r.nameEn} ${r.mobile} ${r.commissionPercent}`.toLowerCase();
      return hay.includes(q);
    });
  }, [rows, searchTerm]);

  const openNew = () => {
    setEditingRow(null);
    setFormValues(emptyValues());
    setIsFormOpen(true);
  };

  const openEdit = (r: SalesRepRow) => {
    setEditingRow(r);
    setFormValues({
      nameAr: r.nameAr,
      nameEn: r.nameEn,
      mobile: r.mobile,
      commissionPercent: r.commissionPercent,
      isActive: r.isActive,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingRow(null);
  };

  const submit = () => {
    const nameAr = formValues.nameAr.trim();
    const nameEn = formValues.nameEn.trim();
    if (!nameAr && !nameEn) return;

    setRows((prev) => {
      if (editingRow) {
        return prev.map((x) =>
          x.id === editingRow.id
            ? {
                ...x,
                nameAr,
                nameEn,
                mobile: formValues.mobile.trim(),
                commissionPercent: Number(formValues.commissionPercent) || 0,
                isActive: Boolean(formValues.isActive),
              }
            : x,
        );
      }
      const nextId = prev.length ? Math.max(...prev.map((x) => x.id)) + 1 : 1;
      const created: SalesRepRow = {
        id: nextId,
        nameAr,
        nameEn,
        mobile: formValues.mobile.trim(),
        commissionPercent: Number(formValues.commissionPercent) || 0,
        isActive: Boolean(formValues.isActive),
      };
      return [created, ...prev];
    });

    closeForm();
  };

  const requestDelete = (r: SalesRepRow) => setToDelete(r);
  const confirmDelete = () => {
    if (!toDelete) return;
    setRows((prev) => prev.filter((x) => x.id !== toDelete.id));
    if (editingRow?.id === toDelete.id) closeForm();
    setToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<SalesRepHeader language={language} onAddClick={openNew} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث بالاسم أو رقم الجوال...' : 'Search by name or mobile...'}
        isRTL={isRTL}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {filteredRows.length}</>}
      >
        <SalesRepsTable rows={filteredRows} language={language} onEdit={openEdit} onDelete={requestDelete} />
      </ManagementLayout>

      <SalesRepForm
        isOpen={isFormOpen}
        language={language}
        editingRow={editingRow}
        values={formValues}
        onChange={setFormValues}
        onClose={closeForm}
        onSubmit={submit}
      />

      {toDelete && (
        <ConfirmDialog
          isOpen={!!toDelete}
          onClose={() => setToDelete(null)}
          onConfirm={confirmDelete}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف المندوب "${toDelete.nameAr || toDelete.nameEn}"؟`
              : `Are you sure you want to delete "${toDelete.nameEn || toDelete.nameAr}"?`
          }
          confirmText={isRTL ? 'حذف' : 'Delete'}
          cancelText={isRTL ? 'إلغاء' : 'Cancel'}
          confirmButtonColor="red"
          isLoading={false}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="sales"
        />
      )}
    </>
  );
}

