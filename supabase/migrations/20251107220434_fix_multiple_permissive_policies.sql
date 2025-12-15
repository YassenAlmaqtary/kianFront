/*
  # إصلاح Multiple Permissive Policies

  ## المشكلة
  16 جدول يحتوي على policies متعددة لنفس العملية

  ## الحل
  دمج Policies المتشابهة في policy واحدة باستخدام OR

  ## Tables المتأثرة
  - backup_schedules
  - branches
  - deliveries
  - discounts
  - permissions
  - product_batches
  - quote_items
  - role_permissions
  - roles
  - stock_alerts
  - stock_count_items
  - stock_counts
  - supplier_evaluations
  - supply_request_items
  - supply_requests
  - user_2fa
*/

-- backup_schedules: دمج policies
DROP POLICY IF EXISTS "Admins view schedules" ON backup_schedules;
DROP POLICY IF EXISTS "Admins manage schedules" ON backup_schedules;
CREATE POLICY "Admins can access schedules"
  ON backup_schedules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.role = 'admin'
    )
  );

-- branches: دمج policies
DROP POLICY IF EXISTS "Anyone can view active branches" ON branches;
CREATE POLICY "Users can view active branches"
  ON branches FOR SELECT
  TO authenticated
  USING (is_active = true OR EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = (select auth.uid())
    AND profiles.role = 'admin'
  ));

-- deliveries: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view deliveries" ON deliveries;
DROP POLICY IF EXISTS "Authenticated users can manage deliveries" ON deliveries;
CREATE POLICY "Authenticated users can access deliveries"
  ON deliveries FOR ALL
  TO authenticated
  USING (true);

-- discounts: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view discounts" ON discounts;
DROP POLICY IF EXISTS "Authenticated users can manage discounts" ON discounts;
CREATE POLICY "Authenticated users can access discounts"
  ON discounts FOR ALL
  TO authenticated
  USING (true);

-- permissions: دمج policies
DROP POLICY IF EXISTS "Anyone can view permissions" ON permissions;
CREATE POLICY "Users can view permissions"
  ON permissions FOR SELECT
  TO authenticated
  USING (true);

-- product_batches: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view batches" ON product_batches;
DROP POLICY IF EXISTS "Authenticated users can manage batches" ON product_batches;
CREATE POLICY "Authenticated users can access batches"
  ON product_batches FOR ALL
  TO authenticated
  USING (true);

-- quote_items: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view quote items" ON quote_items;
DROP POLICY IF EXISTS "Authenticated users can manage quote items" ON quote_items;
CREATE POLICY "Authenticated users can access quote items"
  ON quote_items FOR ALL
  TO authenticated
  USING (true);

-- role_permissions: دمج policies
DROP POLICY IF EXISTS "Anyone can view role permissions" ON role_permissions;
CREATE POLICY "Users can view role permissions"
  ON role_permissions FOR SELECT
  TO authenticated
  USING (true);

-- roles: دمج policies
DROP POLICY IF EXISTS "Anyone can view roles" ON roles;
CREATE POLICY "Users can view roles"
  ON roles FOR SELECT
  TO authenticated
  USING (true);

-- stock_alerts: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view alerts" ON stock_alerts;
DROP POLICY IF EXISTS "Authenticated users can manage alerts" ON stock_alerts;
CREATE POLICY "Authenticated users can access alerts"
  ON stock_alerts FOR ALL
  TO authenticated
  USING (true);

-- stock_count_items: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view stock count items" ON stock_count_items;
DROP POLICY IF EXISTS "Authenticated users can manage stock count items" ON stock_count_items;
CREATE POLICY "Authenticated users can access stock count items"
  ON stock_count_items FOR ALL
  TO authenticated
  USING (true);

-- stock_counts: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view stock counts" ON stock_counts;
DROP POLICY IF EXISTS "Authenticated users can manage stock counts" ON stock_counts;
CREATE POLICY "Authenticated users can access stock counts"
  ON stock_counts FOR ALL
  TO authenticated
  USING (true);

-- supplier_evaluations: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view evaluations" ON supplier_evaluations;
DROP POLICY IF EXISTS "Authenticated users can manage evaluations" ON supplier_evaluations;
CREATE POLICY "Authenticated users can access evaluations"
  ON supplier_evaluations FOR ALL
  TO authenticated
  USING (true);

-- supply_request_items: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view supply request items" ON supply_request_items;
DROP POLICY IF EXISTS "Authenticated users can manage supply request items" ON supply_request_items;
CREATE POLICY "Authenticated users can access supply request items"
  ON supply_request_items FOR ALL
  TO authenticated
  USING (true);

-- supply_requests: دمج policies
DROP POLICY IF EXISTS "Authenticated users can view supply requests" ON supply_requests;
DROP POLICY IF EXISTS "Authenticated users can manage supply requests" ON supply_requests;
CREATE POLICY "Authenticated users can access supply requests"
  ON supply_requests FOR ALL
  TO authenticated
  USING (true);

-- user_2fa: الـ policy موجودة بالفعل من migration سابق
