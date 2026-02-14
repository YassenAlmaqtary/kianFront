/**
 * أنواع إدارة التسعير (ستُربط بالـ API لاحقاً)
 */

/** قائمة أسعار */
export interface PriceList {
  id: number;
  nameAr: string;
  nameEn: string;
  description?: string;
  isActive: boolean;
}

/** بيانات إنشاء/تعديل قائمة أسعار (للواجهة والـ API لاحقاً) */
export interface CreatePriceListData {
  nameAr: string;
  nameEn: string;
  description?: string;
  isActive: boolean;
}

/** ربط فرع بقائمة أسعار */
export interface BranchPriceList {
  id: number;
  branchId: number;
  branchName: string;
  priceListId: number;
  priceListName: string;
  isDefault: boolean;
  priority: number;
}

/** بيانات إنشاء/تعديل ربط فرع (للواجهة والـ API لاحقاً) */
export interface CreateBranchLinkData {
  branchId: number;
  priceListId: number;
  isDefault: boolean;
  priority: number;
}

/** صف في شبكة التحكم المركزي (أسعار الأصناف) */
export interface PriceListItem {
  itemId: number;
  itemName: string;
  unit: string;
  cost: number;
  currentPrice: number;
  newPrice: number;
  profit: number;
  profitMarginPercent: number;
  startDate: string;
  endDate: string;
  /** معرف وحدة القياس (لـ API) */
  uomId?: number;
  /** أقل سعر مسموح (لـ API) */
  minPrice?: number;
}

/** سجل تغيير السعر */
export interface PriceLogEntry {
  id: number;
  itemName: string;
  listName: string;
  oldPrice: number;
  newPrice: number;
  date: string;
  user: string;
}
