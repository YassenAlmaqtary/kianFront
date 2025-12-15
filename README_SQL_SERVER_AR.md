# 🚀 دليل الاتصال بـ SQL Server
## SQL Server Connection Guide

---

## ✅ ما تم إنجازه

تم إنشاء نظام اتصال كامل بـ SQL Server يتكون من:

### 1. **الخادم الخلفي (Backend Server)**
   - 📁 `server/index.js` - خادم Express.js مع نقاط API
   - 📁 `server/database.js` - اتصال SQL Server

### 2. **API Client للفرونت إند**
   - 📁 `src/lib/api.ts` - مكتبة للاتصال بالخادم

### 3. **ملفات الإعداد**
   - 📁 `.env.example` - مثال لملف الإعدادات
   - 📁 `SQL_SERVER_SETUP_GUIDE_AR.md` - دليل الإعداد الكامل
   - 📁 `MIGRATION_GUIDE_AR.md` - دليل الانتقال من Supabase

---

## 🎯 الخطوات السريعة

### 1. تثبيت المكتبات

```bash
npm install
```

### 2. إنشاء ملف `.env`

انسخ `.env.example` إلى `.env` وعدّل القيم:

```env
DB_SERVER=localhost
DB_NAME=KAYAN_ERP
DB_USER=sa
DB_PASSWORD=YourPassword123
DB_ENCRYPT=false
DB_TRUST_CERT=true

PORT=3001
VITE_API_URL=http://localhost:3001/api
```

### 3. تشغيل الخادم

```bash
# تشغيل الخادم فقط
npm run dev:server

# أو تشغيل الخادم والفرونت إند معاً
npm run dev:all
```

### 4. التحقق من الاتصال

افتح المتصفح على: http://localhost:3001/api/health

يجب أن ترى:
```json
{"status":"ok","message":"Server is running"}
```

---

## 📚 كيفية الاستخدام

### في الكود (TypeScript/React)

```typescript
// استيراد API
import { authApi, invoicesApi } from './lib/api';

// تسجيل الدخول
const response = await authApi.login({
  email: 'user@example.com',
  password: 'password123'
});

// جلب الفواتير
const invoices = await invoicesApi.getAll('sale');

// إنشاء فاتورة
const newInvoice = await invoicesApi.create({
  organization_id: '...',
  customer_id: '...',
  type: 'sale',
  total: 1000,
  items: [...]
});
```

---

## 🔌 نقاط API المتاحة

### المصادقة
- `POST /api/auth/login` - تسجيل الدخول
- `POST /api/auth/register` - تسجيل مستخدم جديد

### الفواتير
- `GET /api/invoices` - جميع الفواتير
- `GET /api/invoices/:id` - فاتورة واحدة
- `POST /api/invoices` - إنشاء فاتورة

### المنتجات
- `GET /api/products` - جميع المنتجات

### العملاء
- `GET /api/customers` - جميع العملاء

---

## ⚙️ إعداد قاعدة البيانات

1. افتح **SQL Server Management Studio**
2. اتصل بالسيرفر
3. نفذ ملف: `SQL_SERVER_DATABASE/00_SETUP_COMPLETE.sql`
4. ✅ تم!

---

## 🔧 استكشاف الأخطاء

### خطأ: "Cannot connect to SQL Server"

**الحل:**
1. تأكد أن SQL Server يعمل
2. تحقق من بيانات الاتصال في `.env`
3. تأكد من فتح المنفذ 1433

### خطأ: "Database does not exist"

**الحل:**
نفذ ملف الإعداد: `SQL_SERVER_DATABASE/00_SETUP_COMPLETE.sql`

### خطأ: "Port 3001 already in use"

**الحل:**
غيّر المنفذ في `.env`:
```env
PORT=3002
```

---

## 📖 المزيد من المعلومات

- 📄 `SQL_SERVER_SETUP_GUIDE_AR.md` - دليل الإعداد التفصيلي
- 📄 `MIGRATION_GUIDE_AR.md` - دليل الانتقال من Supabase

---

## 🎉 تم!

الآن يمكنك استخدام SQL Server بدلاً من Supabase!

**الخطوة التالية:** ابدأ بتحديث `AuthContext.tsx` لاستخدام `authApi` بدلاً من `supabase`.

---

## 📞 الدعم

إذا واجهت أي مشاكل:
1. راجع ملف `SQL_SERVER_SETUP_GUIDE_AR.md`
2. تحقق من سجلات الخادم
3. تأكد من اتصال قاعدة البيانات

---

**تم الإنشاء بواسطة:** KAYAN ERP System
**التاريخ:** 2025












