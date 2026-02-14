/**
 * أنواع الرفوف المخزنية (ستُربط بالـ API لاحقاً)
 */
export interface Shelf {
  id: number;
  shelfNumber: number;
  shelfName: string;
  status: boolean;
  displayOrder: number;
}

export interface CreateShelfData {
  shelfNumber: number;
  shelfName: string;
  status: boolean;
  displayOrder: number;
}
