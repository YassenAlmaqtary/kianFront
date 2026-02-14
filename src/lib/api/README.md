# هيكل API

## البنية

```
lib/
├── api.ts                 ← نقطة الدخول (يعيد تصدير client + كل الـ endpoints)
└── api/
    ├── client.ts          ← العميل المركزي: apiRequest، ApiResponse، getApiBaseUrl
    └── endpoints/
        ├── auth.ts        ← authApi + أنواع المصادقة
        ├── branches.ts    ← branchesApi + أنواع Branch
        ├── units.ts       ← unitsApi + أنواع Unit
        ├── accounts.ts    ← accountsApi + أنواع الحسابات
        ├── invoices.ts    ← invoicesApi
        ├── currencies.ts  ← currenciesApi
        ├── banks.ts       ← banksApi
        └── ...            ← ملف منفصل لكل endpoint (لا يوجد rest.ts)
```

## أفضل الممارسات

1. **العميل (client.ts)**  
   مكان واحد لـ: عنوان الخادم، `apiRequest`، `ApiResponse`، معالجة الأخطاء.

2. **ملف لكل endpoint (endpoints/)**  
   استيراد `apiRequest` و`ApiResponse` من `../client`، تعريف الأنواع، تصدير الـ API object.

3. **نقطة الدخول (api.ts)**  
   يعيد تصدير `ApiResponse` من client، ثم تصدير صريح من كل ملف endpoint (auth، branches، units، accounts، … وجميع البقية).

## إضافة endpoint جديد

1. إنشاء ملف مثل `api/endpoints/اسمEndpoint.ts`.
2. استيراد `apiRequest` (و`ApiResponse` إن لزم) من `../client`.
3. تعريف الأنواع والـ API object وتصديرها.
4. في `api.ts`: إضافة  
   `export * from './api/endpoints/اسمEndpoint';`

## الاستيراد من المشروع

لا يلزم تغيير مسارات الاستيراد:

```ts
import { branchesApi, authApi, currenciesApi } from '../lib/api';
```
