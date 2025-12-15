/*
  # إصلاح Multiple Permissive Policies النهائي

  ## المشكلة
  4 جداول لديها policies متعددة للـ SELECT

  ## الحل
  إبقاء policy واحدة فقط للـ SELECT وفصل باقي العمليات
*/

-- branches: إصلاح نهائي
DROP POLICY IF EXISTS "Branches access policy" ON branches;
DROP POLICY IF EXISTS "Admins can modify branches" ON branches;

-- policy واحدة للـ SELECT
CREATE POLICY "branches_select_policy"
  ON branches FOR SELECT
  TO authenticated
  USING (
    is_active = true 
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- policies منفصلة للعمليات الأخرى
CREATE POLICY "branches_insert_policy"
  ON branches FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "branches_update_policy"
  ON branches FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "branches_delete_policy"
  ON branches FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- permissions: إصلاح نهائي
DROP POLICY IF EXISTS "Users can view permissions policy" ON permissions;
DROP POLICY IF EXISTS "Admins can modify permissions" ON permissions;

CREATE POLICY "permissions_select_policy"
  ON permissions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "permissions_modify_policy"
  ON permissions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- role_permissions: إصلاح نهائي
DROP POLICY IF EXISTS "Users can view role permissions policy" ON role_permissions;
DROP POLICY IF EXISTS "Admins can modify role permissions" ON role_permissions;

CREATE POLICY "role_permissions_select_policy"
  ON role_permissions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "role_permissions_modify_policy"
  ON role_permissions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- roles: إصلاح نهائي
DROP POLICY IF EXISTS "Users can view roles policy" ON roles;
DROP POLICY IF EXISTS "Admins can modify roles" ON roles;

CREATE POLICY "roles_select_policy"
  ON roles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "roles_modify_policy"
  ON roles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );
