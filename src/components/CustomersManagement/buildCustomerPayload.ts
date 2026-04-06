import type { CreateErpCustomerData } from '../../lib/api';
import type { AccountOption, CustomerFormValues } from './customerFormTypes';

export function buildCreateErpCustomerPayload(
  values: CustomerFormValues,
  accounts: AccountOption[],
): CreateErpCustomerData {
  const acc =
    values.accountId != null
      ? accounts.find((a) => a.id === values.accountId)
      : accounts.find((a) => a.code === values.accountCode);
  const accountId = acc?.id ?? 0;
  const accountCodeNum = acc != null ? Number(acc.code) || 0 : Number(values.accountCode) || 0;

  return {
    customerName: values.nameAr.trim(),
    customerNameEn: values.nameEn.trim(),
    address: values.address.trim(),
    phone: values.mobile.trim(),
    taxNumber: values.taxNumber.trim(),
    crNumber: values.commercialRegister.trim(),
    creditLimit: Number(values.creditLimit) || 0,
    notes: values.notes.trim(),
    isActive: values.isActive,
    groupId: values.categoryId ?? 0,
    salesmanId: values.salesRepId ?? 0,
    accountId,
    accountCode: accountCodeNum,
  };
}
