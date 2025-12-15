/*
  # إصلاح Foreign Key Indexes - تحسينات الأداء

  ## المشكلة
  31 جدول يحتوي على foreign keys بدون indexes، مما يؤدي لأداء ضعيف

  ## الحل
  إضافة indexes لجميع foreign keys المفقودة

  ## Tables المتأثرة
  - backup_history (2 indexes)
  - backup_schedules (1 index)
  - branches (1 index)
  - customer_loyalty (1 index)
  - deliveries (2 indexes)
  - journal_entries (1 index)
  - price_quotes (1 index)
  - product_batches (2 indexes)
  - product_price_history (1 index)
  - quote_items (2 indexes)
  - reward_redemptions (1 index)
  - role_permissions (1 index)
  - stock_alerts (3 indexes)
  - stock_count_items (2 indexes)
  - stock_counts (2 indexes)
  - supplier_evaluations (2 indexes)
  - supply_request_items (2 indexes)
  - supply_requests (2 indexes)
  - user_roles (3 indexes)
*/

-- backup_history indexes
CREATE INDEX IF NOT EXISTS idx_backup_history_created_by ON backup_history(created_by);
CREATE INDEX IF NOT EXISTS idx_backup_history_schedule_id ON backup_history(schedule_id);

-- backup_schedules indexes
CREATE INDEX IF NOT EXISTS idx_backup_schedules_created_by ON backup_schedules(created_by);

-- branches indexes
CREATE INDEX IF NOT EXISTS idx_branches_manager_id ON branches(manager_id);

-- customer_loyalty indexes
CREATE INDEX IF NOT EXISTS idx_customer_loyalty_tier_id ON customer_loyalty(tier_id);

-- deliveries indexes
CREATE INDEX IF NOT EXISTS idx_deliveries_customer_id ON deliveries(customer_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_invoice_id ON deliveries(invoice_id);

-- journal_entries indexes
CREATE INDEX IF NOT EXISTS idx_journal_entries_created_by ON journal_entries(created_by);

-- price_quotes indexes
CREATE INDEX IF NOT EXISTS idx_price_quotes_created_by ON price_quotes(created_by);

-- product_batches indexes
CREATE INDEX IF NOT EXISTS idx_product_batches_product_id ON product_batches(product_id);
CREATE INDEX IF NOT EXISTS idx_product_batches_warehouse_id ON product_batches(warehouse_id);

-- product_price_history indexes
CREATE INDEX IF NOT EXISTS idx_product_price_history_changed_by ON product_price_history(changed_by);

-- quote_items indexes
CREATE INDEX IF NOT EXISTS idx_quote_items_product_id ON quote_items(product_id);
CREATE INDEX IF NOT EXISTS idx_quote_items_quote_id ON quote_items(quote_id);

-- reward_redemptions indexes
CREATE INDEX IF NOT EXISTS idx_reward_redemptions_reward_id ON reward_redemptions(reward_id);

-- role_permissions indexes
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id ON role_permissions(permission_id);

-- stock_alerts indexes
CREATE INDEX IF NOT EXISTS idx_stock_alerts_product_id ON stock_alerts(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_resolved_by ON stock_alerts(resolved_by);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_warehouse_id ON stock_alerts(warehouse_id);

-- stock_count_items indexes
CREATE INDEX IF NOT EXISTS idx_stock_count_items_count_id ON stock_count_items(count_id);
CREATE INDEX IF NOT EXISTS idx_stock_count_items_product_id ON stock_count_items(product_id);

-- stock_counts indexes
CREATE INDEX IF NOT EXISTS idx_stock_counts_approved_by ON stock_counts(approved_by);
CREATE INDEX IF NOT EXISTS idx_stock_counts_counted_by ON stock_counts(counted_by);

-- supplier_evaluations indexes
CREATE INDEX IF NOT EXISTS idx_supplier_evaluations_evaluated_by ON supplier_evaluations(evaluated_by);
CREATE INDEX IF NOT EXISTS idx_supplier_evaluations_supplier_id ON supplier_evaluations(supplier_id);

-- supply_request_items indexes
CREATE INDEX IF NOT EXISTS idx_supply_request_items_product_id ON supply_request_items(product_id);
CREATE INDEX IF NOT EXISTS idx_supply_request_items_request_id ON supply_request_items(request_id);

-- supply_requests indexes
CREATE INDEX IF NOT EXISTS idx_supply_requests_approved_by ON supply_requests(approved_by);
CREATE INDEX IF NOT EXISTS idx_supply_requests_requested_by ON supply_requests(requested_by);

-- user_roles indexes
CREATE INDEX IF NOT EXISTS idx_user_roles_assigned_by ON user_roles(assigned_by);
CREATE INDEX IF NOT EXISTS idx_user_roles_branch_id ON user_roles(branch_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles(role_id);
