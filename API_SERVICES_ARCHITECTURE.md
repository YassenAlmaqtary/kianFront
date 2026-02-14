# بنية API و Services في المشروع

## 📋 ملخص البنية الحالية

المشروع يستخدم **بنية متعددة الطبقات** (Layered Architecture):

```
┌─────────────────────────────────────┐
│   Components (UI Layer)            │
│   - PricingManagement               │
│   - BanksManagement                 │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Hooks (State Management)          │
│   - useBanks                        │
│   - useCrudManagement               │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Services (Business Logic Layer)    │
│   - banksService                    │
│   - branchesService                 │
│   - accountingPeriodsService         │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   API (Data Access Layer)           │
│   - banksApi                        │
│   - branchesApi                     │
│   - pricingApi                      │
└─────────────────────────────────────┘
```

## 🔍 الفرق بين API و Services

### **API Layer** (`src/lib/api.ts` أو `src/lib/api/endpoints/`)
**الوظيفة:** طبقة الوصول للبيانات (Data Access Layer)
- ✅ تنفيذ طلبات HTTP مباشرة للخادم
- ✅ CRUD operations بسيطة (getAll, create, update, delete)
- ❌ لا تحتوي على منطق عمل (Business Logic)
- ❌ لا تحتوي على رسائل Toast
- ❌ لا تحتوي على Validation
- ❌ لا تحتوي على تحويلات البيانات

**مثال:**
```typescript
export const pricingApi = {
  async getAllPriceLists(): Promise<ApiPriceList[]> {
    const response = await apiRequest('/Pricing/price-lists');
    return response.data || [];
  }
}
```

### **Services Layer** (`src/services/`)
**الوظيفة:** طبقة منطق العمل (Business Logic Layer)
- ✅ تستخدم API داخلياً
- ✅ تحتوي على Validation (التحقق من البيانات)
- ✅ تحتوي على Toast messages (رسائل النجاح/الخطأ)
- ✅ تحويل البيانات (Transformations)
- ✅ معالجة الأخطاء بشكل أفضل
- ✅ منطق عمل إضافي (مثل toggleStatus, buildTree)

**مثال:**
```typescript
export function getBanksService(language: 'ar' | 'en') {
  return createCrudService({
    api: banksApi,
    entityNameAr: 'البنك',
    entityNameEn: 'Bank',
    // ... validation, toast, etc.
  }, language);
}
```

## 📊 نماذج Services الموجودة

### 1. **نمط createCrudService** (بسيط)
يستخدم للعمليات CRUD القياسية:
- `banksService.ts`
- `branchesService.ts`
- `unitsService.ts`

**المميزات:**
- ✅ تقليل التكرار
- ✅ توحيد السلوك (Toast, Validation)
- ✅ سهل الاستخدام

### 2. **نمط Class-based Service** (معقد)
يستخدم للعمليات المعقدة:
- `accountingPeriodsService.ts` - يحتوي على validation معقد للتواريخ
- `chartOfAccountsService.ts` - يحتوي على تحويلات شجرة الحسابات

**المميزات:**
- ✅ مرونة أكبر
- ✅ منطق عمل معقد
- ✅ تحويلات متعددة

## ⚠️ المشكلة الحالية

### **PricingManagement** يستخدم API مباشرة ❌

**الكود الحالي:**
```typescript
// في PricingManagement/index.tsx
import { pricingApi } from '../../lib/api';

// استخدام مباشر
await pricingApi.getAllPriceLists();
await pricingApi.createPriceList(data);
```

**المشاكل:**
1. ❌ غير متسق مع باقي المشروع (Banks, Units, Branches تستخدم services)
2. ❌ لا توجد رسائل Toast تلقائية
3. ❌ لا توجد Validation موحدة
4. ❌ صعب الصيانة والتطوير لاحقاً

## ✅ الحل الموصى به

### إنشاء `pricingService.ts`

```typescript
// src/services/pricingService.ts
import { pricingApi, type ApiPriceList, type CreatePriceListApiData } from '../lib/api';
import { createCrudService } from './createCrudService';
import type { PriceList } from '../types/pricing';

// تحويل ApiPriceList إلى PriceList
function convertApiToPriceList(api: ApiPriceList): PriceList {
  return {
    id: api.priceListId,
    nameAr: api.listName,
    nameEn: api.listName,
    description: api.description || '',
    isActive: api.isActive,
  };
}

export function getPricingService(language: 'ar' | 'en') {
  return createCrudService<PriceList, CreatePriceListApiData>(
    {
      api: {
        getAll: async () => {
          const apiLists = await pricingApi.getAllPriceLists();
          return apiLists.map(convertApiToPriceList);
        },
        create: async (data) => {
          const apiData: CreatePriceListApiData = {
            listName: data.nameAr,
            description: data.description || '',
            isActive: data.isActive,
          };
          const created = await pricingApi.createPriceList(apiData);
          return convertApiToPriceList(created);
        },
        update: async (id, data) => {
          const apiData = {
            priceListId: id,
            listName: data.nameAr,
            description: data.description || '',
            isActive: data.isActive,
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
```

### تحديث PricingManagement لاستخدام Service

```typescript
// في PricingManagement/index.tsx
import { getPricingService } from '../../services/pricingService';

const service = useMemo(() => getPricingService(language), [language]);

// بدلاً من pricingApi.getAllPriceLists()
const lists = await service.loadAll();

// بدلاً من pricingApi.createPriceList()
await service.create(data);
```

## 📝 التوصيات

### ✅ يجب:
1. **إنشاء service لكل API** - للحفاظ على الاتساق
2. **استخدام createCrudService** - للعمليات البسيطة
3. **استخدام Class-based Service** - للعمليات المعقدة
4. **استخدام Hooks** - لإدارة الحالة (useCrudManagement)

### ❌ يجب تجنب:
1. **استخدام API مباشرة في Components** - إلا في حالات خاصة
2. **تكرار منطق Toast/Validation** - استخدم services
3. **عدم الاتساق** - اتبع نفس النمط في كل المشروع

## 🔧 خطوات التنظيم

1. ✅ إنشاء `pricingService.ts`
2. ✅ تحديث `PricingManagement` لاستخدام service
3. ✅ إنشاء `usePricing` hook (اختياري)
4. ✅ مراجعة باقي Components للتأكد من استخدام services

## 📚 أمثلة جيدة

- ✅ `BanksManagement` → يستخدم `useBanks` → يستخدم `banksService` → يستخدم `banksApi`
- ✅ `BranchesManagement` → يستخدم `branchesService` → يستخدم `branchesApi`
- ❌ `PricingManagement` → يستخدم `pricingApi` مباشرة (يحتاج تصحيح)
