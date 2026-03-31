/**
 * API الفروع - GET/POST/PUT/DELETE /Branches
 */
import { apiRequest } from '../client';

export interface Branch {
  id: number;
  branchId: number;
  branchName: string;
  brandId: number;
  location?: string;
  phone?: string;
  /** رقم الفرع/كود إضافي من النظام القديم */
  numberof?: string;
  numberDF?: string;
  numberOFF?: string;
  status: boolean;
  series?: number;
  branchCode?: string;
  createdAt?: string;
  /** الحقول الجديدة المضافة في API الفروع */
  companyId?: number | null;
  managerId?: number | null;
  openingDate?: string | null;
  closingDate?: string | null;
  closingPeriodId?: number | null;
  defaultCashAccountId?: number | null;
  defaultBankAccountId?: number | null;
  defaultSalesAccountId?: number | null;
  defaultPurchaseAccountId?: number | null;
  inventoryAccountId?: number | null;
  costOfSalesAccountId?: number | null;
  expensesAccountId?: number | null;
  taxAccountId?: number | null;
  separateInventory?: boolean | null;
  allowNegativeStock?: boolean | null;
  useBranchPricing?: boolean | null;
  useBranchVat?: boolean | null;
  useBranchRF?: boolean | null;
  useBranchInv?: boolean | null;
  useCheck?: boolean | null;
  defaultWarehouseId?: number | null;
}

export interface CreateBranchData {
  branchId?: number;
  branchName: string;
  brandId: number;
  location?: string;
  phone?: string;
  numberof?: string;
  numberDF?: string;
  numberOFF?: string;
  status?: boolean;
  series?: number;
  branchCode?: string;
  /** الحقول الجديدة من API - كلها اختيارية في الواجهة */
  companyId?: number | null;
  managerId?: number | null;
  openingDate?: string | null;
  closingDate?: string | null;
  closingPeriodId?: number | null;
  defaultCashAccountId?: number | null;
  defaultBankAccountId?: number | null;
  defaultSalesAccountId?: number | null;
  defaultPurchaseAccountId?: number | null;
  inventoryAccountId?: number | null;
  costOfSalesAccountId?: number | null;
  expensesAccountId?: number | null;
  taxAccountId?: number | null;
  separateInventory?: boolean | null;
  allowNegativeStock?: boolean | null;
  useBranchPricing?: boolean | null;
  useBranchVat?: boolean | null;
  useBranchRF?: boolean | null;
  useBranchInv?: boolean | null;
  useCheck?: boolean | null;
  defaultWarehouseId?: number | null;
}

export interface UpdateBranchData extends CreateBranchData {
  id: number;
}

interface BranchListResponse {
  success: boolean;
  message: string;
  data: Branch[];
}

interface BranchCreateResponse {
  success: boolean;
  message: string;
  data: Branch;
}

interface BranchUpdateResponse {
  success: boolean;
  message: string;
  data: Branch;
  errors?: string[];
}

interface BranchDeleteResponse {
  success: boolean;
  message: string;
  data?: null;
  errors?: string[];
}

