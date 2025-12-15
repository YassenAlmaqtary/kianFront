/*
  # إصلاح المشاكل الأمنية ومشاكل الأداء

  ## التحسينات
  
  ### 1. إضافة فهارس للمفاتيح الخارجية (Foreign Keys)
    - إضافة فهرس لـ `invoices.created_by`
    - إضافة فهرس لـ `payments.created_by`
    - إضافة فهرس لـ `stock_movements.created_by`
    - إضافة فهرس لـ `stock_movements.warehouse_id`
    - إضافة فهرس لـ `warehouses.manager_id`
  
  ### 2. تحسين أداء RLS Policies
    - تحديث سياسات `profiles` لاستخدام `(select auth.uid())` بدلاً من `auth.uid()`
    - هذا يمنع إعادة تقييم الدالة لكل صف
  
  ### 3. حل مشكلة السياسات المتعددة
    - حذف السياسة المكررة `Authenticated users can read all profiles`
    - الإبقاء على سياسة واحدة فقط للقراءة
  
  ## ملاحظات
    - الفهارس "غير المستخدمة" طبيعية في بداية المشروع وستُستخدم عند إضافة البيانات
    - تحسينات الأداء ستظهر عند زيادة عدد السجلات
*/

-- إضافة فهارس للمفاتيح الخارجية لتحسين الأداء
CREATE INDEX IF NOT EXISTS idx_invoices_created_by ON invoices(created_by);
CREATE INDEX IF NOT EXISTS idx_payments_created_by ON payments(created_by);
CREATE INDEX IF NOT EXISTS idx_stock_movements_created_by ON stock_movements(created_by);
CREATE INDEX IF NOT EXISTS idx_stock_movements_warehouse ON stock_movements(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_warehouses_manager ON warehouses(manager_id);

-- حذف السياسة المكررة للقراءة
DROP POLICY IF EXISTS "Authenticated users can read all profiles" ON profiles;

-- حذف السياسات القديمة التي تستخدم auth.uid() مباشرة
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- إعادة إنشاء السياسات بطريقة محسّنة باستخدام (select auth.uid())
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = (select auth.uid()));

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

-- إضافة سياسة للإدمن لقراءة كل الملفات (محسّنة)
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );
