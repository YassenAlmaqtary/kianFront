import { useCallback, useEffect, useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  accountsApi,
  customerGroupsApi,
  erpCustomersApi,
  salesmenApi,
} from '../../lib/api';
import { toast } from '../Toast';
import { ConfirmDialog } from '../ConfirmDialog';
import { ManagementLayout, managementErrorContent } from '../ui';
import { CustomerHeader } from './CustomerHeader';
import { CustomersTable, type CustomerRow } from './CustomersTable';
import { CustomerForm } from './CustomerForm';
import type { AccountOption, CustomerFormValues } from './customerFormTypes';
import { mapErpCustomerToRow } from './mapErpCustomerToRow';
import { buildCreateErpCustomerPayload } from './buildCustomerPayload';

interface CustomersManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
}

type Option = { id: number; nameAr: string; nameEn: string };

function emptyValues(accounts: AccountOption[]): CustomerFormValues {
  const first = accounts[0];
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
    accountId: first?.id ?? null,
    accountCode: first?.code ?? '',
    isActive: true,
  };
}

export function CustomersManagement({ language, isDarkMode: _isDarkMode, onClose }: CustomersManagementProps) {
  const isRTL = language === 'ar';
  const [rows, setRows] = useState<CustomerRow[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [categories, setCategories] = useState<Option[]>([]);
  const [salesReps, setSalesReps] = useState<Option[]>([]);
  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [lookupsLoading, setLookupsLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<CustomerRow | null>(null);
  const [values, setValues] = useState<CustomerFormValues>(() => emptyValues([]));

  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [toDelete, setToDelete] = useState<CustomerRow | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setListLoading(true);
    setLoadError(null);
    try {
      const list = await erpCustomersApi.getAll();
      setRows(list.map(mapErpCustomerToRow));
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : isRTL ? 'فشل تحميل العملاء' : 'Failed to load customers';
      setLoadError(msg);
      setRows([]);
    } finally {
      setListLoading(false);
    }
  }, [isRTL]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLookupsLoading(true);
      try {
        const [groups, men, accs] = await Promise.all([
          customerGroupsApi.getAll(),
          salesmenApi.getAll(),
          accountsApi.getAll(),
        ]);
        if (cancelled) return;
        setCategories(
          groups.map((g) => ({
            id: g.groupId,
            nameAr: g.groupNameAr,
            nameEn: g.groupNameEn,
          })),
        );
        setSalesReps(
          men.map((s) => ({
            id: s.salesmanId,
            nameAr: s.salesmanNameAr,
            nameEn: s.salesmanNameEn,
          })),
        );
        setAccounts(
          accs.map((a) => ({
            id: a.accId,
            code: String(a.accCode),
            nameAr: a.accName,
            nameEn: (a.accName2 || a.accName).trim() || a.accName,
          })),
        );
      } catch {
        if (!cancelled) {
          setCategories([]);
          setSalesReps([]);
          setAccounts([]);
        }
      } finally {
        if (!cancelled) setLookupsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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
    setFormError(null);
    setValues(emptyValues(accounts));
    setIsFormOpen(true);
  };

  const openEdit = (r: CustomerRow) => {
    setEditingRow(r);
    setFormError(null);
    const accByCode = accounts.find((a) => a.code === r.accountCode);
    const resolvedAccountId = r.accountId ?? accByCode?.id ?? null;
    const resolvedCode = r.accountCode || accByCode?.code || accounts[0]?.code || '';
    setValues({
      nameAr: r.nameAr,
      nameEn: r.nameEn,
      mobile: r.mobile,
      taxNumber: r.taxNumber,
      commercialRegister: r.commercialRegister,
      fileNumber: r.fileNumber,
      address: r.address,
      notes: r.notes,
      creditLimit: r.creditLimit,
      categoryId: r.groupId,
      salesRepId: r.salesmanId,
      accountId: resolvedAccountId,
      accountCode: resolvedCode,
      isActive: r.isActive,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingRow(null);
    setFormError(null);
  };

  const submit = async () => {
    const nameAr = values.nameAr.trim();
    const nameEn = values.nameEn.trim();
    if (!nameAr && !nameEn) {
      setFormError(isRTL ? 'أدخل اسم العميل بالعربية أو الإنجليزية' : 'Enter customer name in Arabic or English');
      return;
    }

    setFormSaving(true);
    setFormError(null);
    try {
      const payload = buildCreateErpCustomerPayload(values, accounts);
      if (editingRow) {
        await erpCustomersApi.update(editingRow.id, payload);
        toast.updateSuccess(isRTL ? 'العميل' : 'Customer');
      } else {
        await erpCustomersApi.create(payload);
        toast.addSuccess(isRTL ? 'العميل' : 'Customer');
      }
      await fetchCustomers();
      closeForm();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : isRTL ? 'فشل الحفظ' : 'Save failed';
      setFormError(msg);
      toast.saveError(msg);
    } finally {
      setFormSaving(false);
    }
  };

  const requestDelete = (r: CustomerRow) => setToDelete(r);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleteLoading(true);
    try {
      await erpCustomersApi.delete(toDelete.id);
      toast.deleteSuccess(isRTL ? 'العميل' : 'Customer');
      if (editingRow?.id === toDelete.id) closeForm();
      setToDelete(null);
      await fetchCustomers();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : isRTL ? 'فشل الحذف' : 'Delete failed';
      toast.deleteError(msg);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
      <ManagementLayout
        header={<CustomerHeader language={language} onAddClick={openNew} onClose={onClose} />}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={isRTL ? 'بحث بالاسم أو الجوال...' : 'Search by name or mobile...'}
        isRTL={isRTL}
        error={managementErrorContent(loadError, isRTL)}
        onClose={onClose}
        footer={<>{isRTL ? 'إجمالي السجلات:' : 'Total Records:'} {filteredRows.length}</>}
      >
        <CustomersTable
          rows={filteredRows}
          language={language}
          loading={listLoading}
          deleting={deleteLoading ? toDelete?.id ?? null : null}
          onEdit={openEdit}
          onDelete={requestDelete}
        />
      </ManagementLayout>

      <CustomerForm
        isOpen={isFormOpen}
        language={language}
        editingRow={editingRow}
        values={values}
        onChange={setValues}
        onClose={closeForm}
        onSubmit={submit}
        saving={formSaving || lookupsLoading}
        error={formError}
        categories={categories}
        salesReps={salesReps}
        accounts={accounts}
      />

      {toDelete && (
        <ConfirmDialog
          isOpen={!!toDelete}
          onClose={() => !deleteLoading && setToDelete(null)}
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
          isLoading={deleteLoading}
          isRTL={isRTL}
          icon={<Trash2 className="w-6 h-6" />}
          section="sales"
        />
      )}
    </>
  );
}
