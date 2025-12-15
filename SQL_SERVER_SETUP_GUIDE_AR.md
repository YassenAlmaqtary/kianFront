# دليل إعداد الاتصال بـ SQL Server
## SQL Server Connection Setup Guide

---

## 📋 المتطلبات

1. **SQL Server** مثبت ومشغل
   - SQL Server 2019 أو أحدث
   - أو SQL Server Express

2. **Node.js** (الإصدار 18 أو أحدث)

3. **قاعدة البيانات** جاهزة
   - نفذ ملف `SQL_SERVER_DATABASE/00_SETUP_COMPLETE.sql`

---

## 🚀 خطوات الإعداد

### 1. تثبيت المكتبات

```bash
npm install
```

هذا سيُثبت:
- `express` - خادم API
- `mssql` - اتصال SQL Server
- `cors` - للسماح بالطلبات من المتصفح
- `dotenv` - لإدارة المتغيرات البيئية

### 2. إنشاء ملف `.env`

انسخ ملف `.env.example` إلى `.env`:

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

ثم عدّل القيم:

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

### 3. تشغيل الخادم الخلفي

```bash
npm run dev:server
```

أو لتشغيل الخادم والفرونت إند معاً:

```bash
npm run dev:all
```

---

## 📁 هيكل الملفات

```
project/
├── server/
│   ├── index.js          # خادم Express API
│   └── database.js       # اتصال SQL Server
├── src/
│   └── lib/
│       ├── api.ts        # API Client للفرونت إند
│       └── supabase.ts   # (قديم - يمكن حذفه)
├── .env                  # متغيرات البيئة
└── package.json
```

---

## 🔌 نقاط API المتاحة

### المصادقة (Authentication)

- `POST /api/auth/login` - تسجيل الدخول
- `POST /api/auth/register` - تسجيل مستخدم جديد

### الفواتير (Invoices)

- `GET /api/invoices` - الحصول على جميع الفواتير
- `GET /api/invoices/:id` - الحصول على فاتورة واحدة
- `POST /api/invoices` - إنشاء فاتورة جديدة

### المنتجات (Products)

- `GET /api/products` - الحصول على جميع المنتجات

### العملاء (Customers)

- `GET /api/customers` - الحصول على جميع العملاء

---

## 💻 استخدام API في الكود

### مثال: تسجيل الدخول

```typescript
import { authApi } from './lib/api';

// تسجيل الدخول
const response = await authApi.login({
  email: 'user@example.com',
  password: 'password123'
});

console.log(response.user); // معلومات المستخدم
console.log(response.token); // التوكن
```

### مثال: جلب الفواتير

```typescript
import { invoicesApi } from './lib/api';

// جلب جميع فواتير المبيعات
const invoices = await invoicesApi.getAll('sale', organizationId);

// جلب فاتورة واحدة
const invoice = await invoicesApi.getById(invoiceId);
```

### مثال: إنشاء فاتورة

```typescript
import { invoicesApi } from './lib/api';

const newInvoice = await invoicesApi.create({
  organization_id: '...',
  customer_id: '...',
  type: 'sale',
  total: 1000,
  items: [...]
});
```

---

## 🔧 استكشاف الأخطاء

### خطأ: "Cannot connect to SQL Server"

1. تأكد أن SQL Server يعمل:
   ```bash
   # Windows
   services.msc
   # ابحث عن "SQL Server (MSSQLSERVER)"
   ```

2. تحقق من إعدادات الجدار الناري:
   - المنفذ 1433 يجب أن يكون مفتوحاً

3. تحقق من بيانات الاتصال في `.env`:
   - `DB_SERVER` - عنوان السيرفر
   - `DB_USER` - اسم المستخدم
   - `DB_PASSWORD` - كلمة المرور

### خطأ: "Database KAYAN_ERP does not exist"

نفذ ملف الإعداد:
```sql
-- في SQL Server Management Studio
-- افتح: SQL_SERVER_DATABASE/00_SETUP_COMPLETE.sql
-- ثم نفذه (F5)
```

### خطأ: "Port 3001 already in use"

غيّر المنفذ في `.env`:
```env
PORT=3002
```

وتأكد من تحديث `VITE_API_URL` أيضاً.

---

## 🔐 الأمان

⚠️ **مهم**: في الإنتاج:

1. استخدم HTTPS
2. استخدم JWT للتوكنات
3. لا تعرض كلمات المرور في السجلات
4. استخدم متغيرات البيئة للأسرار
5. فعّل التشفير (`DB_ENCRYPT=true`)

---

## 📚 المزيد من المعلومات

- [SQL Server Documentation](https://docs.microsoft.com/sql/)
- [mssql Package](https://www.npmjs.com/package/mssql)
- [Express.js Guide](https://expressjs.com/)

---

## ✅ التحقق من الإعداد

1. شغّل الخادم: `npm run dev:server`
2. افتح: http://localhost:3001/api/health
3. يجب أن ترى: `{"status":"ok","message":"Server is running"}`

🎉 **تم!** الآن يمكنك استخدام SQL Server بدلاً من Supabase!












