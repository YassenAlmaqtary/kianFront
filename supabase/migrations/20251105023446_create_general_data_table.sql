/*
  # جدول البيانات العامة

  1. جدول جديد
    - `general_data`
      - `id` (uuid, primary key)
      - `module` (text) - اسم الوحدة
      - `sub_module` (text) - اسم القسم الفرعي
      - `name` (text) - الاسم
      - `description` (text) - الوصف
      - `status` (text) - الحالة
      - `data` (jsonb) - بيانات إضافية
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. الأمان
    - تفعيل RLS
    - سماح للمستخدمين المصرح لهم بالقراءة والكتابة
*/

CREATE TABLE IF NOT EXISTS general_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module text NOT NULL,
  sub_module text NOT NULL,
  name text NOT NULL,
  description text,
  status text DEFAULT 'active',
  data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE general_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "المستخدمون المصرح لهم يمكنهم قراءة البيانات العامة"
  ON general_data
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "المستخدمون المصرح لهم يمكنهم إضافة البيانات العامة"
  ON general_data
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "المستخدمون المصرح لهم يمكنهم تحديث البيانات العامة"
  ON general_data
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "المستخدمون المصرح لهم يمكنهم حذف البيانات العامة"
  ON general_data
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_general_data_module_sub_module ON general_data(module, sub_module);
CREATE INDEX IF NOT EXISTS idx_general_data_name ON general_data(name);
CREATE INDEX IF NOT EXISTS idx_general_data_created_at ON general_data(created_at DESC);
