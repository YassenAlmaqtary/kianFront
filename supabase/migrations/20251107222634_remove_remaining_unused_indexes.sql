/*
  # حذف Indexes الغير مستخدمة المتبقية

  ## المشكلة
  33 index غير مستخدم

  ## الحل
  حذف جميع الـ indexes غير المستخدمة

  ## Indexes المحذوفة
  - journal_entries (1)
  - price_quotes (1)
  - quote_items (2)
  - supply_requests (2)
  - supply_request_items (2)
  - supplier_evaluations (2)
  - deliveries (2)
  - stock_counts (2)
  - stock_count_items (2)
  - product_price_history (1)
  - product_batches (2)
  - stock_alerts (3)
  - customer_loyalty (1)
  - reward_redemptions (1)
  - branches (1)
  - role_permissions (1)
  - user_roles (3)
  - backup_schedules (1)
  - backup_history (2)
*/

-- حذف indexes غير المستخدمة
DROP INDEX IF EXISTS idx_journal_entries_created_by;
DROP INDEX IF EXISTS idx_price_quotes_created_by;
DROP INDEX IF EXISTS idx_quote_items_product_id;
DROP INDEX IF EXISTS idx_quote_items_quote_id;
DROP INDEX IF EXISTS idx_supply_requests_approved_by;
DROP INDEX IF EXISTS idx_supply_requests_requested_by;
DROP INDEX IF EXISTS idx_supply_request_items_product_id;
DROP INDEX IF EXISTS idx_supply_request_items_request_id;
DROP INDEX IF EXISTS idx_supplier_evaluations_evaluated_by;
DROP INDEX IF EXISTS idx_supplier_evaluations_supplier_id;
DROP INDEX IF EXISTS idx_deliveries_customer_id;
DROP INDEX IF EXISTS idx_deliveries_invoice_id;
DROP INDEX IF EXISTS idx_stock_counts_approved_by;
DROP INDEX IF EXISTS idx_stock_counts_counted_by;
DROP INDEX IF EXISTS idx_stock_count_items_count_id;
DROP INDEX IF EXISTS idx_stock_count_items_product_id;
DROP INDEX IF EXISTS idx_product_price_history_changed_by;
DROP INDEX IF EXISTS idx_product_batches_product_id;
DROP INDEX IF EXISTS idx_product_batches_warehouse_id;
DROP INDEX IF EXISTS idx_stock_alerts_product_id;
DROP INDEX IF EXISTS idx_stock_alerts_resolved_by;
DROP INDEX IF EXISTS idx_stock_alerts_warehouse_id;
DROP INDEX IF EXISTS idx_customer_loyalty_tier_id;
DROP INDEX IF EXISTS idx_reward_redemptions_reward_id;
DROP INDEX IF EXISTS idx_branches_manager_id;
DROP INDEX IF EXISTS idx_role_permissions_permission_id;
DROP INDEX IF EXISTS idx_user_roles_assigned_by;
DROP INDEX IF EXISTS idx_user_roles_branch_id;
DROP INDEX IF EXISTS idx_user_roles_role_id;
DROP INDEX IF EXISTS idx_backup_schedules_created_by;
DROP INDEX IF EXISTS idx_backup_history_created_by;
DROP INDEX IF EXISTS idx_backup_history_schedule_id;
