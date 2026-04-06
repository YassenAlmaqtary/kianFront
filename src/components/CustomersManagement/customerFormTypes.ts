export type AccountOption = { id: number; code: string; nameAr: string; nameEn: string };

export type CustomerFormValues = {
  nameAr: string;
  nameEn: string;
  mobile: string;
  taxNumber: string;
  commercialRegister: string;
  fileNumber: string;
  address: string;
  notes: string;
  creditLimit: number;
  categoryId: number | null;
  salesRepId: number | null;
  accountId: number | null;
  accountCode: string;
  isActive: boolean;
};
