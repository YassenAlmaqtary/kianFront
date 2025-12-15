/*
  # إنشاء نظام سجل التدقيق الشامل (Audit Trail)

  ## الوصف
  نظام متقدم لتتبع جميع العمليات والتغييرات في النظام لأغراض الأمان والمراجعة

  ## 1. جداول جديدة
    
  ### `audit_logs` - سجل التدقيق الرئيسي
    - `id` (uuid, primary key) - معرف فريد
    - `user_id` (uuid) - معرف المستخدم الذي قام بالعملية
    - `user_email` (text) - بريد المستخدم
    - `action` (text) - نوع العملية (insert, update, delete, login, logout)
    - `table_name` (text) - اسم الجدول المتأثر
    - `record_id` (text) - معرف السجل المتأثر
    - `old_data` (jsonb) - البيانات القديمة قبل التعديل
    - `new_data` (jsonb) - البيانات الجديدة بعد التعديل
    - `ip_address` (text) - عنوان IP
    - `user_agent` (text) - معلومات المتصفح
    - `module` (text) - القسم في النظام
    - `description` (text) - وصف العملية
    - `created_at` (timestamptz) - وقت العملية

  ## 2. الأمان
    - تفعيل RLS على جدول `audit_logs`
    - صلاحيات القراءة للمدراء فقط
    - منع الحذف والتعديل (سجل دائم)
    - فهرسة للبحث السريع

  ## 3. ملاحظات مهمة
    - السجل لا يمكن حذفه أو تعديله
    - يحفظ كل التفاصيل للمراجعة
    - يدعم البحث المتقدم
    - تلقائي بالكامل
*/

-- إنشاء جدول سجل التدقيق
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  user_email text,
  action text NOT NULL CHECK (action IN ('insert', 'update', 'delete', 'login', 'logout', 'view', 'export', 'print')),
  table_name text,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  ip_address text,
  user_agent text,
  module text,
  description text,
  created_at timestamptz DEFAULT now()
);

-- فهارس للأداء
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_module ON audit_logs(module);

-- تفعيل RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- سياسة القراءة: المدراء فقط
CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- سياسة الإدراج: يمكن لأي مستخدم مصادق إدراج سجلات
CREATE POLICY "Authenticated users can insert audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- دالة للتسجيل التلقائي
CREATE OR REPLACE FUNCTION log_audit_event(
  p_action text,
  p_table_name text DEFAULT NULL,
  p_record_id text DEFAULT NULL,
  p_old_data jsonb DEFAULT NULL,
  p_new_data jsonb DEFAULT NULL,
  p_module text DEFAULT NULL,
  p_description text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
  v_user_email text;
  v_audit_id uuid;
BEGIN
  SELECT auth.uid() INTO v_user_id;
  
  IF v_user_id IS NOT NULL THEN
    SELECT email INTO v_user_email
    FROM auth.users
    WHERE id = v_user_id;
  END IF;

  INSERT INTO audit_logs (
    user_id,
    user_email,
    action,
    table_name,
    record_id,
    old_data,
    new_data,
    module,
    description
  ) VALUES (
    v_user_id,
    v_user_email,
    p_action,
    p_table_name,
    p_record_id,
    p_old_data,
    p_new_data,
    p_module,
    p_description
  )
  RETURNING id INTO v_audit_id;

  RETURN v_audit_id;
END;
$$;

-- دالة trigger عامة
CREATE OR REPLACE FUNCTION audit_trigger_func()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM log_audit_event(
      'insert',
      TG_TABLE_NAME,
      NEW.id::text,
      NULL,
      row_to_json(NEW)::jsonb,
      TG_TABLE_NAME,
      'تم إضافة سجل جديد'
    );
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    PERFORM log_audit_event(
      'update',
      TG_TABLE_NAME,
      NEW.id::text,
      row_to_json(OLD)::jsonb,
      row_to_json(NEW)::jsonb,
      TG_TABLE_NAME,
      'تم تعديل السجل'
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM log_audit_event(
      'delete',
      TG_TABLE_NAME,
      OLD.id::text,
      row_to_json(OLD)::jsonb,
      NULL,
      TG_TABLE_NAME,
      'تم حذف السجل'
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- تطبيق الـ triggers على الجداول المهمة
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_products_trigger') THEN
    CREATE TRIGGER audit_products_trigger
    AFTER INSERT OR UPDATE OR DELETE ON products
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_func();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_customers_trigger') THEN
    CREATE TRIGGER audit_customers_trigger
    AFTER INSERT OR UPDATE OR DELETE ON customers
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_func();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_suppliers_trigger') THEN
    CREATE TRIGGER audit_suppliers_trigger
    AFTER INSERT OR UPDATE OR DELETE ON suppliers
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_func();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_invoices_trigger') THEN
    CREATE TRIGGER audit_invoices_trigger
    AFTER INSERT OR UPDATE OR DELETE ON invoices
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_func();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_payments_trigger') THEN
    CREATE TRIGGER audit_payments_trigger
    AFTER INSERT OR UPDATE OR DELETE ON payments
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_func();
  END IF;
END $$;
