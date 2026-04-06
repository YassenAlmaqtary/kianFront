import type { ErpCustomer } from '../../lib/api';
import type { CustomerRow } from './CustomersTable';

export function mapErpCustomerToRow(c: ErpCustomer): CustomerRow {
  const file =
    c.fileNumber != null && String(c.fileNumber).trim() !== '' ? String(c.fileNumber).trim() : '';
  return {
    id: c.customerId,
    nameAr: c.customerName ?? '',
    nameEn: c.customerNameEn ?? '',
    mobile: c.phone ?? '',
    taxNumber: c.taxNumber ?? '',
    commercialRegister: c.crNumber ?? '',
    fileNumber: file,
    creditLimit: Number(c.creditLimit) || 0,
    categoryName: c.groupName ?? '',
    salesRepName: c.salesmanName ?? '',
    accountCode: c.accountCode != null ? String(c.accountCode) : '',
    isActive: Boolean(c.isActive),
    groupId: c.groupId ?? null,
    salesmanId: c.salesmanId ?? null,
    accountId: c.accountId ?? null,
    address: c.address ?? '',
    notes: c.notes ?? '',
  };
}
