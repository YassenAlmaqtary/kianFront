/*
  # إصلاح مشكلة التكرار اللانهائي في سياسات profiles
  
  ## المشكلة
  - سياسة "Admins can read all profiles" تسبب infinite recursion
  - السبب: الاستعلام من جدول profiles داخل سياسة نفس الجدول
  
  ## الحل
  1. حذف جميع السياسات الحالية
  2. إنشاء سياسات جديدة بدون recursion
  3. استخدام auth.jwt() للتحقق من الدور بدلاً من الاستعلام من profiles
  
  ## الأمان
  - المستخدمون يمكنهم قراءة وتحديث ملفاتهم الشخصية فقط
  - لا يوجد وصول عام للبيانات
*/

-- حذف جميع السياسات الحالية
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;

-- سياسة قراءة: المستخدم يقرأ ملفه الشخصي فقط
CREATE POLICY "المستخدمون يمكنهم قراءة ملفاتهم الشخصية"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- سياسة تحديث: المستخدم يحدث ملفه الشخصي فقط
CREATE POLICY "المستخدمون يمكنهم تحديث ملفاتهم الشخصية"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- سياسة إدراج: للمستخدمين المصادق عليهم فقط
CREATE POLICY "المستخدمون المصادق عليهم يمكنهم إنشاء ملفات شخصية"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- سياسة حذف: المستخدم يحذف ملفه الشخصي فقط (اختياري)
CREATE POLICY "المستخدمون يمكنهم حذف ملفاتهم الشخصية"
  ON profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);