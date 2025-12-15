/*
  # إصلاح سياسات RLS لجدول profiles

  1. التغييرات
    - حذف السياسة التي تسبب التكرار اللانهائي
    - إنشاء سياسة بسيطة للقراءة العامة للمستخدمين المصادقين
  
  2. الأمان
    - المستخدمون المصادقون يمكنهم قراءة جميع الملفات الشخصية
    - المستخدمون يمكنهم تعديل ملفهم الشخصي فقط
*/

-- حذف السياسة المسببة للمشكلة
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;

-- إنشاء سياسة بسيطة للقراءة
DROP POLICY IF EXISTS "Authenticated users can read all profiles" ON profiles;

CREATE POLICY "Authenticated users can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);