import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { ManagementLayout } from '../ui';
import { CustomerHeader } from './CustomerHeader';
import { CustomersTable, type CustomerRow } from './CustomersTable';
import { CustomerForm, type CustomerFormValues } from './CustomerForm';

interface CustomersManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

type Option = { id: number; nameAr: string; nameEn: string };

type AccountOption = { code: string; nameAr: string; nameEn: string };

const mockCategories: Option[] = [
  { id: 1, nameAr: 'عملاء VIP', nameEn: 'VIP customers' },
  { id: 2, nameAr: 'عملاء جملة', nameEn: 'Wholesale customers' },
];

const mockSalesReps: Option[] = [
  { id: 1, nameAr: 'عمر عبدالعزيز', nameEn: 'Omar abdulaziz' },
];

const mockAccounts: AccountOption[] = [
  { code: '1010003', nameAr: 'العملاء', nameEn: 'Customers' },
  { code: '1010004', nameAr: 'عملاء جملة', nameEn: 'Wholesale Customers' },
];

const seedRows: CustomerRow[] = [
  {
    id: 1,
    nameAr: 'ماريا',
    nameEn: 'Maria',
    mobile: '774260842',
    taxNumber: '',
    commercialRegister: '',
    fileNumber: '',
    creditLimit: 0,
    categoryName: 'عملاء VIP',
    salesRepName: 'عمر عبدالعزيز',
    accountCode: '1010003',
    isActive: true,
  },
];

function emptyValues(): CustomerFormValues {
  return {
    nameAr: '',
    nameEn: '',
    mobile: '',
    taxNumber: '',
    commercialRegister: '',
    fileNumber: '',
    address: '',
    notes: '',
    creditLimit: 0,
    categoryId: null,
    salesRepId: null,
    accountCode: mockAccounts[0]?.code ?? '',
    isActive: true,
  };
}

export function CustomersManagement({ language, isDarkMode: _isDarkMode, onClose }: CustomersManagementProps) {
  const isRTL = language === 'ar';
  const [rows, setRows] = useState<CustomerRow[]>(seedRows);
  const [searchTerm, setSearchTerm] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<CustomerRow | null>(null);
  const [values, setValues] = useState<CustomerFormValues>(() => emptyValues());

  const [toDelete, setToDelete] = useState<CustomerRow | null>(null);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const hay = `${r.nameAr} ${r.nameEn} ${r.mobile} ${r.categoryName} ${r.salesRepName}`.toLowerCase();
      return hay.includes(q);
    });
  }, [rows, searchTerm]);

  const openNew = () => {
    setEditingRow(null);
    setValues(emptyValues());
    setIsFormOpen(true);
  };

  const openEdit = (r: CustomerRow) => {
    setEditingRow(r);
    setValues({
      nameAr: r.nameAr,
      nameEn: r.nameEn,
      mobile: r.mobile,
      taxNumber: r.taxNumber,
      commercialRegister: r.commercialRegister,
      fileNumber: r.fileNumber,
      address: '',
      notes: '',
      creditLimit: r.creditLimit,
      categoryId: mockCategories.find((c) => c.nameAr === r.categoryName || c.nameEn === r.categoryName)?.id ?? null,
      salesRepId: mockSalesReps.find((s) => s.nameAr === r.salesRepName || s.nameEn === r.salesRepName)?.id ?? null,
      accountCode: r.accountCode,
      isActive: r.isActive,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingRow(null);
  };

  const submit = () => {
    const nameAr = values.nameAr.trim();
    const nameEn = values.nameEn.trim();
    if (!nameAr && !nameEn) return;

    const categoryName =
      values.categoryId != null
        ? (mockCategories.find((c) => c.id === values.categoryId)?.nameAr ?? '')
        : '';
    const salesRepName =
      values.salesRepId != null
        ? (mockSalesReps.find((s) => s.id === values.salesRepId)?.nameAr ?? '')
        : '';

    setRows((prev) => {
      if (editingRow) {
        return prev.map((x) =>
          x.id === editingRow.id
            ? {
                ...x,
                nameAr,
                nameEn,
                mobile: values.mobile.trim(),
                taxNumber: values.taxNumber.trim(),
                commercialRegister: values.commercialRegister.trim(),
                fileNumber: values.fileNumber.trim(),
                creditLimit: Number(values.creditLimit) || 0,
                categoryName,
                salesRepName,
                accountCode: values.accountCode,
                isActive: Boolean(values.isActive),
              }
            : x,
        );
      }
      const nextId = prev.length ? Math.max(...prev.map((x) => x.id)) + 1 : 1;
      const created: CustomerRow = {
        id: nextId,
        nameAr,
        nameEn,
        mobile: values.mobile.trim(),
        taxNumber: values.taxNumber.trim(),
        commercialRegister: values.commercialRegister.trim(),
        fileNumber: values.fileNumber.trim(),
        creditLimit: Number(values.creditLimit) || 0,
        categoryName,
        salesRepName,
        accountCode: values.accountCode,
        isActive: Boolean(values.isActive),
      };
      return [created, ...prev];
    });

    closeForm();
  };

  const requestDelete = (r: CustomerRow) => setToDelete(r);
  const confirmDelete = () => {
    if (!toDelete) return;
    setRows((prev) => prev.filter((x) => x.id !== toDelete.id));
    if (editingRow?.id === toDelete.id) closeForm();
    setToDelete(null);
  };

  return (
    <>
      <ManagementLayout
        header={<CustomerHeader language={language} onAddClick={openNew} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث بالاسم أو الجوال...' : 'Search by name or mobile...'}
        isRTL={isRTL}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {filteredRows.length}</>}
      >
        <CustomersTable rows={filteredRows} language={language} onEdit={openEdit} onDelete={requestDelete} />
      </ManagementLayout>

      <CustomerForm
        isOpen={isFormOpen}
        language={language}
        editingRow={editingRow}
        values={values}
        onChange={setValues}
        onClose={closeForm}
        onSubmit={submit}
        categories={mockCategories}
        salesReps={mockSalesReps}
        accounts={mockAccounts}
      />

      {toDelete && (
        <ConfirmDialog
          isOpen={!!toDelete}
          onClose={() => setToDelete(null)}
          onConfirm={confirmDelete}
          title={isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
          message={
            isRTL
              ? `هل أنت متأكد من حذف العميل "${toDelete.nameAr || toDelete.nameEn}"؟`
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

