/**
 * أنواع المنتجات (المخزنية) - إعادة تصدير من api
 */
export type { InventoryProduct, CreateInventoryProductData } from '../lib/api';

import type { InventoryProduct } from '../lib/api';
import type { Unit } from '../lib/api';
import type { ProductGroup } from '../lib/api';
import type { Brand } from '../lib/api';

/** بيانات صفحة إدارة المنتجات: المنتجات + الوحدات والمجموعات والبراندات للقوائم */
export interface ProductsPageData {
  products: InventoryProduct[];
  units: Unit[];
  groups: ProductGroup[];
  brands: Brand[];
}
