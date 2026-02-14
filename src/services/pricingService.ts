import { pricingApi, branchAssignmentsApi, type ApiPriceList, type CreatePriceListApiData, type ApiBranchAssignment, type CreateBranchAssignmentApiData } from '../lib/api';
import type { PriceList, CreatePriceListData, BranchPriceList, CreateBranchLinkData } from '../types/pricing';
import { createCrudService } from './createCrudService';

/**
 * تحويل بيانات API إلى نوع PriceList الداخلي
 */
function convertApiToPriceList(api: ApiPriceList): PriceList {
  return {
    id: api.priceListId,
    nameAr: api.listName,
    nameEn: api.listName, // API يعيد اسم واحد فقط، نستخدمه لكلاهما
    description: api.description || '',
    isActive: api.isActive,
  };
}

/**
 * تحويل بيانات CreatePriceListData إلى CreatePriceListApiData
 */
function convertToApiData(data: CreatePriceListData): CreatePriceListApiData {
  return {
    listName: data.nameAr,
    description: data.description || '',
    isActive: data.isActive,
  };
}

/**
 * تحويل بيانات API إلى نوع BranchPriceList الداخلي
 */
function convertApiToBranchPriceList(api: ApiBranchAssignment): BranchPriceList {
  return {
    id: api.assignmentId,
    branchId: api.branchId,
    branchName: api.branchName,
    priceListId: api.priceListId,
    priceListName: api.listName,
    isDefault: api.isDefault,
    priority: api.priority,
  };
}

/**
 * تحويل بيانات CreateBranchLinkData إلى CreateBranchAssignmentApiData
 */
function convertBranchLinkToApiData(data: CreateBranchLinkData): CreateBranchAssignmentApiData {
  // التأكد من أن جميع القيم صحيحة وليست null أو undefined
  const priceListId = Number(data.priceListId);
  const branchId = Number(data.branchId);
  const priority = Number(data.priority) || 1;
  const isDefault = Boolean(data.isDefault);

  if (!priceListId || priceListId === 0) {
    throw new Error('معرف قائمة الأسعار مطلوب');
  }
  if (!branchId || branchId === 0) {
    throw new Error('معرف الفرع مطلوب');
  }
  if (!priority || priority < 1) {
    throw new Error('الأولوية يجب أن تكون أكبر من 0');
  }

  return {
    priceListId,
    branchId,
    isDefault,
    priority,
  };
}

/**
 * خدمة قوائم الأسعار - تستخدم النمط العام createCrudService
 */
export function getPricingService(language: 'ar' | 'en') {
  return createCrudService<PriceList, CreatePriceListData>(
    {
      api: {
        getAll: async () => {
          const apiLists = await pricingApi.getAllPriceLists();
          return apiLists.map(convertApiToPriceList);
        },
        create: async (data) => {
          const apiData = convertToApiData(data);
          const created = await pricingApi.createPriceList(apiData);
          return convertApiToPriceList(created);
        },
        update: async (id, data) => {
          const apiData: CreatePriceListApiData & { priceListId: number } = {
            priceListId: id,
            ...convertToApiData(data),
          };
          const updated = await pricingApi.updatePriceList(apiData);
          return convertApiToPriceList(updated);
        },
        delete: (id) => pricingApi.deletePriceList(id),
      },
      entityNameAr: 'قائمة الأسعار',
      entityNameEn: 'Price List',
      requiredField: 'nameAr',
      requiredMessageAr: 'يرجى إدخال اسم القائمة',
      requiredMessageEn: 'Please enter list name',
      getId: (item) => item.id,
    },
    language
  );
}

/**
 * خدمة ربط الفروع بقوائم الأسعار - تستخدم النمط العام createCrudService
 */
export function getBranchAssignmentsService(language: 'ar' | 'en') {
  return createCrudService<BranchPriceList, CreateBranchLinkData>(
    {
      api: {
        getAll: async () => {
          const apiAssignments = await branchAssignmentsApi.getAll();
          return apiAssignments.map(convertApiToBranchPriceList);
        },
        create: async (data) => {
          const apiData = convertBranchLinkToApiData(data);
          const created = await branchAssignmentsApi.create(apiData);
          return convertApiToBranchPriceList(created);
        },
        update: async (id, data) => {
          const apiData = convertBranchLinkToApiData(data);
          const updated = await branchAssignmentsApi.update(id, apiData);
          return convertApiToBranchPriceList(updated);
        },
        delete: (id) => branchAssignmentsApi.delete(id),
      },
      entityNameAr: 'ربط الفرع',
      entityNameEn: 'Branch Assignment',
      requiredField: 'branchId',
      requiredMessageAr: 'يرجى اختيار الفرع',
      requiredMessageEn: 'Please select branch',
      getId: (item) => item.id,
      validateForm: (data, isRTL) => {
        if (!data.branchId || data.branchId === 0) {
          return { isValid: false, error: isRTL ? 'يرجى اختيار الفرع' : 'Please select branch' };
        }
        if (!data.priceListId || data.priceListId === 0) {
          return { isValid: false, error: isRTL ? 'يرجى اختيار القائمة السعرية' : 'Please select price list' };
        }
        if (!data.priority || data.priority < 1) {
          return { isValid: false, error: isRTL ? 'يرجى إدخال الأولوية (أكبر من 0)' : 'Please enter priority (greater than 0)' };
        }
        return { isValid: true };
      },
    },
    language
  );
}
