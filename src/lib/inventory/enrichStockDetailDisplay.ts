/**
 * تعبئة اسم الصنف والوحدة وعرض الباركود من GET /Products/{id}/details و GET /Units/{id}
 * عندما ترجع تفاصيل السند (صرف/توريد/تحويل) قيماً null لـ itemName / unitName.
 */
import { inventoryProductsApi } from '../api/endpoints/inventoryProducts';
import { unitsApi } from '../api/endpoints/units';

export type StockDetailRowForEnrich = {
  itemId: number;
  itemName?: string | null;
  barcode?: string | null;
  unitId: number;
  unitName?: string | null;
};

export type EnrichedStockDetailDisplay = {
  itemNumber: string;
  itemName: string;
  unit: string;
};

export async function enrichStockDetailDisplayRows(
  details: StockDetailRowForEnrich[],
): Promise<EnrichedStockDetailDisplay[]> {
  const list = details ?? [];
  const itemIdsToFetch = new Set<number>();
  const unitIdsToFetch = new Set<number>();
  for (const d of list) {
    if (d.itemId && !(d.itemName ?? '').toString().trim()) itemIdsToFetch.add(d.itemId);
    if (d.unitId && !(d.unitName ?? '').toString().trim()) unitIdsToFetch.add(d.unitId);
  }
  const [itemEntries, unitEntries] = await Promise.all([
    Promise.all(
      [...itemIdsToFetch].map(async (itemId) => {
        const info = await inventoryProductsApi.getDetailsById(itemId);
        return [itemId, info] as const;
      }),
    ),
    Promise.all(
      [...unitIdsToFetch].map(async (unitId) => {
        const u = await unitsApi.getById(unitId);
        return [unitId, (u?.unitName ?? '').trim()] as const;
      }),
    ),
  ]);
  const itemInfoById = new Map(itemEntries);
  const unitNameById = new Map(unitEntries);

  return list.map((d) => {
    const info = itemInfoById.get(d.itemId);
    const resolvedName = (d.itemName ?? '').toString().trim() || info?.productName || '';
    const resolvedBarcode =
      (d.barcode ?? '').toString().trim() ||
      (info?.barcode ?? '').toString().trim() ||
      (info?.proCode ?? '').toString().trim() ||
      '';
    const resolvedUnit = (d.unitName ?? '').toString().trim() || unitNameById.get(d.unitId) || '';
    return { itemNumber: resolvedBarcode, itemName: resolvedName, unit: resolvedUnit };
  });
}
