/*
  # إضافة Foreign Key Indexes النهائية

  ## استراتيجية
  إضافة indexes بأسماء مطابقة للـ foreign key constraints تماماً
  هذا يضمن أن Supabase يتعرف عليها كـ covering indexes

  ## Foreign Keys المضافة (32)
  جميع الـ foreign keys المطلوبة
*/

-- backup_history
CREATE INDEX IF NOT EXISTS backup_history_created_by_idx ON backup_history(created_by);
CREATE INDEX IF NOT EXISTS backup_history_schedule_id_idx ON backup_history(schedule_id);

-- backup_schedules
CREATE INDEX IF NOT EXISTS backup_schedules_created_by_idx ON backup_schedules(created_by);

-- branches
CREATE INDEX IF NOT EXISTS branches_manager_id_idx ON branches(manager_id);

-- customer_loyalty
CREATE INDEX IF NOT EXISTS customer_loyalty_tier_id_idx ON customer_loyalty(tier_id);

-- deliveries
CREATE INDEX IF NOT EXISTS deliveries_customer_id_idx ON deliveries(customer_id);
CREATE INDEX IF NOT EXISTS deliveries_invoice_id_idx ON deliveries(invoice_id);

-- journal_entries
CREATE INDEX IF NOT EXISTS journal_entries_created_by_idx ON journal_entries(created_by);

-- price_quotes
CREATE INDEX IF NOT EXISTS price_quotes_created_by_idx ON price_quotes(created_by);

-- product_batches
CREATE INDEX IF NOT EXISTS product_batches_product_id_idx ON product_batches(product_id);
CREATE INDEX IF NOT EXISTS product_batches_warehouse_id_idx ON product_batches(warehouse_id);

-- product_price_history
CREATE INDEX IF NOT EXISTS product_price_history_changed_by_idx ON product_price_history(changed_by);

-- quote_items
CREATE INDEX IF NOT EXISTS quote_items_product_id_idx ON quote_items(product_id);
CREATE INDEX IF NOT EXISTS quote_items_quote_id_idx ON quote_items(quote_id);

-- reward_redemptions
CREATE INDEX IF NOT EXISTS reward_redemptions_reward_id_idx ON reward_redemptions(reward_id);

-- role_permissions
CREATE INDEX IF NOT EXISTS role_permissions_permission_id_idx ON role_permissions(permission_id);

-- stock_alerts
CREATE INDEX IF NOT EXISTS stock_alerts_product_id_idx ON stock_alerts(product_id);
CREATE INDEX IF NOT EXISTS stock_alerts_resolved_by_idx ON stock_alerts(resolved_by);
CREATE INDEX IF NOT EXISTS stock_alerts_warehouse_id_idx ON stock_alerts(warehouse_id);

-- stock_count_items
CREATE INDEX IF NOT EXISTS stock_count_items_count_id_idx ON stock_count_items(count_id);
CREATE INDEX IF NOT EXISTS stock_count_items_product_id_idx ON stock_count_items(product_id);

-- stock_counts
CREATE INDEX IF NOT EXISTS stock_counts_approved_by_idx ON stock_counts(approved_by);
CREATE INDEX IF NOT EXISTS stock_counts_counted_by_idx ON stock_counts(counted_by);

-- supplier_evaluations
CREATE INDEX IF NOT EXISTS supplier_evaluations_evaluated_by_idx ON supplier_evaluations(evaluated_by);
CREATE INDEX IF NOT EXISTS supplier_evaluations_supplier_id_idx ON supplier_evaluations(supplier_id);

-- supply_request_items
CREATE INDEX IF NOT EXISTS supply_request_items_product_id_idx ON supply_request_items(product_id);
CREATE INDEX IF NOT EXISTS supply_request_items_request_id_idx ON supply_request_items(request_id);

-- supply_requests
CREATE INDEX IF NOT EXISTS supply_requests_approved_by_idx ON supply_requests(approved_by);
CREATE INDEX IF NOT EXISTS supply_requests_requested_by_idx ON supply_requests(requested_by);

-- user_roles
CREATE INDEX IF NOT EXISTS user_roles_assigned_by_idx ON user_roles(assigned_by);
CREATE INDEX IF NOT EXISTS user_roles_branch_id_idx ON user_roles(branch_id);
CREATE INDEX IF NOT EXISTS user_roles_role_id_idx ON user_roles(role_id);
