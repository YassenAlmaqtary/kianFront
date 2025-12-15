/*
  # تحسين RLS Policies - Auth Function Optimization

  ## المشكلة
  29 policy تستخدم auth.uid() مباشرة مما يسبب إعادة تقييم لكل صف

  ## الحل
  استبدال auth.uid() بـ (select auth.uid()) لتحسين الأداء

  ## Tables المتأثرة
  - audit_logs (2 policies)
  - journal_entries (2 policies)
  - profiles (4 policies)
  - notifications (3 policies)
  - branches (1 policy)
  - roles (1 policy)
  - permissions (1 policy)
  - role_permissions (1 policy)
  - user_roles (5 policies)
  - twofa_recovery_codes (3 policies)
  - backup_schedules (2 policies)
  - backup_history (2 policies)
  - user_2fa (2 policies)
*/

-- audit_logs policies
DROP POLICY IF EXISTS "Admins can view audit logs" ON audit_logs;
CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON audit_logs;
CREATE POLICY "Authenticated users can insert audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) IS NOT NULL);

-- journal_entries policies
DROP POLICY IF EXISTS "Allow insert journal entries for authenticated users" ON journal_entries;
CREATE POLICY "Allow insert journal entries for authenticated users"
  ON journal_entries FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Allow update journal entries for authenticated users" ON journal_entries;
CREATE POLICY "Allow update journal entries for authenticated users"
  ON journal_entries FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) IS NOT NULL);

-- profiles policies
DROP POLICY IF EXISTS "المستخدمون يمكنهم قراءة ملفاتهم ا" ON profiles;
CREATE POLICY "المستخدمون يمكنهم قراءة ملفاتهم ا"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = (select auth.uid()));

DROP POLICY IF EXISTS "المستخدمون يمكنهم تحديث ملفاتهم ا" ON profiles;
CREATE POLICY "المستخدمون يمكنهم تحديث ملفاتهم ا"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()));

DROP POLICY IF EXISTS "المستخدمون المصادق عليهم يمكنهم إ" ON profiles;
CREATE POLICY "المستخدمون المصادق عليهم يمكنهم إ"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = (select auth.uid()));

DROP POLICY IF EXISTS "المستخدمون يمكنهم حذف ملفاتهم الش" ON profiles;
CREATE POLICY "المستخدمون يمكنهم حذف ملفاتهم الش"
  ON profiles FOR DELETE
  TO authenticated
  USING (id = (select auth.uid()));

-- notifications policies
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can delete own notifications" ON notifications;
CREATE POLICY "Users can delete own notifications"
  ON notifications FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- branches policies
DROP POLICY IF EXISTS "Admins can manage branches" ON branches;
CREATE POLICY "Admins can manage branches"
  ON branches FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- roles policies
DROP POLICY IF EXISTS "Admins can manage roles" ON roles;
CREATE POLICY "Admins can manage roles"
  ON roles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- permissions policies
DROP POLICY IF EXISTS "Admins can manage permissions" ON permissions;
CREATE POLICY "Admins can manage permissions"
  ON permissions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- role_permissions policies
DROP POLICY IF EXISTS "Admins can manage role permissions" ON role_permissions;
CREATE POLICY "Admins can manage role permissions"
  ON role_permissions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- user_roles policies
DROP POLICY IF EXISTS "Users can view own roles" ON user_roles;
CREATE POLICY "Users can view own roles"
  ON user_roles FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Admins can assign roles" ON user_roles;
CREATE POLICY "Admins can assign roles"
  ON user_roles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can update roles" ON user_roles;
CREATE POLICY "Admins can update roles"
  ON user_roles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can delete roles" ON user_roles;
CREATE POLICY "Admins can delete roles"
  ON user_roles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- backup_schedules policies
DROP POLICY IF EXISTS "Admins view schedules" ON backup_schedules;
CREATE POLICY "Admins view schedules"
  ON backup_schedules FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins manage schedules" ON backup_schedules;
CREATE POLICY "Admins manage schedules"
  ON backup_schedules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- backup_history policies
DROP POLICY IF EXISTS "Admins view history" ON backup_history;
CREATE POLICY "Admins view history"
  ON backup_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins create history" ON backup_history;
CREATE POLICY "Admins create history"
  ON backup_history FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- user_2fa policies
DROP POLICY IF EXISTS "Users can view own 2FA settings" ON user_2fa;
CREATE POLICY "Users can view own 2FA settings"
  ON user_2fa FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own 2FA settings" ON user_2fa;
CREATE POLICY "Users can update own 2FA settings"
  ON user_2fa FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- twofa_recovery_codes policies
DROP POLICY IF EXISTS "Users can create recovery codes" ON twofa_recovery_codes;
CREATE POLICY "Users can create recovery codes"
  ON twofa_recovery_codes FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own recovery codes" ON twofa_recovery_codes;
CREATE POLICY "Users can view own recovery codes"
  ON twofa_recovery_codes FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own recovery codes" ON twofa_recovery_codes;
CREATE POLICY "Users can update own recovery codes"
  ON twofa_recovery_codes FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()));
