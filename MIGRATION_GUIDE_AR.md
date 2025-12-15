# دليل الانتقال من Supabase إلى SQL Server
## Migration Guide: Supabase → SQL Server

---

## 📝 نظرة عامة

تم إنشاء API خلفي (Backend API) للاتصال بـ SQL Server. الآن يمكنك استخدام قاعدة بيانات SQL Server بدلاً من Supabase.

---

## 🔄 خطوات الانتقال

### 1. تحديث AuthContext

**قبل (Supabase):**
```typescript
import { supabase } from '../lib/supabase';

const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('email', email)
  .single();
```

**بعد (SQL Server API):**
```typescript
import { authApi } from '../lib/api';

const response = await authApi.login({
  email: email,
  password: password
});
```

### 2. تحديث المكونات

**مثال: InvoicesList.tsx**

**قبل:**
```typescript
import { supabase } from '../lib/supabase';

const { data: invoices, error } = await supabase
  .from('invoices')
  .select('*')
  .eq('type', 'sale')
  .order('created_at', { ascending: false });
```

**بعد:**
```typescript
import { invoicesApi } from '../lib/api';

const invoices = await invoicesApi.getAll('sale', organizationId);
```

### 3. تحديث App.tsx

**قبل:**
```typescript
import { supabase } from './lib/supabase';

const { data, error } = await supabase
  .from('super_admins')
  .select('*')
  .eq('user_id', user.id)
  .maybeSingle();
```

**بعد:**
```typescript
import { authApi } from './lib/api';

// يمكنك إضافة endpoint جديد في API
const superAdmin = await apiRequest(`/super-admins/${user.id}`);
```

---

## 📋 قائمة التحقق

- [ ] تثبيت المكتبات: `npm install`
- [ ] إنشاء ملف `.env` من `.env.example`
- [ ] تحديث بيانات الاتصال في `.env`
- [ ] تشغيل الخادم: `npm run dev:server`
- [ ] تحديث `AuthContext.tsx` لاستخدام `authApi`
- [ ] تحديث جميع المكونات لاستخدام API الجديد
- [ ] اختبار تسجيل الدخول
- [ ] اختبار جلب البيانات

---

## 🔍 البحث والاستبدال

يمكنك البحث عن استخدامات Supabase في المشروع:

```bash
# البحث عن جميع استخدامات supabase
grep -r "supabase" src/
```

ثم استبدلها بـ API الجديد.

---

## ⚠️ ملاحظات مهمة

1. **الخادم يجب أن يعمل**: تأكد من تشغيل `npm run dev:server` قبل استخدام التطبيق
2. **متغيرات البيئة**: تأكد من صحة إعدادات `.env`
3. **CORS**: الخادم مُعد للسماح بالطلبات من `localhost:5173` (Vite default)
4. **التوكنات**: حالياً يتم حفظ التوكن في `localStorage` - في الإنتاج استخدم JWT

---

## 🆘 المساعدة

إذا واجهت مشاكل:

1. تحقق من سجلات الخادم (Terminal)
2. تحقق من اتصال قاعدة البيانات
3. تأكد من أن SQL Server يعمل
4. راجع ملف `SQL_SERVER_SETUP_GUIDE_AR.md`

---

## ✅ بعد الانتهاء

بعد تحديث جميع المكونات:

1. احذف `src/lib/supabase.ts` (اختياري)
2. احذف `@supabase/supabase-js` من `package.json` (اختياري)
3. اختبر جميع الوظائف
4. راجع الأمان

---

🎉 **تم!** الآن تستخدم SQL Server!