export const branchesApi = {
  async getAll(): Promise<Branch[]> {
    const response = await apiRequest<BranchListResponse>('/Branches');
    return response.data || [];
  },

  async create(data: CreateBranchData): Promise<Branch> {
    if (data.companyId == null) throw new Error('معرّف الشركة مطلوب');
    if (data.managerId == null) throw new Error('معرّف مدير الفرع مطلوب');
    const payload: Record<string, unknown> = {
      branchId: data.branchId !== undefined ? data.branchId : 0,
      status: data.status !== undefined ? data.status : true,
      series: data.series !== undefined ? data.series : 0,
      branchName: data.branchName,
      brandId: data.brandId,
      ...(data.location && { location: data.location }),
      ...(data.phone && { phone: data.phone }),
      ...(data.branchCode && { branchCode: data.branchCode }),
    };
    // الحقول الجديدة - نرسلها فقط إذا كانت محددة
    payload.companyId = data.companyId;
    payload.managerId = data.managerId;
    if (data.openingDate != null) payload.openingDate = data.openingDate;
    if (data.closingDate != null) payload.closingDate = data.closingDate;
    if (data.closingPeriodId != null) payload.closingPeriodId = data.closingPeriodId;
    if (data.defaultCashAccountId != null) payload.defaultCashAccountId = data.defaultCashAccountId;
    if (data.defaultBankAccountId != null) payload.defaultBankAccountId = data.defaultBankAccountId;
    if (data.defaultSalesAccountId != null) payload.defaultSalesAccountId = data.defaultSalesAccountId;
    if (data.defaultPurchaseAccountId != null) payload.defaultPurchaseAccountId = data.defaultPurchaseAccountId;
    if (data.inventoryAccountId != null) payload.inventoryAccountId = data.inventoryAccountId;
    if (data.costOfSalesAccountId != null) payload.costOfSalesAccountId = data.costOfSalesAccountId;
    if (data.expensesAccountId != null) payload.expensesAccountId = data.expensesAccountId;
    if (data.taxAccountId != null) payload.taxAccountId = data.taxAccountId;
    if (typeof data.separateInventory === 'boolean') payload.separateInventory = data.separateInventory;
    if (typeof data.allowNegativeStock === 'boolean') payload.allowNegativeStock = data.allowNegativeStock;
    if (typeof data.useBranchPricing === 'boolean') payload.useBranchPricing = data.useBranchPricing;
    if (typeof data.useBranchVat === 'boolean') payload.useBranchVat = data.useBranchVat;
    if (typeof data.useBranchRF === 'boolean') payload.useBranchRF = data.useBranchRF;
    if (typeof data.useBranchInv === 'boolean') payload.useBranchInv = data.useBranchInv;
    if (typeof data.useCheck === 'boolean') payload.useCheck = data.useCheck;
    if (data.defaultWarehouseId != null) payload.defaultWarehouseId = data.defaultWarehouseId;
    if (data.numberDF) payload.numberOf = data.numberDF;
    else if (data.numberof) payload.numberOf = data.numberof;

    const response = await apiRequest<BranchCreateResponse>('/Branches', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل إنشاء الفرع');
    }
    return response.data;
  },

  async update(id: number, data: CreateBranchData): Promise<Branch> {
    if (data.companyId == null) throw new Error('معرّف الشركة مطلوب');
    if (data.managerId == null) throw new Error('معرّف مدير الفرع مطلوب');
    const payload: Record<string, unknown> = {
      id,
      branchId: data.branchId !== undefined ? data.branchId : 0,
      status: data.status !== undefined ? data.status : true,
      series: data.series !== undefined ? data.series : 0,
      branchName: data.branchName,
      brandId: data.brandId,
      ...(data.location && { location: data.location }),
      ...(data.phone && { phone: data.phone }),
      ...(data.branchCode && { branchCode: data.branchCode }),
    };
    // الحقول الجديدة - نرسلها فقط إذا كانت محددة
    payload.companyId = data.companyId;
    payload.managerId = data.managerId;
    if (data.openingDate != null) payload.openingDate = data.openingDate;
    if (data.closingDate != null) payload.closingDate = data.closingDate;
    if (data.closingPeriodId != null) payload.closingPeriodId = data.closingPeriodId;
    if (data.defaultCashAccountId != null) payload.defaultCashAccountId = data.defaultCashAccountId;
    if (data.defaultBankAccountId != null) payload.defaultBankAccountId = data.defaultBankAccountId;
    if (data.defaultSalesAccountId != null) payload.defaultSalesAccountId = data.defaultSalesAccountId;
    if (data.defaultPurchaseAccountId != null) payload.defaultPurchaseAccountId = data.defaultPurchaseAccountId;
    if (data.inventoryAccountId != null) payload.inventoryAccountId = data.inventoryAccountId;
    if (data.costOfSalesAccountId != null) payload.costOfSalesAccountId = data.costOfSalesAccountId;
    if (data.expensesAccountId != null) payload.expensesAccountId = data.expensesAccountId;
    if (data.taxAccountId != null) payload.taxAccountId = data.taxAccountId;
    if (typeof data.separateInventory === 'boolean') payload.separateInventory = data.separateInventory;
    if (typeof data.allowNegativeStock === 'boolean') payload.allowNegativeStock = data.allowNegativeStock;
    if (typeof data.useBranchPricing === 'boolean') payload.useBranchPricing = data.useBranchPricing;
    if (typeof data.useBranchVat === 'boolean') payload.useBranchVat = data.useBranchVat;
    if (typeof data.useBranchRF === 'boolean') payload.useBranchRF = data.useBranchRF;
    if (typeof data.useBranchInv === 'boolean') payload.useBranchInv = data.useBranchInv;
    if (typeof data.useCheck === 'boolean') payload.useCheck = data.useCheck;
    if (data.defaultWarehouseId != null) payload.defaultWarehouseId = data.defaultWarehouseId;
    if (data.numberDF) payload.numberOf = data.numberDF;
    else if (data.numberof) payload.numberOf = data.numberof;

    const response = await apiRequest<BranchUpdateResponse>(`/Branches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!response.success || !response.data) {
      throw new Error(response.message || 'فشل تحديث الفرع');
    }
    return response.data;
  },

  async delete(id: number): Promise<void> {
    if (!id) throw new Error('معرف الفرع مطلوب للحذف');
    const response = await apiRequest<BranchDeleteResponse>(`/Branches/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'فشل حذف الفرع');
    }
  },

  /** جلب فرع واحد بالمعرف - GET /Branches/{id} */
  async getById(id: number): Promise<Branch | null> {
    if (!id || id <= 0) return null;
    const response = await apiRequest<{ success?: boolean; data?: Branch } | Branch>(`/Branches/${id}`);
    if ('branchId' in response) {
      return response as Branch;
    }
    const res = response as { success?: boolean; data?: Branch };
    return res.data ?? null;
  },
};
